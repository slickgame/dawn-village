# Playtest Cleanup Pass 2 — Combat Balance + KO Stabilization

This pass addresses two deeper findings from the cumulative hands-on playtest without changing the cast timeline, relationship graph, mission persistence rules, or permanent-injury boundary.

## 1. Weapon Arts vs unarmed damage

The playtest showed Basic Slash and projectile Weapon Arts resolving below ordinary punches even when the actor had the correct equipment. That made swords and field weapons feel cosmetically different rather than meaningfully dangerous.

A thin `combatFixes.js` wrapper now applies an explicit equipment-force bonus to Weapon Arts before the existing combat resolver evaluates damage:

- Blade / sword: +10 base power; learned D-rank weapon techniques receive +2 more.
- Staff: +7 base power; D-rank +2.
- Kunai: +6 base power; D-rank +2.
- Shuriken: +5 base power; D-rank +2.
- Senbon: +3 base power; D-rank +2.

The existing weapon familiarity adjustments, equipment gates, projectile consumption, accuracy, and action costs remain intact. The intent is not that every weapon user automatically out-damages a Taijutsu specialist. Rather, a normal equipped sword should generally hit harder than a normal unarmed basic strike, while high-end Taijutsu specialists can still exceed generic weapon users through Strength, Taijutsu aptitude, and stronger learned techniques.

The wrapper is idempotent: actions receive the bonus once and carry a marker so reopening or persisting combat state cannot stack the bonus repeatedly.

## 2. Stabilizing Salve can recover a KO'd ally

The playtest exposed a frustrating dead end: once a Genin reached 0 HP, no carried item could target them, even though Stabilizing Salve read like the most plausible emergency field treatment.

Stabilizing Salve now has two uses:

- Conscious ally: preserves its old role and clears Off-Balance / Disrupted.
- Knocked-out ally: restores consciousness at 12% max HP, clears any pending cast, and applies `Groggy` as the next-action weakness state.

A revived ally does not receive an immediate bonus turn. They re-enter the normal timeline at their next valid slot / rebuilt round. First Aid Kit remains a conscious-target heal, so emergency recovery is intentionally a two-step resource decision if the player wants the recovered ninja back at safer HP.

This is KO recovery, not resurrection and not permanent-injury removal. Permanent injury/death remains disabled under the current prototype rules.

## Architecture

`src/combatFixes.js` wraps `combatRelationships.js` rather than rewriting the validated M3.3 combat engine. `combat.js` exports the wrapper to the UI, while `missionCombat.js` uses the same wrapper for mission encounter initialization / enemy advancement. This keeps standalone Combat Test and mission combat on the same balance rules.

## Deferred from the playtest backlog

- Full save / load UI and mid-battle autosave recovery.
- Merging Mastery Training into the standard five-day training planner.
- Broader jutsu / enemy / economy balance pass after more play data.
- Permanent injury / death rules.

No assistant-side local build pass is claimed; runtime validation remains deferred while the project is in fix-development mode.
