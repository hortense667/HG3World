# HG3 World

**English** | [日本語](README.ja.md)

An app that rewrites itself to evolve.

At first the screen shows only "Nothing here yet." and a small "?" peeking out at the right edge of the window. Move the pointer there and the "?" comes out with the "HG3 World" name tag. Press "?", write what you want it to become, and Claude Code rewrites the app; the screen reloads and the next generation appears. The "?" never disappears, however many generations pass, so you can keep placing requests.

The "?" is [HG3 Evolve](https://github.com/hortense667/HG3Evolve), the engine that gives any app this button.

A sibling of [HG3 Word](https://github.com/hortense667/HG3Word) from HG3BJ Lab.

## An experiment: fix it while you use it

Most software is made by someone else and used as it comes. If something is awkward, you just have to get used to it.

In HG3 World, **there is always a "?" inside the app you are using.** When something bothers you, press it and say so in words. The very app you are using then changes into a new version.

Making and using are no longer separate: you shape the app to suit you as you use it. HG3 World is **an experiment in this new way of living with software**.

### Why not just ask ChatGPT to make it?

You can make apps by asking ChatGPT or another AI, and for something you make once and never change, that is often enough. The difference shows **when you have started using the app and want to change it**.

| When… | Made with ChatGPT or similar | In HG3 World |
|---|---|---|
| You want a change days later | You start by finding the chat where you made the app. | Press "?" in the app you are using and ask. |
| You change, try and change again | You tend to go back and forth between the chat and the app. | You ask and check on the same screen. |
| You have entered data | Depending on how the app is made and where it is kept, a new version may not have your earlier data. | The app stays at the same address when it changes, so the data saved in your browser is still there to use. |
| You liked it better before | You often have to look for the earlier version in the chat. | "↶ Undo" takes you back one generation. |

HG3 World has limits too. The data you enter in an app is kept only in your browser: it is lost if you clear browsing data, and it is not included in exported files. After a big change, an app may also be unable to read its earlier data.

## Language

The screen is in English by default. Press **日本語** (or **English**) at the top right of the "?" panel to switch; your choice is remembered in the browser. You can also open `http://localhost:3939/?lang=ja` (or `?lang=en`).

Write your requests in either language. Claude Code reports back in the language of the screen, and text added to the app follows the language of your request.

## Phone version (HG3 World Pocket)

`pocket/` is a version that runs entirely in a phone's browser, so you can grow apps on the train. It does not use Claude Code or your PC: the page calls the Claude API (or the Gemini API) directly.

- Open https://hortense667.github.io/HG3World/pocket/ on your phone (or open `pocket/index.html` from any web server). "Add to Home Screen" makes it feel like an app.
- New to this? The [step-by-step guide](https://hortense667.github.io/HG3World/pocket/guide/?lang=en) shows how to get a free key and make your first app.
- In "?" → **Settings**, enter your Anthropic API key. Get one at [platform.claude.com](https://platform.claude.com/). The key is stored only in that browser and is sent only to api.anthropic.com. API usage is billed separately from a Claude plan; one evolution usually costs tens of cents or less, and can approach a dollar for a large app (a rough cost is shown in the log after each run).
- Choose the model: Claude Opus 5.5 (default, most capable), Claude Sonnet 5.5 (faster and cheaper), or Gemini Helium.
- **To try it for free**, choose Gemini Helium and enter a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). The free tier has usage limits. On the free tier Google may use what you send (your requests and the app) to improve its products, and people may read it, so do not include personal or confidential information. The Gemini key is also stored only in that browser and is sent only to generativelanguage.googleapis.com. See the [Gemini API terms](https://ai.google.dev/gemini-api/terms) for age and region conditions.
- Your apps, their generations, and the data they save stay in the phone's browser. **Export** downloads the current generation as a single HTML file.
- Exported apps carry a small "Made with HG3 World" mark at the bottom right, which opens a short description and a link to the getting-started guide. It is optional: turn it off in **Settings**. It does not appear in print.
- **Worlds** → **+ Open a file** opens an exported `index.html` as a new world, so you can keep growing it on another phone or browser, or grow an app someone gave you. The file holds only the exported generation: earlier generations and the data saved in the app are not included.
- Export saves `index.html` and a thumbnail picture (world name.png) showing the app's title and description. Upload `index.html` as is, for example to Netlify Drop (one file, so this works from Android too). When you post on X, write the URL and attach the thumbnail. `index.html` also has the tags that show the title and description when the link is shared.
- **Post on X** asks for the URL of your published app (remembered for each world) and opens the X post screen with the text and URL filled in. You post it yourself on X.
- Each app runs in a sandboxed frame, so it cannot read your API key. Its `localStorage` is kept separately for each world.

## Worlds: save under a name

Both versions can keep several apps ("worlds") side by side.

- **Save as…** gives the current world a name. From then on it is saved automatically every time it evolves or you undo.
- **Worlds** lists the saved worlds: **Open** switches to one, **Delete** removes it, **+ New** starts again from Generation 0. The name tag shows the name of the world you are in.
- On the PC, worlds are stored in the `worlds/` folder (one folder per world, with its whole generation history). On the phone, they are stored in the browser.

## Requirements

- [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) (the `claude` command must work and be logged in)
- On Mac or Linux, also [Git](https://git-scm.com/). (The Windows version of HG3 Evolve includes Git.)

No Node.js or Python needed. Each evolution calls Claude Code once, using your own Claude plan (or API) quota and charges. A small request takes about 10 seconds.

## Start

- **Windows**: double-click `start.bat`. The first time, it downloads HG3 Evolve (about 58 MB, with Git) into `hg3evolve\`. The browser opens http://localhost:3939/.
- **Mac / Linux**: run `sh start.command` in this folder (on a Mac you can also double-click it). The first time, it downloads HG3 Evolve into `hg3evolve/`.

To use another port, change `"port"` in `evolve.json`.

## How to use

- "?" → write a request → "Evolve" (Ctrl+Enter). Claude Code's progress streams into the black area below; when it finishes, the screen switches to the new generation.
- "↶ Undo" goes back one generation.
- The name tag or "Lineage" shows the list of requests since Generation 0.
- When the app throws a JavaScript error, an orange dot appears on the "?". The error can be attached to your next request so it gets fixed.
- "Stop" cancels an evolution in progress. On failure or cancellation, the half-written changes are discarded and the current generation stays as it was.
- The "?" stays tucked at the edge so it does not get in the way of the app. Tick "Always show the button" in the panel to keep it out; Ctrl+Shift+? also opens the panel.
- "Export this app" saves the current generation as a zip you can hand to others; "Export evolutions" makes an evolution pack. See the [HG3 Evolve README](https://github.com/hortense667/HG3Evolve#sharing-an-evolved-app).

## How it works

```
evolve.json  Settings for HG3 Evolve (name, folders, port)
EVOLVE.md    Rules for the Claude Code that gets called (what this app is)
template/    Template for Generation 0 (copied to app/ on first start)
pocket/      Phone version (a single static page that calls the Claude or Gemini API)
start.bat / start.command   Start HG3 Evolve (downloaded into hg3evolve/ the first time)
worlds/      Worlds saved under a name (created locally only)
app/         The evolving body (created locally only; not included in the distribution)
  index.html   Entry point
  CLAUDE.md    Rules for Claude Code (written by HG3 Evolve from EVOLVE.md)
  HISTORY.md   Past requests (written automatically)
```

- `hg3evolve serve` serves `app/` at http://localhost:3939/ and adds the "?" to the page. On a request it runs `claude -p` in `app/`, streams progress to the browser, and records the result as one generation in git.
- The generations are simply the git history inside `app/`.
- Claude Code is only allowed to read and write files inside `app/` (it is not allowed to run commands).
- The server listens on 127.0.0.1 only, so it can be opened only from your own computer.
- Data of the evolved app is stored in the browser's localStorage and the like.

## Start over

Press "+ New" in the "?" panel to begin again from Generation 0. To keep the current world, "Save as…" first.

## License

The "HG3 World License" applies to HG3 World itself, its source code, and the accompanying documents in this distribution. Its terms are the same as [HG3 Word](https://github.com/hortense667/HG3Word).

- Free to use for individuals and companies. Publishing, selling, or distributing for a fee anything you make with HG3 World (such as evolved apps) needs no permission from or credit to HG3BJ Lab.
- You may modify the software and redistribute it free of charge. When distributing, include the copyright notice and the full license text, and clearly state if it is a modified version.
- **Distributing HG3 World or a modified version for a fee requires prior permission from the copyright holder.** You are free to charge for installation support or lessons for software that can be obtained free of charge.

See [LICENSE](LICENSE) (Japanese, authoritative) and [LICENSE.en.md](LICENSE.en.md) (English reference translation). Claude Code is not bundled; its provider's terms and fees apply. HG3 Evolve (downloaded on first start) has its own license, and its Windows version includes MinGit from Git for Windows (GPL v2).

## Support

HG3 World is an experimental piece of software the author makes between other work. Bug reports and requests on GitHub are welcome. Replies to individual inquiries and reviews of pull requests may take time, and not every consultation or fix request can be handled.

This software is provided as is. Because it lets AI rewrite a program, the author cannot guarantee how it will behave after evolving. Except where liable by law, the author will not compensate for any damage, such as lost data or charges from external services, arising from the use of or inability to use the software.

## Latest news

News about software from HG3BJ Lab. also appears in the places below (mostly in Japanese). If you are interested, please take a look.

- [X (@hortense667)](https://x.com/hortense667)
- [note](https://note.com/hortense667)
- [Medium](https://medium.com/@satoshi.endo)
- [ASCII.jp column](https://ascii.jp/serialarticles/1225476/)

## Credits / Contact

© 2026 Satoshi Endo, HG3BJ Lab.  
For permission to distribute for a fee, contact [Satoshi Endo (X)](https://x.com/hortense667).
