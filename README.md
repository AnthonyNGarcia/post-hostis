# Post Hostis

A browser-based, single-player post-apocalyptic visual novel and survival prototype built with React, TypeScript, Vite, and Node.js. The player can run the complete game locally and offline after dependencies are installed.

## Implemented

- Story-first prologue with explicit breakout escalation and a randomized acquaintance relationship
- Randomized profession, calamity, starting location, carried item, and shelter-dependent paths
- Context-aware rescue, conditional Friend’s House shelter, and populated River Settlement contribution system
- Persistent status rail during all exploration scenes with hover explanations and exact consequence previews
- 50-base energy, 25-energy first exploration, carry penalties, and depth 1–5 chained expeditions
- 330 authored/generated replay-aware scenarios with PG/immersive text, quiet events, prologue-specific routes, skill gates, gear gates, and party gates
- Five attributes: Charisma, Intelligence, Strength, Endurance, and Perception
- Companions with stats, equipment, health, trust, energy, active-party state, shelter tasks, and nightly work reports
- Party capacity and half-base-stat contribution checks
- 25-node, five-branch skill tree with real prerequisites and attribute requirements
- 24 crafting recipes for tools, medicine, weapons, infrastructure, settlement projects, and new exploration options
- 60+ items, consumables, weapons, gear, materials, knowledge, valuables, and craftables
- Shelter security, comfort, water, population, rules, standing, upgrades, and repeating work
- Session-storage save/load/delete with automatic migration for older saves
- Eight locally bundled raster scene photographs, four contextual music tracks, and original Web Audio sound effects
- Full attribution menu and Git LFS tracking for raster art and music

## Development

```powershell
cd post-hostis
npm.cmd run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173/`.

## Validation

```powershell
npm.cmd run lint
npm.cmd run build
```

## Persistence

The prototype uses `sessionStorage`, so saves remain available while the browser tab/session remains active. Settings and saves use namespaced `post-hostis.*` keys. Saves include prologue choices, relationships, shelter, companions, equipment, tasks, skills, crafting state, exploration depth, and replay history.

## Gameplay Systems

- **Charisma** affects de-escalation, recruitment, trade, trust, exceptional social options, and party/settlement capacity.
- **Intelligence** affects crafting, repairs, identification, action efficiency, and XP gain.
- **Strength** affects labor, melee, forced access, construction, carry capacity, and rare rescue routes.
- **Endurance** affects health, maximum energy, recovery, and damage resistance.
- **Perception** affects hidden finds, danger warning, pathfinding, toxic identification, and ranged awareness.

Exploration costs 25 base energy and can continue into deeper chains as long as the group has enough energy. Deeper variants expose stronger rewards, harder consequences, recruitment, crafting-synergy routes, and group-dependent checks.

## Assets

Third-party raster art and music are bundled under `public/assets` for offline play and tracked through Git LFS. Every bundled source has an in-game record in `src/game/attributions.ts` with exact creator, source, license, and modification details. Music is by Kevin MacLeod under CC BY 4.0; raster scenes use CC0 or CC BY-SA sources with visible in-game attribution.

Before adding a new asset, verify redistribution rights and add the exact attribution record before release.
