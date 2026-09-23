# Nao: Herbal Irritant learning and supplies — v54

Adds the accepted C-rank Fieldcraft/Weapon Arts encounter technique. This is separate from proposed D-rank catalogue moves. PR #38 stays draft and unmerged.

## Play it

After filing a C-rank-or-higher herb encounter, open Mission Board → Quests & Rewards → Rewards. Cooperative Nao outcomes supply preparation notes. Combat outcomes require actually observing her powder; simply choosing to fight, winning, or seeing its telegraph does not qualify. Old combat reports without recorded observation do not retroactively award it. Retired encounters remain retired.

Conscious participants can study with 45 Control and 50 Medical Arts aptitude; a Medical Jōnin also qualifies. Each learner can take one lesson per calendar day: +25 learning, 10 ryō, 8 fatigue. Normal play advances days. Four lessons unlock use, without mastery or practice XP. Lessons are unavailable during assignments. Already-known techniques remain intact.

Once a qualified squad member knows it, the same panel can prepare one Herbal Pouch for 15 ryō. This adds village stock, which must be packed before departure. Each pouch occupies one existing packing slot. Quest silverleaf, mission rewards and chest pools are unchanged. These costs and probabilities remain provisional.

## Combat

Herbal Irritant costs zero chakra and one carried pouch, with a two-turn cooldown. It targets one enemy, deals no direct damage, and a landed exposure has a 70% base chance to apply physical Accuracy Down (15 points, two target turns). Guard blocks powder and is spent; misses and clone diversions still spend the pouch. Clear Sight cures the physical condition. No affinity requirement. Nao’s existing scripted enemy powder retains its prior single-attack impairment; this pass does not rebalance that encounter.

## Validation

163 local regression tests pass, including seven new learning, payment, save/reload, packing and combat checks. The current-source CI will verify production build, original artwork and the new actual-game 1440/768/390 screen checks. Prior v53 full workflow 35806628256 completed successfully.

No old battle migration is needed: existing action definitions and paid resources are preserved; the new technique becomes available through subsequent learning. Existing inventory, persistent outcomes and growth caps remain in place.

## Next

Review phone battlefield spacing and multi-target attack animations. Then play five consecutive missions to assess supplies, key shortages and the provisional learning/preparation costs. Continue small beginner curriculum additions after those checks, rather than adding another training menu.

Planning: https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view
Approved picker: https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view
