# HG3 World

**English** | [日本語](README.ja.md)

An app that rewrites itself to evolve.

At first the screen shows only "Nothing here yet.", the "HG3 World" name tag at the bottom right, and a "?" button. Press "?", write what you want it to become, and Claude Code rewrites the app; the screen reloads and the next generation appears. The name tag and the "?" never disappear, however many generations pass, so you can keep placing requests.

A sibling of [HG3 Word](https://github.com/hortense667/HG3Word) from HG3BJ Lab.

## Language

The screen is in English by default. Press the **日本語 / English** button at the top right of the "?" panel to switch; your choice is remembered in the browser. You can also open `http://localhost:3939/?lang=ja` (or `?lang=en`).

Write your requests in either language. Claude Code reports back in the language of the screen, and text added to the app follows the language of your request.

## Phone version (HG3 World Pocket)

`pocket/` is a version that runs entirely in a phone's browser, so you can grow apps on the train. It does not use Claude Code or your PC: the page calls the Claude API directly.

- Open https://hortense667.github.io/HG3World/pocket/ on your phone (or open `pocket/index.html` from any web server). "Add to Home Screen" makes it feel like an app.
- In "?" → **Settings**, enter your Anthropic API key. Get one at [platform.claude.com](https://platform.claude.com/). The key is stored only in that browser and is sent only to api.anthropic.com. API usage is billed separately from a Claude plan; one evolution usually costs a few cents (shown in the log after each run).
- Choose the model: Claude Opus 5.5 (default, most capable) or Claude Sonnet 5.5 (faster and cheaper).
- Your apps, their generations, and the data they save stay in the phone's browser. **Export** downloads the current generation as a single HTML file.
- Each app runs in a sandboxed frame, so it cannot read your API key. Its `localStorage` is kept separately for each world.

## Worlds: save under a name

Both versions can keep several apps ("worlds") side by side.

- **Save as…** gives the current world a name. From then on it is saved automatically every time it evolves or you undo.
- **Worlds** lists the saved worlds: **Open** switches to one, **Delete** removes it, **+ New world** starts again from Generation 0. The name tag shows the name of the world you are in.
- On the PC, worlds are stored in the `worlds/` folder (one folder per world, with its whole generation history). On the phone, they are stored in the browser.

## Requirements

- [Node.js](https://nodejs.org/) 18 or later (no extra packages needed)
- [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) (the `claude` command must work and be logged in)
- [Git](https://git-scm.com/)

Each evolution calls Claude Code once, using your own Claude plan (or API) quota and charges. A small request takes about 10 seconds.

## Start

On Windows, double-click `start.bat`. The browser opens http://localhost:3939/.

On Mac or Linux, run the following in this folder and open http://localhost:3939/ in your browser.

```
node server.js
```

To use another port, run e.g. `PORT=4000 node server.js`.

## How to use

- "?" → write a request → "Evolve" (Ctrl+Enter). Claude Code's progress streams into the black area below; when it finishes, the screen switches to the new generation.
- "↶ Undo" goes back one generation.
- The name tag or "Lineage" shows the list of requests since Generation 0.
- When the app throws a JavaScript error, an orange dot appears on the "?". The error can be attached to your next request so it gets fixed.
- "Stop" cancels an evolution in progress. On failure or cancellation, the half-written changes are discarded and the current generation stays as it was.

## How it works

```
shell.html   The "shell" that never evolves: name tag, "?", input panel, log, undo, lineage
template/    Template for Generation 0 (copied to app/ on first start)
pocket/      Phone version (a single static page that calls the Claude API)
worlds/      Worlds saved under a name (created locally only)
app/         The evolving body (created locally only; not included in the distribution)
  index.html   Entry point, shown in an iframe inside the shell
  CLAUDE.md    Rules for the Claude Code that gets called
  HISTORY.md   Past requests (appended automatically)
server.js    Local server. On a request it runs `claude -p` in app/,
             streams progress to the browser, and records the result as one generation in git
```

- The generations are simply the git history inside `app/`.
- Claude Code is only allowed to read and write files inside `app/` (it is not allowed to run commands).
- The server listens on 127.0.0.1 only, so it can be opened only from your own computer.
- Data of the evolved app is stored in the browser's localStorage and the like.

## Start over

Stop the server, delete the `app/` folder, and start again: you begin from Generation 0. To keep the current generations, rename `app/` instead.

## License

The "HG3 World License" applies to HG3 World itself, its source code, and the accompanying documents in this distribution. Its terms are the same as [HG3 Word](https://github.com/hortense667/HG3Word).

- Free to use for individuals and companies. Publishing, selling, or distributing for a fee anything you make with HG3 World (such as evolved apps) needs no permission from or credit to HG3BJ Lab.
- You may modify the software and redistribute it free of charge. When distributing, include the copyright notice and the full license text, and clearly state if it is a modified version.
- **Distributing HG3 World or a modified version for a fee requires prior permission from the copyright holder.** You are free to charge for installation support or lessons for software that can be obtained free of charge.

See [LICENSE](LICENSE) (Japanese, authoritative) and [LICENSE.en.md](LICENSE.en.md) (English reference translation). Claude Code, Node.js, and Git are not bundled; their providers' terms, licenses, and fees apply.

## Support

HG3 World is an experimental piece of software the author makes between other work. Bug reports and requests on GitHub are welcome. Replies to individual inquiries and reviews of pull requests may take time, and not every consultation or fix request can be handled.

This software is provided as is. Because it lets AI rewrite a program, the author cannot guarantee how it will behave after evolving. Except where liable by law, the author will not compensate for any damage, such as lost data or charges from external services, arising from the use of or inability to use the software.

## Credits / Contact

© 2026 Satoshi Endo, HG3BJ Lab.  
For permission to distribute for a fee, contact [Satoshi Endo (X)](https://x.com/hortense667).
