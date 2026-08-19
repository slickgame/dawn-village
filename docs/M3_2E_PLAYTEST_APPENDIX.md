# M3.2E Playtest Appendix

Status: **Deferred. Fold these checks into the larger cumulative M3 playtest session.**

## Conditional projectile consumption
- [ ] A committed **Kunai Throw** spends exactly 1 carried Kunai.
- [ ] Kunai supply is spent even when the throw misses.
- [ ] **Kunai Feint** spends 1 Kunai because the technique releases the projectile.
- [ ] **Shuriken Toss** spends 1 Shuriken.
- [ ] **Shuriken Fan** spends multiple Shuriken (prototype cost: 3) and clearly communicates the cost before confirmation.
- [ ] **Senbon Throw** and **Senbon Pin** each spend 1 Senbon.
- [ ] Sword and staff attacks do not consume their equipped weapon.
- [ ] A future retained/melee kunai action can use the kunai without decrementing supply; consumption remains action-based rather than equipment-based.
- [ ] Running out of a projectile disables only actions that require that projectile supply.
- [ ] An exhausted Scout stops choosing unavailable kunai attacks and falls back to legal actions.
- [ ] Active-unit display makes remaining projectile supply readable without overwhelming the HUD.
- [ ] Action Preview shows projectile cost before the second confirmation tap.

## Items drawer
- [ ] **Items** is now a real top-level combat command rather than a placeholder.
- [ ] First Aid Kit, Chakra Ration, Stabilizing Salve, Smoke Bomb, and Explosive Tag appear with carried quantities.
- [ ] Items at quantity 0 are visibly unavailable.
- [ ] Selecting an ally-targeted item makes only conscious allies targetable.
- [ ] Selecting Explosive Tag makes only living enemies targetable.
- [ ] Item targeting follows the same locked interaction as attacks: first tap previews, second tap commits.
- [ ] Switching targets after the first tap updates Item Preview without consuming anything.
- [ ] Item Preview clearly communicates target, effect, amount, carried count, and hit chance when relevant.

## Item effects
- [ ] First Aid Kit restores no more than the target's missing HP.
- [ ] Chakra Ration restores no more than the target's missing Chakra.
- [ ] Stabilizing Salve clears an active Off-Balance / Disrupted effect.
- [ ] Smoke Bomb provides the intended temporary defensive cover.
- [ ] Explosive Tag deals the intended fixed prototype damage on hit.
- [ ] Explosive Tag is consumed even when it misses.
- [ ] Using any item advances the acting ninja's turn exactly once.
- [ ] Enemy turns continue normally after item use.

## Inventory scope / balance
- [ ] Prototype projectile capacities (Kunai 6 / Shuriken 8 / Senbon 10) feel like useful test values; do not treat them as final balance.
- [ ] Prototype shared consumable quantities create meaningful decisions without making the sandbox tedious.
- [ ] Ordinary thrown weapons feel meaningfully finite while reusable melee weapons remain convenient.
- [ ] Inventory pressure feels tactical rather than like excessive bookkeeping.

## Persistence intentionally deferred
- [ ] During the M3.2E sandbox, depletion persists for the current encounter and Replay resets the encounter inventory.
- [ ] Do **not** judge post-mission inventory persistence yet; combat results still do not write back to the saved run.
- [ ] When mission writeback arrives, surviving projectile/item quantities should be reconciled with the persistent mission loadout rather than silently reset.
