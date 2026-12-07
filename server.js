// HG3ワールド — 自分で自分を書き換えて進化するアプリのローカルサーバ（依存パッケージなし）
// 起動: node server.js  → http://localhost:3939/
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const PORT = Number(process.env.PORT) || 3939;
const ROOT = __dirname;
const APP = path.join(ROOT, 'app');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
};

// ---------- git（世代管理） ----------
function git(...args) {
  return execFileSync('git', ['-c', 'user.name=evolve', '-c', 'user.email=evolve@localhost', ...args],
    { cwd: APP, encoding: 'utf8' }).trim();
}
function ensureRepo() {
  // 初回は雛形（template/）から第0世代を作る。app/ は手元だけのもので、配布物には含めない
  if (!fs.existsSync(APP)) fs.cpSync(path.join(ROOT, 'template'), APP, { recursive: true });
  if (!fs.existsSync(path.join(APP, '.git'))) {
    git('init', '-q');
    git('config', 'core.autocrlf', 'false');
    git('add', '-A');
    git('commit', '-q', '-m', '第0世代（はじまり）');
  }
}
function generation() { return Number(git('rev-list', '--count', 'HEAD')) - 1; }
function commitIfChanged(msg) {
  git('add', '-A');
  if (git('status', '--porcelain') === '') return false;
  git('commit', '-q', '-m', msg);
  return true;
}

// ---------- SSE（進行状況をブラウザへ流す） ----------
const clients = new Set();
function send(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(msg);
}

// ---------- Claude Code 実行 ----------
let running = null;

function describeTool(t) {
  const i = t.input || {};
  const f = i.file_path ? path.basename(i.file_path) : (i.pattern || i.path || '');
  return `🔧 ${t.name} ${f}`.trim();
}

function evolve(request, errors) {
  let prompt = `次の要求に従って、このフォルダのアプリを進化させてください。\n\n【要求】\n${request}\n`;
  if (errors && errors.length) {
    prompt += `\n【参考：現在のアプリで発生しているエラー】\n${errors.slice(-10).join('\n')}\n`;
  }

  const args = ['-p', '--output-format', 'stream-json', '--verbose',
    '--permission-mode', 'acceptEdits',
    '--allowedTools', 'Read,Edit,Write,Glob,Grep'];
  const child = spawn('claude', args, { cwd: APP, shell: true, windowsHide: true });
  running = child;
  child.stdin.end(prompt);

  send('status', { state: 'running', request });
  let buf = '';
  child.stdout.on('data', chunk => {
    buf += chunk.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
      if (!line) continue;
      let ev; try { ev = JSON.parse(line); } catch { continue; }
      if (ev.type === 'assistant') {
        for (const c of ev.message?.content || []) {
          if (c.type === 'text' && c.text.trim()) send('log', { text: c.text.trim() });
          if (c.type === 'tool_use') send('log', { text: describeTool(c), tool: true });
        }
      } else if (ev.type === 'result') {
        const cost = ev.total_cost_usd != null ? ` / $${ev.total_cost_usd.toFixed(3)}` : '';
        send('log', { text: `⏱ ${Math.round((ev.duration_ms || 0) / 1000)}秒${cost}`, tool: true });
      }
    }
  });
  child.stderr.on('data', d => send('log', { text: d.toString('utf8').trim(), error: true }));
  child.on('close', code => {
    running = null;
    let changed = false;
    try {
      if (code !== 0) {            // 失敗・中止 → 書きかけを捨てて元の世代に戻す
        git('reset', '-q', '--hard', 'HEAD');
        git('clean', '-q', '-fd');
        send('done', { ok: false, changed: false, generation: generation() });
        return;
      }
      fs.appendFileSync(path.join(APP, 'HISTORY.md'),
        `\n- ${new Date().toLocaleString('ja-JP')}：${request.replace(/\n/g, ' ')}\n`);
      changed = commitIfChanged(request.slice(0, 200));
    } catch (e) { send('log', { text: 'git: ' + e.message, error: true }); }
    send('done', { ok: code === 0, changed, generation: generation() });
  });
}

// ---------- HTTP ----------
function readBody(req) {
  return new Promise(r => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      try { r(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { r(null); }
    });
  });
}
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}
function serveFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = decodeURIComponent(url.pathname);

  if (p === '/' || p === '/shell.html') return serveFile(res, path.join(ROOT, 'shell.html'));

  if (p.startsWith('/app/')) {
    const file = path.normalize(path.join(APP, p.slice(5) || 'index.html'));
    if (!file.startsWith(APP + path.sep) || file.includes(`${path.sep}.git`)) { res.writeHead(403); return res.end(); }
    return serveFile(res, file);
  }

  if (p === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(`event: hello\ndata: ${JSON.stringify({ generation: generation(), running: !!running })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (p === '/evolve' && req.method === 'POST') {
    if (running) return json(res, 409, { error: '進化の途中です' });
    const body = await readBody(req);
    if (!body) return json(res, 400, { error: '要求を読み取れませんでした' });
    const { request, errors } = body;
    if (typeof request !== 'string' || !request.trim()) return json(res, 400, { error: '要求が空です' });
    evolve(request.trim(), errors);
    return json(res, 202, { ok: true });
  }

  if (p === '/cancel' && req.method === 'POST') {
    if (running) {
      try { execFileSync('taskkill', ['/pid', String(running.pid), '/T', '/F']); } catch { running.kill(); }
    }
    return json(res, 200, { ok: true });
  }

  if (p === '/undo' && req.method === 'POST') {
    if (running) return json(res, 409, { error: '進化の途中です' });
    if (generation() === 0) return json(res, 400, { error: 'これ以上戻れません' });
    git('reset', '-q', '--hard', 'HEAD~1');
    send('done', { ok: true, changed: true, generation: generation(), undo: true });
    return json(res, 200, { ok: true });
  }

  if (p === '/history') {
    return json(res, 200, { log: git('log', '--format=%s', '--reverse').split('\n') });
  }

  res.writeHead(404); res.end('not found');
});

ensureRepo();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`HG3ワールド: http://localhost:${PORT}/  （第${generation()}世代）`);
});
