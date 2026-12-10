# Battleship Companion

A companion app for the physical board game Battleship. Use it to track the shots you fire, keep an eye on the enemy fleet, and record who wins each game. It is an installable, offline-capable PWA, so it works on a phone at the game table.

Live site: <https://michaelrooney99.github.io/tca-battleship/>

## Features

- **Home:** leaderboard, general facts about all recorded games, and a list of past games.
- **Setup:** pick the players for a new game, either from previous players or by entering new names.
- **Play:** a 10x10 grid where tapping a cell cycles it through its states (empty, hit, miss, sunk). It also has:
  - a fleet tracker where you mark ships as sunk
  - a shot history
  - a heatmap that suggests where remaining ships are most likely to be
  - a win celebration when you finish the game
- **Player detail:** per-player stats, reached from the leaderboard.
- **Light and dark themes:** starts from the browser setting and remembers your choice.
- **Installable PWA:** manifest, icons and a service worker (via `vite-plugin-pwa`) allow installing it and running offline. Fonts are self-hosted, so it keeps its look offline too.

## Data storage

- The current game (players, grid, fleet, shots) and finished game results are saved in `localStorage`, so a refresh does not lose a game in progress.
- The theme and the saved email are stored with `localForage`.
- If you enter an email in the app, finished games are also saved to a cloud API (DynamoDB-style records, see [src/tca-cloud-api.ts](src/tca-cloud-api.ts)), and your games are loaded back from it. With no email, everything stays on the device.
- Cloud results are merged with the games on the device, never swapped in for them. A game finished offline stays on the device and is uploaded the next time the app loads online (`mergeGameResults` and `getUnsyncedGames` in [src/GameResults.ts](src/GameResults.ts), covered by tests).
- A fresh install starts empty. The leaderboard and stats fill in as games are finished.

## Tech stack

- React 19 and TypeScript
- Vite 8
- React Router (hash routing)
- Tailwind CSS 4 and daisyUI
- localForage and `localStorage`
- `vite-plugin-pwa` and `@vite-pwa/assets-generator`
- `@fontsource` (self-hosted DM Serif Display and DM Sans)
- Vitest for tests and Oxlint for linting

## Getting started

```sh
npm install
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the site into `docs/` (served by GitHub Pages) |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Vitest tests |
| `npm run lint` | Lint with Oxlint |
| `npm run generate-pwa-assets` | Regenerate the PWA icons in `public/` from `public/logo.svg` |

## Project layout

- `src/pages/`: the Home, Setup, Play and PlayerDetail screens
- `src/components/`: grid, fleet tracker, shot history, layout and other UI pieces
- `src/GameResults.ts`: game types, leaderboard and statistics logic
- `src/gridLogic.ts`, `src/heatmap.ts`: grid state and probability heatmap
- `src/hooks/`: `localStorage` and `localForage` state hooks
- `AI/`: logs of the AI-assisted sessions used to build the app
- `docs/`: production build output (do not edit by hand)

## Deployment

The app is built with a base path of `/tca-battleship/` and output to `docs/`, which GitHub Pages serves. Run `npm run build` and commit the updated `docs/` folder.
