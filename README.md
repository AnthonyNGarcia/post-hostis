# Post Hostis

A browser-based, single-player post-apocalyptic visual novel and survival prototype built with React, TypeScript, Vite, and Node.js. The player can run the complete game locally and offline after dependencies are installed.

## Implemented

- Story-first, click-through prologue with immediate-collapse framing
- Randomized three-choice profession, calamity, starting location, and carried-item moments
- Context-aware coworker rescue and first-night shelter decision
- Day 1 gameplay loop: Explore, Rest, party conversation, and Sleep
- 44 replay-aware exploration scenarios with multiple choices and post-choice story outcomes
- Prologue-specific events plus general scenarios and quiet “nothing happens” events
- PG and immersive variants for dangerous or severe story descriptions
- Five attributes: Charisma, Intelligence, Strength, Endurance, and Perception
- Attribute-gated and exceptional choices, player XP, levels, health, energy, and carry capacity
- 30+ items, consumables, tools, gear, weapons, medicine, materials, valuables, and equipment bonuses
- Left-side status rail, inventory chest modal, and placeholder skill tree
- Session-storage save/load/delete support
- Eight locally bundled raster scene photographs and two locally bundled music tracks
- Full attribution menu with exact source, creator, license, and modification records
- Git LFS patterns for raster images, music, and font assets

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

The prototype uses `sessionStorage`, so saves remain available while the browser tab/session remains active. Settings and saves use namespaced `post-hostis.*` keys. Saved games include prologue choices, current shelter, party, inventory, resources, player attributes, health, energy, XP, and seen exploration events.

## Gameplay Systems

### Attributes

- **Charisma** affects de-escalation, recruitment, trade, trust, exceptional social options, and future party/settlement capacity.
- **Intelligence** affects crafting and repair requirements, item identification, action efficiency, and character/skill XP gain.
- **Strength** affects labor output, melee, forced access, construction, carrying capacity, and rare rescue routes.
- **Endurance** affects health, maximum energy, recovery, and damage resistance.
- **Perception** affects hidden finds, danger warning, pathfinding, toxic identification, and ranged awareness.

### Assets

Third-party raster art and music are bundled under `public/assets` for offline play and tracked through Git LFS. Every bundled source has an in-game record in `src/game/attributions.ts` and an original-license link. The CC0 Poly Haven imagery and the CC BY/CC BY-SA Wikimedia sources were downloaded from verified source pages. Music is by Kevin MacLeod and is licensed under CC BY 4.0.

Before adding a new asset, verify its redistribution license, keep its license/source record, and add the attribution entry before release.
