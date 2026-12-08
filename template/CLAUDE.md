# About this folder

This is the body of "HG3 World" (HG3ワールド), an app that rewrites itself to evolve. Each time the user
makes a request with the "?" button at the bottom right of the screen, you (Claude Code) are called to rewrite
the files in this folder and evolve the app. When you finish, the browser reloads automatically and shows the new app.

## Rules

- The entry point is `index.html`. It is shown inside an iframe at `/app/index.html`.
- Write plain HTML / CSS / JavaScript with no build step. You may split out `.js` and `.css` files (use relative paths).
- npm packages and build tools are not available. If you need an external library, load it from a CDN with `<script src>`.
- To keep data, use `localStorage` or `IndexedDB` (there is no storage on the server side).
- The bottom-right corner (about 280px from the right and 80px from the bottom) is always covered by the outer
  "HG3 World" name tag and the "?" button, so do not put important buttons or inputs there.
  Do not recreate or try to hide the name tag or the "?" button in the app (they live outside and cannot be reached from this folder).
- Keep existing features working unless the request explicitly asks to change them.
- `HISTORY.md` holds the history of past requests. Use it to understand intent (it is appended automatically; do not edit it yourself).
- The user may write in English or Japanese. Use the language of the request for any text you add to the screen,
  unless asked otherwise. The shell's chosen language is in `localStorage.getItem('hg3world.lang')` (`'en'` or `'ja'`).
- When you finish, report what you changed in 1-3 lines, in the language the request asks for.

---

# このフォルダについて（日本語）

ここは「HG3ワールド」（自分で自分を書き換えて進化するアプリ）の本体です。上の英語のルールと同じ内容です。
利用者は英語でも日本語でも注文します。画面に足す文字は、注文の言語に合わせてください。
