// HG3 World (HG3ワールド) — local server for an app that rewrites itself to evolve. No dependencies.
// 自分で自分を書き換えて進化するアプリのローカルサーバ（依存パッケージなし）
// Start / 起動: node server.js  → http://localhost:3939/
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
    git('commit', '-q', '-m', 'Generation 0 (the beginning)');
  }
}
function generation() { return Number(git('rev-list', '--count', 'HEAD')) - 1; }
function commitIfChanged(msg) {
  git('add', '-A');
  if (git('status', '--porcelain') === '') return false;
  git('commit', '-q', '-m', msg);
  return true;
}

// ---------- ワールド（名前を付けて保存したアプリ） ----------
// worlds/<名前>/ に app/ を世代（git）ごとコピーして保存する。
// いま開いているワールドの名前は app/.git/hg3world-name に記録（アプリ本体からは見えない場所）
const WORLDS = path.join(ROOT, 'worlds');
const NAME_FILE = () => path.join(APP, '.git', 'hg3world-name');
function currentName() {
  try { return fs.readFileSync(NAME_FILE(), 'utf8').trim() || null; } catch { return null; }
}
function cleanName(n) {
  if (typeof n !== 'string') return null;
  n = n.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 60);
  return n || null;
}
function worldDir(name) { return path.join(WORLDS, name); }
function saveWorld(name) {
  fs.mkdirSync(WORLDS, { recursive: true });
  fs.writeFileSync(NAME_FILE(), name);
  fs.rmSync(worldDir(name), { recursive: true, force: true });
  fs.cpSync(APP, worldDir(name), { recursive: true });
}
function autoSave() { const n = currentName(); if (n) saveWorld(n); }
function listWorlds() {
  if (!fs.existsSync(WORLDS)) return [];
  return fs.readdirSync(WORLDS, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
    const dir = worldDir(d.name);
    let gen = 0, updated = 0;
    try {
      gen = Number(execFileSync('git', ['rev-list', '--count', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim()) - 1;
      updated = Number(execFileSync('git', ['log', '-1', '--format=%ct'], { cwd: dir, encoding: 'utf8' }).trim()) * 1000;
    } catch {}
    return { name: d.name, generation: gen, updated };
  }).sort((a, b) => b.updated - a.updated);
}
function replaceApp(fromDir) {          // fromDir が null なら雛形から新しい第0世代
  fs.rmSync(APP, { recursive: true, force: true });
  if (fromDir) fs.cpSync(fromDir, APP, { recursive: true });
  ensureRepo();
}
function worldState() { return { generation: generation(), name: currentName() }; }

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

// 注文の言語（画面の言語）に合わせて Claude Code への依頼文を作る
const PROMPTS = {
  en: {
    intro: 'Evolve the app in this folder according to the following request.',
    request: '[Request]', errors: '[For reference: errors currently occurring in the app]',
    report: 'When you are done, report what you changed in 1-3 lines, in English.',
  },
  ja: {
    intro: '次の要求に従って、このフォルダのアプリを進化させてください。',
    request: '【要求】', errors: '【参考：現在のアプリで発生しているエラー】',
    report: '作業が終わったら、何を変えたかを日本語で 1〜3 行で報告してください。',
  },
};

function evolve(request, errors, lang) {
  const P = PROMPTS[lang] || PROMPTS.en;
  let prompt = `${P.intro}\n\n${P.request}\n${request}\n`;
  if (errors && errors.length) {
    prompt += `\n${P.errors}\n${errors.slice(-10).join('\n')}\n`;
  }
  prompt += `\n${P.report}\n`;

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
        send('log', { text: `⏱ ${Math.round((ev.duration_ms || 0) / 1000)}s${cost}`, tool: true });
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
        send('done', { ok: false, changed: false, ...worldState() });
        return;
      }
      const when = new Date().toLocaleString(lang === 'ja' ? 'ja-JP' : 'en-US');
      fs.appendFileSync(path.join(APP, 'HISTORY.md'), `\n- ${when}: ${request.replace(/\n/g, ' ')}\n`);
      changed = commitIfChanged(request.slice(0, 200));
      if (changed) autoSave();     // 名前のあるワールドは進化のたびに保存
    } catch (e) { send('log', { text: 'git: ' + e.message, error: true }); }
    send('done', { ok: code === 0, changed, ...worldState() });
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
    res.write(`event: hello\ndata: ${JSON.stringify({ ...worldState(), running: !!running })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (p === '/evolve' && req.method === 'POST') {
    if (running) return json(res, 409, { code: 'busy', error: 'Evolution is in progress' });
    const body = await readBody(req);
    if (!body) return json(res, 400, { code: 'unreadable', error: 'Could not read the request' });
    const { request, errors, lang } = body;
    if (typeof request !== 'string' || !request.trim()) return json(res, 400, { code: 'empty', error: 'The request is empty' });
    evolve(request.trim(), errors, lang === 'ja' ? 'ja' : 'en');
    return json(res, 202, { ok: true });
  }

  if (p === '/cancel' && req.method === 'POST') {
    if (running) {
      try { execFileSync('taskkill', ['/pid', String(running.pid), '/T', '/F']); } catch { running.kill(); }
    }
    return json(res, 200, { ok: true });
  }

  if (p === '/undo' && req.method === 'POST') {
    if (running) return json(res, 409, { code: 'busy', error: 'Evolution is in progress' });
    if (generation() === 0) return json(res, 400, { code: 'noMore', error: 'Cannot go back any further' });
    git('reset', '-q', '--hard', 'HEAD~1');
    autoSave();
    send('done', { ok: true, changed: true, ...worldState(), undo: true });
    return json(res, 200, { ok: true });
  }

  // ---- ワールド：一覧・名前を付けて保存・開く・新規・削除 ----
  if (p === '/worlds') return json(res, 200, { current: currentName(), worlds: listWorlds() });

  if (p.startsWith('/worlds/') && req.method === 'POST') {
    if (running) return json(res, 409, { code: 'busy', error: 'Evolution is in progress' });
    const body = (await readBody(req)) || {};
    const action = p.slice(8);
    try {
      if (action === 'new') {
        autoSave(); replaceApp(null);
      } else {
        const name = cleanName(body.name);
        if (!name) return json(res, 400, { code: 'badName', error: 'Invalid name' });
        if (action === 'save') {
          saveWorld(name);
        } else if (action === 'open') {
          if (!fs.existsSync(worldDir(name))) return json(res, 404, { code: 'noWorld', error: 'No such world' });
          autoSave(); replaceApp(worldDir(name)); fs.writeFileSync(NAME_FILE(), name);
        } else if (action === 'delete') {
          fs.rmSync(worldDir(name), { recursive: true, force: true });
          if (currentName() === name) fs.rmSync(NAME_FILE(), { force: true });   // 開いている分は無名で残る
        } else { res.writeHead(404); return res.end('not found'); }
      }
    } catch (e) { return json(res, 500, { code: 'fsError', error: e.message }); }
    send('world', worldState());
    if (action === 'new' || action === 'open') send('done', { ok: true, changed: true, ...worldState(), switched: true });
    return json(res, 200, { ok: true, ...worldState() });
  }

  if (p === '/history') {
    return json(res, 200, { log: git('log', '--format=%s', '--reverse').split('\n') });
  }

  res.writeHead(404); res.end('not found');
});

ensureRepo();
server.listen(PORT, '127.0.0.1', () => {
  console.log(`HG3 World / HG3ワールド: http://localhost:${PORT}/  (Gen ${generation()})`);
});
