# Dawn Village Enemy Art Library

This folder is the **canonical source library** for enemy character artwork and visual design documentation.

## Folder structure

- `ENEMY_ART_BIBLE.md` — locked visual direction, current enemy roster, family rules, and production standards.
- `Bandits/` — roadside criminal family source art.
- `Mercenaries/` — hired/contract opposition source art.
- `Rogue_Shinobi/` — trained unaffiliated/rogue shinobi source art.
- `Elites/` — unique named elite enemies such as Ashen Reed.

## Runtime assets

Game-ready copies used by the browser build belong under:

`public/assets/enemies/`

The source library in `Enemies/` is for original generated art, approved masters, references, and future production files. Runtime assets should be normalized transparent PNGs with stable filenames.

## Production rule

One enemy pose per file. Do not use sprite sheets, grids, atlases, or multi-character sheets unless explicitly requested.
