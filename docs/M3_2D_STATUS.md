# M3.2D Status

## Completed in current branch
- Persistent Weapon + Tool loadout slots.
- Limited Dawn armory prototype stock.
- Basic Weapon Arts injected by equipped gear.
- Per-weapon familiarity now affects the matching Weapon Art rather than borrowing the ninja's strongest unrelated tool score.
- Combat UI identifies the weapon skill used and shows equipped gear by item name.
- Standard kunai/shuriken/senbon use a reusable field-pouch abstraction for ordinary attacks.
- Large persistent weapons remain flagged for eventual matching character art.
- Jutsu proficiency design is locked separately and deferred until persistent combat-use writeback.
- First learned advanced Weapon Arts are now in the technique library:
  - Kunai Throw → **Kunai Feint**
  - Shuriken Toss → **Shuriken Fan**
  - Senbon Throw → **Senbon Pin**
  - Basic Slash → **Crosscut**
  - Staff Strike → **Staff Sweep**
- Advanced Weapon Arts are **not** granted by equipment. They must be learned through technique progress just like other learned techniques.
- The player Jonin can teach an advanced Weapon Art only if the Jonin personally knows it.
- Related basic-weapon use can eventually create self-discovery progress toward the matching advanced technique after use/familiarity conditions are met.
- Weapon Arts instruction now considers both Ninja Tools aptitude and the student's familiarity with the specific weapon family.

## Four-layer weapon model
The current design now cleanly separates:

1. **Equipment** — do you physically have the required weapon/tool?
2. **Weapon familiarity** — how comfortable are you with that weapon family?
3. **Learned technique** — do you actually know the advanced Weapon Art?
4. **Technique proficiency** — how mastered is that specific learned technique? *(design locked; implemented later)*

This prevents equipping a sword from magically granting Kenjutsu expertise while still allowing naturally talented weapon users to emerge through generated familiarity.

## Deferred cumulative testing
See `docs/M3_2D_PLAYTEST_APPENDIX.md`. Do not interrupt development for a standalone M3.2D test unless a blocker appears.

## Next proposed pass
Move beyond weapon infrastructure into **M3.2E — Items & Field Consumables**: establish the Items combat drawer, finite special consumables, healing/status items, explosive tags and other one-use tactical tools while keeping ordinary kunai/shuriken/senbon under the reusable field-pouch abstraction.
