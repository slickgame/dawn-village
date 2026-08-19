# M3.2D Playtest Appendix

Status: **Deferred. Add these checks to the larger cumulative M3 playtest session.**

## Persistent equipment
- [ ] Opening the M3.2D Equipment manager hydrates old saves with sensible starter loadouts.
- [ ] Jonin + each Genin begin with a Standard Kunai Pouch in the Tool slot.
- [ ] Equipment changes persist after closing/reopening the manager and after reloading the page.
- [ ] Limited armory stock prevents the same unique Field Sword / Field Staff / Senbon Kit from being assigned to multiple characters.
- [ ] Unequipping an item returns it to available armory stock.

## Weapon Arts gating
- [ ] Kunai Throw appears only with compatible kunai access.
- [ ] Basic Slash appears only with an equipped Field Sword.
- [ ] Staff Strike appears only with an equipped Field Staff.
- [ ] Shuriken Toss appears only with an equipped Shuriken Pouch.
- [ ] Senbon Throw appears only with an equipped Senbon Kit.
- [ ] Removing gear disables/removes the associated basic action without deleting any learned advanced technique.
- [ ] Learned weapon techniques that lack required gear remain understandable as unavailable rather than being silently usable.

## Per-weapon familiarity / specialization
See `docs/M3_2D_WEAPON_SPECIALIZATION.md` for the locked rule.

- [ ] A Genin with high Kunai familiarity but poor Blade familiarity performs noticeably better with Kunai Throw than Basic Slash, even if both pieces of gear are available.
- [ ] A Genin's strongest unrelated tool familiarity no longer boosts every Weapon Art.
- [ ] Kunai Throw uses **Kunai** familiarity.
- [ ] Shuriken Toss uses **Shuriken** familiarity.
- [ ] Senbon Throw uses **Senbon** familiarity.
- [ ] Basic Slash uses **Blade** familiarity.
- [ ] Staff Strike uses **Staff** familiarity.
- [ ] The player Jonin has professional baseline familiarity by weapon type, with Ninja Tools specialization improving tool handling and Taijutsu background helping Blade/Staff handling.
- [ ] Weapon familiarity affects both projected damage and hit chance enough to matter without making an unfamiliar equipped weapon unusable.
- [ ] Exact hidden Genin familiarity numbers are not exposed directly by the ordinary player-facing combat UI.
- [ ] Move Details clearly states which weapon skill a Weapon Art uses.
- [ ] The active-unit panel and Action Preview show useful equipped-item names rather than only abstract capability tags.

## Inventory/UX direction
- [ ] Weapon + Tool slots feel sufficient for the current prototype without excessive inventory management.
- [ ] The armory stock counts are understandable.
- [ ] Treating ordinary kunai/shuriken/senbon as reusable field-pouch access feels better than consuming one item per normal attack.
- [ ] It remains obvious that special consumables (tags, poison tools, medicines, etc.) will belong under Items later.

## Art consistency
- [ ] Equipping a large persistent weapon clearly flags that final character art should eventually reflect it.
- [ ] Data/UI testing without alternate weapon art is acceptable temporarily and does not make the long-term visual requirement easy to forget.

## Deferred jutsu proficiency reminder
`docs/JUTSU_PROFICIENCY_DESIGN.md` is locked but intentionally not implemented in M3.2D. When persistent combat-use writeback is enabled, add proficiency checks to the cumulative test covering failure rate, Chakra-cost instability, execution speed/hand-sign exposure, and related-technique discovery.
