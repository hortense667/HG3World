# About this app: HG3 World

This is "HG3 World" (HG3ワールド), an app that rewrites itself to evolve. It started as an empty page
("Nothing here yet."); each request made with the "?" turns it, little by little, into whatever the user wants.

- The entry point is `index.html`, opened at `http://localhost:3939/`.
- Write plain HTML / CSS / JavaScript with no build step. You may split out `.js` and `.css` files (use relative paths).
- npm packages and build tools are not available. If you need an external library, load it from a CDN with `<script src>`.
- To keep data, use `localStorage` or `IndexedDB` (there is no storage on the server side).
- A small "?" peeks out at the right edge of the window, and comes out (with a name tag) when the pointer gets near.
  It is added by the server, not by the files here: do not recreate it, and do not remove or hide
  the `<hg3-evolve>` element it lives in.
- Keep existing features working unless the request explicitly asks to change them.
- The user may write in English or Japanese. Use the language of the request for any text you add to the screen,
  unless asked otherwise. The language chosen in the "?" panel is `localStorage.getItem('hg3evolve-lang')`
  (`'en'` or `'ja'`; if it is not set, follow `navigator.language`).

# このアプリについて：HG3ワールド（日本語）

上の英語と同じ内容です。空っぽのページから始まり、「？」の注文で少しずつ育っていくアプリです。
画面に足す文字は、注文の言語に合わせてください。右端の「？」はサーバーが差し込むもので、作り直したり隠したりしないこと。
