# Jutsu Proficiency — Deferred Design Lock

Status: **Design locked; implementation deferred until after M3.2D equipment/weapon specialization and persistent combat-use writeback.**

## Core idea
Learning a technique and mastering it are separate systems.

A character may **know** a jutsu but still perform it inconsistently. Repeated use, focused practice, mentorship, and relevant gameplay conditions gradually increase that technique's individual proficiency.

This applies to both Genin and the player Jonin.

## What proficiency should improve
Depending on the technique, higher proficiency can improve several dimensions rather than only raw damage:

- lower failure / miscast chance
- lower chance of an inefficient Chakra-cost spike
- reduced average Chakra cost
- faster execution / fewer effective hand-sign beats
- better hit or application reliability
- more stable status/debuff application
- reduced setup vulnerability
- improved control of AoE or friendly-fire-sensitive techniques
- eventual access to technique-specific variants, follow-ups, or related-jutsu discoveries

Not every technique needs every dimension. Technique definitions should specify which proficiency effects apply.

## Suggested proficiency states
Use a continuous hidden/raw value for calculations, while showing readable mastery bands to the player.

- **Unsteady** — newly learned; meaningful execution risk
- **Practiced** — usable in ordinary field combat
- **Reliable** — most basic instability removed
- **Expert** — efficient and fast
- **Mastered** — very stable; eligible for advanced variants / strong related-technique discovery hooks

Exact thresholds are intentionally not locked yet.

## Newly learned jutsu
Reaching 100% learning progress means the character **knows** the technique; it should not mean instant mastery.

A newly learned technique should normally enter the combat loadout at low-to-moderate proficiency. Academy fundamentals may begin at higher baseline proficiency than newly acquired field techniques.

## Example: Fire Style technique
A newly learned Fire Release projectile could have:

- occasional execution failure
- occasional +10–25% Chakra inefficiency spike
- longer execution timing / more hand-sign exposure
- less certain hit/application rate

With repeated successful use and training:

- failure chance trends toward negligible
- Chakra spikes become rarer and eventually disappear
- average Chakra efficiency improves modestly
- execution becomes faster
- control/reliability improves

The goal is to make growth feel like **better command of the same jutsu**, not merely larger damage numbers.

## Progress sources
Technique proficiency can gain experience from:

1. successful combat use
2. unsuccessful attempts, at a reduced rate
3. dedicated technique practice
4. instruction from a teacher who knows the same technique
5. NPC mentors / specialist trainers
6. quest events
7. scroll study
8. rare breakthrough conditions

Repeatedly spamming a trivial encounter should eventually face diminishing returns or context weighting so mastery rewards meaningful use rather than grinding the weakest target forever.

## Relationship to technique discovery
Usage and proficiency should feed the related-technique discovery system.

Example:

`Projected Strike` → repeated use + sufficient proficiency → chance to discover progress toward `Chakra Burst`.

A discovery condition may require any combination of:

- use count
- proficiency band
- successful uses
- specific battle situation
- affinity
- attribute / discipline threshold
- mentor present
- mission condition
- another known prerequisite technique

Discovery should usually grant **learning progress**, not automatically grant mastery.

## Relationship to the player Jonin
The player Jonin follows the same rules.

The Jonin may begin with professional-level proficiency in starting techniques, but newly acquired techniques from NPC mentors, quests, scrolls, or self-discovery should still need practice.

This gives the Jonin their own long-term growth path without overshadowing the Genin.

## UI direction
Do not clutter the main battle move list with numeric mastery percentages by default.

Move Details / character records can show a compact proficiency label such as:

`Wind Cutter · Reliable`

Action Preview may surface only proficiency-relevant consequences, for example:

- Execution: 96%
- Chakra: 9–11
- Hand Signs: Fast

Exact UI comes later when timing and failure mechanics are implemented.

## Why implementation is deferred
M3.2D needs to settle equipment, weapon specialization, and tool-use rules first. Combat is also still non-persistent, so meaningful use-based proficiency cannot yet be saved after battle.

When persistent combat progression arrives, the technique-learning data model should be extended with per-technique proficiency rather than replaced.
