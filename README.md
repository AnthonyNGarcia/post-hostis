# Post Hostis

A browser-based, single-player post-apocalyptic survival game built with React, TypeScript, Vite, and Node.js.

## Current Scaffold

- Main menu with New Game, Continue, Load Game, Settings, and Attributions
- Session-storage persistence for settings and save slots
- Fullscreen and PG/immersive content-filter settings
- Save/load/delete UI
- Placeholder game-screen shell
- Git LFS patterns for art, audio, and font assets
- Offline-first asset structure under `public/assets`

This is the menu and persistence scaffold only. Game mechanics are intentionally not implemented yet.

## Development

```powershell
cd post-hostis
npm.cmd run dev
```

Open the local URL printed by Vite.

## Validation

```powershell
npm.cmd run lint
npm.cmd run build
```

## Persistence

The prototype uses `sessionStorage`, so saves remain available while the browser tab/session remains active. Settings and saves are namespaced under `post-hostis.*` keys.

## Assets

Third-party assets will be stored in `public/assets` and tracked through Git LFS. Every asset must have its license and attribution added to `src/game/attributions.ts` before release.

No third-party music or art has been added yet.
