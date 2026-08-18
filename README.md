# Dawn Village — M1 Squad Assignment Prototype

A first playable prototype for the menu-based shinobi squad roguelike.

## What M1 includes

- Title screen with New Assignment / Continue
- Simplified faceless Jonin creator
- Seven attribute priorities: 2 Exceptional / 2 Strong / 2 Standard / 1 Weak
- Primary + Secondary discipline
- Six specialties
- Natural elemental affinity
- Combat Doctrine + Mentor Style
- Seeded procedural generation of three permanent Genin
- One-by-one assignment reveal with **no reroll**
- Genin records that deliberately hide much of their true aptitude
- Local save/continue using `localStorage`
- DEV toggle on the Squad screen to compare visible information against hidden generator data during testing

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`).

## Build test

```bash
npm run build
```

## M1 playtest questions

1. Do the three students feel meaningfully different on first reveal?
2. Do you become curious about information that is still unknown?
3. Is enough information visible to make each Genin interesting without exposing their future build?
4. Does the faceless Jonin creator feel quick enough for repeated roguelike runs?
5. Do any of the Jonin choices feel unnecessary or redundant?
6. When DEV mode reveals the hidden data, does it feel consistent with the visible Academy evaluation without being too predictable?

The next intended milestone is **M2 — Training & Discovery**.
