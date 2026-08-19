# M3.2E — Items & Field Consumables Status

## Implemented
- Activates the previously placeholder **Items** combat command.
- Adds a shared encounter inventory with prototype First Aid Kit, Chakra Ration, Stabilizing Salve, Smoke Bomb, and Explosive Tag supplies.
- Items use the locked **tap once to preview / tap the same target again to commit** interaction.
- Ally-targeted and enemy-targeted items make only valid living targets clickable.
- Item Preview shows remaining quantity and the expected effect before commitment.

## Conditional physical supply
Projectile consumption is action-based:

- Kunai Throw → 1 Kunai
- Kunai Feint → 1 Kunai
- Shuriken Toss → 1 Shuriken
- Shuriken Fan → 3 Shuriken (prototype)
- Senbon Throw → 1 Senbon
- Senbon Pin → 1 Senbon
- Sword / staff attacks → no weapon consumption
- Retained/melee kunai actions → no consumption when added

Supply is spent when the action is committed, including misses. Running out disables only actions with that projectile requirement.

Prototype encounter capacities are **Kunai 6 / Shuriken 8 / Senbon 10**. These are deliberately test values, not final balance.

## Current item effects
- **First Aid Kit**: restore up to 38 HP to one conscious ally.
- **Chakra Ration**: restore up to 28 Chakra to one conscious ally.
- **Stabilizing Salve**: clear the current Off-Balance / Disrupted condition.
- **Smoke Bomb**: give one ally temporary defensive cover using the current guard/veil prototype effect.
- **Explosive Tag**: one-enemy fixed-damage consumable with prototype 92% hit chance; consumed even on miss.

## Persistence boundary
M3 combat is still a non-persistent sandbox. Projectile and item depletion persists **inside the current encounter**, and Replay rebuilds the encounter from the starting field loadout. Post-mission reconciliation with the saved run remains deferred until mission/combat result writeback is introduced.

## Deferred cumulative testing
See `docs/M3_2E_PLAYTEST_APPENDIX.md`. Do not stop development for a standalone M3.2E test unless a blocker appears.

## Likely next pass
**M3.2F — Tactics & Defensive Utility**: deepen the third top-level command with Protect, Analyze, Chakra Charge/Focus decisions, formation/assist concepts, and eventual retreat rules while preserving learned defensive techniques in their natural Fight categories.
