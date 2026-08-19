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

## Deferred cumulative testing
See `docs/M3_2D_PLAYTEST_APPENDIX.md`. Do not interrupt development for a standalone M3.2D test unless a blocker appears.

## Next proposed pass
Build the first **advanced Weapon Arts** and connect them to learned-technique/discovery rules without granting them automatically from equipment. Equipment should provide access; the ninja must still learn advanced technique knowledge separately.
