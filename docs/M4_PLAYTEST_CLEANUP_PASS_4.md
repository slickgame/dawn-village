# M4 Playtest Cleanup Pass 4 — Final Pre-Visual Cleanup

This pass is the intended stopping point for systems cleanup before the project shifts into visual-direction and screen concept work.

## 1. One five-day training entry point

The separate Mastery Training launcher is retired from the player-facing prototype navigation.

`UnifiedTraining.jsx` now provides one **Training** screen with two modes on the same five-day calendar:

- **General Development** — attribute/discipline work, tools, affinity testing, direct technique instruction, rest, and squad drills.
- **Mastery & Hand Signs** — known-jutsu proficiency practice, Hand Sign Speed training, Jonin mentorship/self-practice, and rest.

Both modes still use their already-tested underlying resolution systems. The goal here is UX consolidation, not a training-math rewrite.

The old M2 `Plan 5-Day Training` CTA is hidden while this consolidated prototype planner is active so the player does not see two competing training interfaces.

## 2. Visible combat resume

Pass 3 added the checkpoint foundation. Pass 4 surfaces it to the player:

- an unfinished autosaved battle exposes **Resume Battle**;
- the button includes the saved round and mission encounter title when relevant;
- stale checkpoints disappear when run identity/day/mission state no longer matches;
- completed fights still clear their checkpoint after normal writeback.

This remains intentionally lightweight until the future visual home screen defines the permanent save/resume presentation.

## 3. Player navigation vs DEV shortcuts

The old milestone launcher pile is replaced with a temporary player-facing navigation strip:

- Mission Board
- Training
- Squad Bonds
- Equipment
- Development
- Bingo Book

The raw **Combat Test** is moved behind a small DEV toggle. This makes the current prototype easier to read before the home/hub screen is redesigned.

## 4. Deliberately not expanded here

The following are intentionally deferred rather than allowed to delay the visual concept phase:

- permanent injury/death;
- continuous action gauge / M3.4;
- enemy AI overhaul;
- large jutsu/economy rebalance;
- final save-slot/load-menu UX;
- final home/navigation implementation;
- replacing temporary mission-combat presentation architecture solely for code cleanliness before the planned combat-screen redesign.

## Visual concept phase target

After this pass, the next work should define the visual language of Dawn Village and produce screen concepts in this order:

1. Title / start screen
2. Village home / Jonin hub
3. Squad home / roster
4. Mission Board
5. Combat
6. Training
7. Development / Genin record

The concepts should be treated as targets for a later UI implementation pass rather than constrained by the current prototype card layouts.
