# Dawn Village — M1.1 Assignment Polish

A playable prototype for the menu-based shinobi squad roguelike.

## Current milestone

**M1.1 — Make the Assignment Matter**

This pass keeps the tested M1 flow and improves the procedural Genin reveal before training is added.

### Included

- Title screen with New Assignment / Continue
- Simplified faceless Jonin creator
- Seven attribute priorities: 2 Exceptional / 2 Strong / 2 Standard / 1 Weak
- Primary + Secondary discipline
- Six specialties
- Natural elemental affinity
- Combat Doctrine + Mentor Style
- Seeded procedural generation of three permanent Genin
- No rerolls
- Expanded name and household/background pools
- Unique surnames within a starting squad unless intentional family relationships are added later
- Academy evaluations generated from the student's underlying profile rather than an unrelated random note
- First-impression behavior that hints at personality without displaying trait labels
- Persistent `visualProfile` metadata for future generated portraits/full-body/battle art
- Player-facing records that hide implementation-only visual prompts
- Expanded DEV INSPECT panel containing the complete generator truth
- Local save/continue using `localStorage`

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints, normally `http://localhost:5173`.

## Build

```bash
npm run build
```

## M1.1 playtest questions

1. Do the Academy evaluation and first impression make each student feel like a person rather than a stat block?
2. Can you form reasonable theories about a student's strengths without knowing their actual hidden aptitudes?
3. Does DEV INSPECT show that the visible clues are related to the generator truth without making the future completely predictable?
4. Are ordinary or apparently mediocre students still interesting?
5. Do any generated records feel contradictory or repetitive?

The next intended milestone is **M2 — Training & Discovery**.
