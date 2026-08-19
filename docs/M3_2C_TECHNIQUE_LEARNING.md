# M3.2C — Technique Learning & Instruction

## Core rule: the player Jonin cannot teach what they do not know

Direct squad instruction is constrained by the player Jonin's own learned repertoire.

- **Technique Instruction** only lists techniques the player Jonin personally knows.
- A high student aptitude does not bypass this requirement.
- A matching natural affinity does not create a technique from nothing.
- If the player Jonin does not know a technique, the squad must find another learning source.

The current player Jonin repertoire is derived from creation choices (primary discipline, secondary discipline, and natural affinity) and is persisted as `jonin.knownTechniques` when the run is hydrated.

## Learning is progress-based

A technique is not normally learned from one click or one five-day block.

Each student can accumulate `development.techniqueProgress[techniqueName]` from 0–100. When progress reaches 100, the technique is added to the student's Known Techniques and therefore automatically becomes eligible for the data-driven combat loadout.

Instruction speed can be affected by:

- the student's relevant discipline/specialty aptitude
- fatigue
- the player's mentor style and relevant expertise
- technique rank
- natural affinity for elemental techniques

A matching elemental affinity helps learning internally even if the student's affinity is still **Untested**. The UI should not reveal the hidden affinity merely because progress was faster.

## Technique sources

The learning model supports multiple sources rather than treating the player Jonin as the only teacher.

1. **Jonin Instruction** — direct five-day squad training; player Jonin must know the technique.
2. **NPC Mentor** — future village or traveling specialists can teach techniques the player Jonin does not know.
3. **Quest** — mission outcomes can grant a technique outright or add progress toward one.
4. **Scroll** — found, purchased, inherited, or rewarded scrolls can unlock instruction/progress.
5. **Self Discovery** — Genin and Jonin can develop related techniques through repeated use and gameplay conditions.

The source history is stored per technique so later UI can explain where progress came from.

## Related-technique discovery

`src/techniqueLearning.js` includes a first prototype relationship graph. Examples include:

- Straight Punch → Driving Strike
- Sweeping Kick → Guard Break
- Projected Strike → Chakra Burst
- False Sound → Distracting Image
- Ember Shot → Cinder Veil
- Water Bullet → Flowing Guard
- Wind Cutter → Gale Step
- Stone Spear → Earthen Guard
- Spark Needle → Flash Step

Each prototype discovery rule has:

- a minimum recorded use count
- optional aptitude requirements
- a small chance per eligible use after the threshold
- a progress grant rather than guaranteed instant mastery

This lets a fighter occasionally have a breakthrough after repeatedly relying on a technique without making every use deterministic progression.

## Gameplay-condition discoveries

The same system is intended to support conditions beyond raw use count, for example:

- use a technique while under a specific status
- land a technique repeatedly against a stronger opponent
- protect a teammate at critical HP
- combine two compatible techniques in the same battle
- finish a mission with a specific technique
- encounter a particular teacher, location, clan record, or environmental condition
- meet attribute, discipline, affinity, or specialty thresholds

These conditions should usually grant **insight/progress** first. Full instant unlocks should be reserved for cases where the fiction supports it, such as a completed scroll or direct quest reward.

## Jonin progression

The same progress/source model exists for the player Jonin. This is important because the Jonin's future repertoire should also expand through NPC mentors, quests, scrolls, and self-discovery.

Once persistent combat writeback is enabled, combat technique-use counts can feed the self-discovery rules for both Genin and the Jonin.

## Current implementation boundary

Implemented in M3.2C:

- persistent Jonin known-technique list during run hydration
- Technique Instruction as a five-day training focus
- direct-teaching restriction to player-Jonin-known techniques
- student technique progress and source history
- completed techniques automatically join the student's Known Techniques
- partial technique progress visible in the Genin record
- related-technique discovery APIs and prototype rules for both Genin and Jonin
- generic progress APIs suitable for future NPC mentors, quests, and scrolls

Still deferred:

- actual NPC trainer/mentor characters
- trainer quest chains
- scroll inventory/use UI
- persistent post-battle technique-use writeback
- condition-driven discovery events in missions
- Jonin technique-learning UI
- C/B/A/S-rank instruction balance and promotion gates
- final mastery/proficiency system after a technique is first learned
