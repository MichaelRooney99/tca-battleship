# Session log 10: Make it an installable PWA

## Prompt

> Make it an installable PWA

## Response

Steps taken:

1. Inspected the project. Vite and React, `base` is `/tca-battleship/`, build output goes to `docs/`. `public/` already had generated icons (`pwa-64x64.png`, `pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon-180x180.png`, favicons). `vite-plugin-pwa` was not installed.
2. Installed the plugin with `npm i -D vite-plugin-pwa`.
3. Edited `vite.config.ts` to add `VitePWA` with:
   - `registerType: 'autoUpdate'`
   - a manifest (name, short name, theme colour `#a8501f`, standalone display, `start_url` and `scope` of `/tca-battleship/`, the four icons with the maskable one marked)
   - Workbox precaching of js, css, html, svg, png, ico and woff2 files, with a navigation fallback to `/tca-battleship/index.html`
4. Edited `index.html` so the favicon and apple-touch-icon links point under `/tca-battleship/` (they were root-relative and would break on the deployed path).
5. Ran `npm run build`. It succeeded and generated `docs/manifest.webmanifest`, `docs/sw.js`, `docs/registerSW.js` and a Workbox runtime, precaching 20 entries.

Notes:

- Not tested in a browser or by installing it.
- The new files in `docs/` need to be committed for the deployed site to pick them up.
