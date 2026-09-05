# Dawn Village — M2A Training & Discovery

A playable prototype for the menu-based shinobi squad roguelike.

## Current milestone

**M2A — Squad Hub + Training & Discovery**

This branch builds on the completed Genin art integration and turns the generator into the beginning of the actual game loop.

### Included

- Title screen with New Assignment / Continue
- Simplified faceless Jonin creator
- Seeded assignment of three permanent Genin from the registered art pool
- No rerolls
- Concept-driven Dawn Village Squad Hub
- Restored navigation for Training, Squad Records, Mission Board, Bingo Book, Relationships, Equipment, and the Village Map
  - Training and Squad Records are active in M2A
  - later systems remain visibly present but locked until their milestone
- Five-day training blocks
- Individual training focus for each Genin
- Squad drills and teamwork growth
- Fatigue and recovery
- Affinity testing
- Gradual Suspected → Confirmed training discoveries
- Training-result reports
- Training discoveries visible in Genin records
- DEV INSPECT remains available for checking discovery coherence
- Existing battle-art preview remains available as a DEV route
- Local save/continue using `localStorage`

## Visual implementation

The Squad Hub and Training screen use the audited production assets under `Concept Art/`.

Locked direction:
- dark charcoal / indigo UI surfaces
- muted antique-gold / bronze trim
- restrained purple accents
- painterly Dawn Village atmosphere
- dynamic text, values, meters, and status handled in React/CSS
- Genin portraits remain live from the registered character art pool

## Run it

```bash
npm install
npm run dev
```

## Validate

```bash
npm run test:all
npm run build
```

`test:all` runs the existing Genin roster/asset checks plus the M2 training smoke test.

## M2A playtest questions

1. Does the Squad Hub finally feel like the actual home screen of the game rather than a generator test page?
2. Does the visual hierarchy match the approved Home / Squad Hub concept closely enough at normal desktop scale?
3. Is it obvious that Training and Squad Records work while the later systems are intentionally locked?
4. Do five-day training blocks feel understandable without becoming busywork?
5. Do discoveries feel earned through repeated observation rather than like hidden stats being exposed?
6. Does fatigue create useful pressure to vary training and recovery?
7. Do the three Genin continue to feel visually distinct throughout the new flow?

The next step after this pass is to tune Training & Discovery from playtest feedback, then connect the Mission Board → Field Travel → Combat → Debrief loop.
