# Dawn Village — M1.2 Generator Coherence

A playable prototype for the menu-based shinobi squad roguelike.

## Current milestone

**M1.2 — Generator Coherence**

This pass keeps the tested M1/M1.1 flow and makes the hidden Genin generator internally consistent before Training & Discovery is added.

### Included

- Title screen with New Assignment / Continue
- Simplified faceless Jonin creator
- Seven attribute priorities: 2 Exceptional / 2 Strong / 2 Standard / 1 Weak
- Primary + Secondary discipline
- Six specialties
- Natural elemental affinity
- Combat Doctrine + Mentor Style
- Seeded procedural generation of three permanent adult Genin (starting ages 18–24)
- No rerolls
- Expanded name and household/background pools
- Unique surnames within a starting squad unless intentional family relationships are added later
- Academy evaluations generated from the student's underlying profile
- First-impression behavior that hints at personality without displaying trait labels
- Persistent `visualProfile` metadata for future generated portraits/full-body/battle art
- Expanded DEV INSPECT panel containing the complete generator truth
- Local save/continue using `localStorage`

### Adult Genin policy

- **Genin is an entry-level professional shinobi rank, not a child age category.**
- All newly generated Genin start at ages **18–24**.
- Legacy saves with Genin younger than 18 are migrated deterministically into the adult range when loaded.
- The Academy is treated as an adult training/licensing institution; graduation does not occur before age 18.
- Internal code may still use `student` as a mentor/training role label, but player-facing copy should prefer Genin, trainee, squad member, or Academy graduate where appropriate.

### M1.2 coherence rules

- Rare traits now constrain or strongly bias the aptitudes they describe.
  - **Fine Chakra** guarantees strong Control growth and biases Medical/Sealing aptitude.
  - **Natural Sensor** guarantees strong Perception growth and Sensory aptitude.
  - **Expansive Chakra** guarantees strong Chakra growth.
  - **Iron Nerves** guarantees strong Resolve growth.
  - **Weapon Prodigy** guarantees exceptional Ninja Tools aptitude and a meaningful tool preference.
  - **Fragile Constitution** now actually suppresses Vitality growth/current durability.
- Household backgrounds provide small, plausible nudges rather than defining a build.
- Starting techniques are selected from the student's strongest observed discipline.
- Strong discipline evidence is no longer randomly hidden as `Unknown`; uncertainty is concentrated around genuinely middling Academy records.
- Hidden potential can still surprise the player. Coherence does **not** mean the Academy can perfectly predict a student's future.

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

## M1.2 playtest questions

1. Do rare traits and their underlying growth/specialty numbers now agree with each other?
2. When a student starts with Taijutsu/Ninjutsu/Genjutsu techniques, does the Academy record usually acknowledge that evidence?
3. Do household backgrounds feel plausible without making a student's future obvious?
4. Can students still contain interesting surprises, such as a physical fighter with unexpected Medical or Sensory talent?
5. Do any visible Academy statements contradict the DEV INSPECT truth in a way that feels accidental rather than like incomplete information?

Once this coherence check passes, M1 is considered complete and the next milestone is **M2 — Training & Discovery**.
