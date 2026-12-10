# Jutsu Proficiency — M3.3B Implementation Lock

Status: **Implemented as the first proficiency pass in M3.3B.**

## Core idea
Learning a technique and mastering it are separate systems.

A character may **know** a jutsu but still perform it inconsistently. Repeated recorded field use gradually increases that specific technique's proficiency. This applies independently to each eligible jutsu for both Genin and the player Jonin.

M3.3A supplies the persistent per-technique use counters. M3.3B turns those counters into combat consequences.

## Broad specialty proficiency versus technique mastery

The newer broad-proficiency planning layer does **not** replace this per-technique system.

For Medical Arts in particular:

- **Medical Arts** is the character's broad trained medical specialty.
- **Control** is the underlying chakra-precision attribute.
- **Technique proficiency/mastery** remains the character's experience with one specific technique such as Healing Palm, Nerve Release or a future chakra-scalpel technique.

A high Medical Arts score can satisfy prerequisites, improve broad medical potency and unlock branches/passives, while a newly learned medical technique can still begin at low specific mastery. Preserve this separation when the broader proficiency framework is implemented.

See [Medical Arts specialty framework](medical-arts-specialty-framework-2026-09-27.md). The new planning layer does not retroactively claim changes to the current M3.3B implementation.

## Current eligible techniques
The first pass applies to Chakra-forming Fight techniques:

- Ninjutsu
- Genjutsu
- Medical techniques
- Special techniques tagged as Ninjutsu / Genjutsu / Medical

Zero-cost Chakra Focus is excluded from instability. Taijutsu and Weapon Arts continue to use their existing discipline / weapon-familiarity systems for now; technique-specific mastery can be extended to them later without changing this model.

## Readable proficiency bands
A continuous 0–100 score drives calculations while the player sees a readable band:

- **Unfamiliar** — 0–24
- **Practiced** — 25–44
- **Proficient** — 45–69
- **Expert** — 70–89
- **Mastered** — 90–100

The score is derived from persistent recorded uses plus a starting baseline.

## Starting baselines
- Fresh Genin Academy/starting jutsu begin with a modest familiarity baseline.
- The player Jonin begins their original known jutsu at a professional baseline.
- Jutsu learned later through instruction, mentors, quests, scrolls, or self-discovery begin much lower even if the character is already experienced overall.

This preserves the rule that **knowing a newly acquired jutsu does not mean mastering it**.

## Growth rate
Recorded uses are the main M3.3B growth input. Growth has diminishing returns through a square-root curve rather than increasing linearly forever.

For Genin, relevant hidden discipline aptitude influences how naturally proficiency grows. Matching natural elemental affinity gives an additional modest growth advantage for elemental jutsu.

The player never needs to see those hidden modifiers directly.

## What proficiency currently changes
### 1. Execution failure
Low-proficiency jutsu have a small independent chance to break down during execution before their normal target-resolution result matters.

A failed attempt:
- still consumes Chakra,
- still counts as a recorded use at battle writeback,
- can therefore make the ninja better at that jutsu over time,
- produces no normal jutsu effect.

Failure chance trends toward zero as proficiency approaches Mastered.

### 2. Chakra instability
Low proficiency can randomly make a jutsu cost more Chakra than its normal listed amount.

Move details surface:
- normal Chakra cost,
- possible spike cost,
- instability chance.

If the ninja only has enough Chakra for the normal cost, the system never makes an otherwise-unaffordable action appear newly affordable. A committed spike can consume additional available Chakra.

### 3. Chakra efficiency
Proficient / Expert / Mastered users receive small reductions to the jutsu's normal Chakra cost. This stacks with confirmed natural-affinity efficiency where applicable, but the bonuses are intentionally modest.

### 4. Accuracy / application reliability
Proficiency contributes a small accuracy modifier to eligible targeted jutsu. It does not replace the existing Control, discipline, target Agility/Resolve, or elemental calculations.

### 5. Hand-sign burden
Move details show a current execution descriptor:

- Unfamiliar: Slow / deliberate
- Practiced: Deliberate
- Proficient: Standard
- Expert: Fast
- Mastered: Minimal

This is currently an **information / future timing hook** rather than a direct turn-order modifier. We will not distort the validated initiative system until a dedicated action-time / interrupt layer exists.

## What proficiency intentionally does NOT do yet
- It does not substantially inflate raw damage.
- It does not currently narrow the random damage roll.
- It does not yet change AoE control, friendly fire, setup vulnerability, or interrupt windows.
- It does not yet gain from dedicated training, NPC mentor practice, scroll study, or quest practice; those sources remain planned additions.
- It does not yet use encounter-difficulty weighting / anti-grind diminishing returns beyond the score's natural diminishing-return curve.

## Personality overrides
The Genin hybrid-control system remains authoritative.

If a Genin ignores the player's order and uses a different jutsu, the actual performed jutsu is the one whose field use is written back by M3.3A. M3.3B also pre-rolls execution instability across the Genin's eligible jutsu for that turn so an impulse-selected jutsu uses its own proficiency profile rather than the originally commanded move's profile.

## Relationship to related-jutsu discovery
The existing related-technique discovery system still uses persistent use thresholds. Proficiency can later become an additional eligibility requirement for certain discoveries.

Example future condition:

`Projected Strike` + 20 uses + Proficient mastery + suitable Ninjutsu aptitude → breakthrough progress toward `Chakra Burst`.

Discovery continues to grant **learning progress**, not automatic mastery.

## UI direction
Do not clutter the main move list with a second progress bar.

Move Details can show compact proficiency information, including:

- proficiency band and score,
- recorded uses,
- execution reliability,
- Chakra stability / possible spike,
- hand-sign burden.

The normal Action Preview remains focused on target outcome; proficiency detail lives primarily in Move Details until the final combat UI pass.

## Future sources of proficiency growth
The architecture should later allow proficiency progress from:

1. successful combat use,
2. failed combat attempts at reduced or normal field-experience value depending balance,
3. dedicated technique practice,
4. player-Jonin instruction when the Jonin knows the same jutsu,
5. NPC mentors / specialist trainers,
6. quests,
7. scroll study,
8. rare breakthrough conditions.

Meaningful mission use should eventually be weighted more heavily than repeatedly farming trivial encounters.
