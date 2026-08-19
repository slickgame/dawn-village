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
- [ ] Kunai Throw / Kunai Feint use **Kunai** familiarity.
- [ ] Shuriken Toss / Shuriken Fan use **Shuriken** familiarity.
- [ ] Senbon Throw / Senbon Pin use **Senbon** familiarity.
- [ ] Basic Slash / Crosscut use **Blade** familiarity.
- [ ] Staff Strike / Staff Sweep use **Staff** familiarity.
- [ ] The player Jonin has professional baseline familiarity by weapon type, with Ninja Tools specialization improving tool handling and Taijutsu background helping Blade/Staff handling.
- [ ] Weapon familiarity affects both projected damage and hit chance enough to matter without making an unfamiliar equipped weapon unusable.
- [ ] Exact hidden Genin familiarity numbers are not exposed directly by the ordinary player-facing combat UI.
- [ ] Move Details clearly states which weapon skill a Weapon Art uses.
- [ ] The active-unit panel and Action Preview show useful equipped-item names rather than only abstract capability tags.

## Advanced Weapon Arts
- [ ] Equipping a weapon grants only its basic Weapon Art; it does **not** automatically grant Kunai Feint, Shuriken Fan, Senbon Pin, Crosscut, or Staff Sweep.
- [ ] A learned advanced Weapon Art appears under Weapon Arts only after the ninja actually knows it.
- [ ] A learned advanced Weapon Art remains known when its required equipment is removed, but becomes unavailable until compatible gear is restored.
- [ ] Kunai Feint's Off-Balance chance feels useful without replacing stronger damage options.
- [ ] Shuriken Fan feels like a higher-commitment spread technique rather than a renamed basic toss.
- [ ] Senbon Pin feels precision/control-oriented rather than raw-damage focused.
- [ ] Crosscut feels meaningfully stronger than Basic Slash while its Chakra cost/accuracy tradeoff remains sensible.
- [ ] Staff Sweep provides a strong posture-control identity through Off-Balance.
- [ ] Weapon-specific familiarity influences how quickly a Genin learns an advanced Weapon Art through instruction.
- [ ] Basic weapon-use discovery rules do not trigger before their use-count and familiarity thresholds.
- [ ] When a weapon breakthrough occurs, it grants technique progress rather than instant mastery.
- [ ] The player Jonin can teach an advanced Weapon Art only after personally learning that technique.

## Conditional projectile consumption
The rule is locked now; actual carried-count decrement belongs to M3.2E when field inventory is active.

- [ ] A retained kunai used for a future stab/parry/melee action does **not** reduce carried kunai supply.
- [ ] Kunai Throw consumes one carried kunai when the action is committed, including on a miss.
- [ ] Throwing shuriken reduces carried shuriken supply.
- [ ] Throwing senbon reduces carried senbon supply.
- [ ] Multi-projectile techniques such as Shuriken Fan can consume more than one projectile when their final ammo cost is balanced.
- [ ] Basic Slash, Crosscut, Staff Strike, and Staff Sweep do not consume the equipped sword/staff.
- [ ] Running out of a projectile prevents new throw actions while still permitting non-consuming actions with retained/reusable equipment where applicable.
- [ ] The UI clearly shows the carried count before committing a consuming action.
- [ ] Action Preview identifies projectile cost when an action consumes physical supply.
- [ ] Recovered/retrieved projectiles, resupply, and between-mission replenishment are treated as later balance/logistics rules rather than assumed infinite ammo.

## Inventory/UX direction
- [ ] Weapon + Tool slots feel sufficient for the current prototype without excessive inventory management.
- [ ] The armory stock counts are understandable.
- [ ] Conditional consumption feels intuitive: **how the tool is used** determines whether it is spent.
- [ ] Common projectile counts matter tactically without turning every melee weapon action into inventory bookkeeping.
- [ ] It remains obvious that special consumables (tags, poison tools, medicines, etc.) will belong under Items later.

## Art consistency
- [ ] Equipping a large persistent weapon clearly flags that final character art should eventually reflect it.
- [ ] Data/UI testing without alternate weapon art is acceptable temporarily and does not make the long-term visual requirement easy to forget.

## Deferred jutsu proficiency reminder
`docs/JUTSU_PROFICIENCY_DESIGN.md` is locked but intentionally not implemented in M3.2D. When persistent combat-use writeback is enabled, add proficiency checks to the cumulative test covering failure rate, Chakra-cost instability, execution speed/hand-sign exposure, and related-technique discovery.
