# Nao: Herbal Irritant learning and supplies — v54

Adds the accepted C-rank Fieldcraft/Weapon Arts encounter technique. This is separate from proposed D-rank catalogue moves. PR #38 stays draft and unmerged.

## Play it

After filing a C-rank-or-higher herb encounter, open Mission Board → Quests & Rewards → Rewards. Cooperative Nao outcomes supply preparation notes. Combat outcomes require actually observing her powder; simply choosing to fight, winning, or seeing its telegraph does not qualify. Old combat reports without recorded observation do not retroactively award it. Retired encounters remain retired.

Conscious participants can study with 45 Control and 50 Medical Arts aptitude; a Medical Jōnin also qualifies. Each learner can take one lesson per calendar day: +25 learning, 10 ryō, 8 fatigue. Normal play advances days. Four lessons unlock use, without mastery or practice XP. Lessons are unavailable during assignments. Already-known techniques remain intact.

Once a qualified squad member knows it, the same panel can prepare one Herbal Pouch for 15 ryō. This adds village stock, which must be packed before departure. Each pouch occupies one existing packing slot. Quest silverleaf, mission rewards and chest pools are unchanged. These costs and probabilities remain provisional.

## Combat

Herbal Irritant costs zero chakra and one carried pouch, with a two-turn cooldown. It targets one enemy, deals no direct damage, and a landed exposure has a 70% base chance to apply physical Accuracy Down (15 points, two target turns). Guard blocks powder and is spent; misses and clone diversions still spend the pouch. Clear Sight cures the physical condition. No affinity requirement. Nao’s existing scripted enemy powder retains its prior single-attack impairment; this pass does not rebalance that encounter.

## Validation

163 local regression tests pass, including seven new learning, payment, save/reload, packing and combat checks. Source `ff1c25a95541286b2533176b8bb19238b16b38a4` passed CI tests, loot calibration, original-art verification, production build and the new actual-game 1440/768/390 screen checks in [run 35844815178](https://github.com/slickgame/dawn-village/actions/runs/35844815178). The full workflow has now completed successfully, including all broader visual stages. Artifact `10742094846` supplies the retained v54 evidence. The local source-only build lacks LFS art; the hydrated CI build is the verified build. Prior v53 full workflow 35806628256 completed successfully.

No old battle migration is needed: existing action definitions and paid resources are preserved; the new technique becomes available through subsequent learning. Existing inventory, persistent outcomes and growth caps remain in place.

## Next

Completed in [v55](phone-combat-and-five-missions-v55.md): phone battlefield spacing, simultaneous multi-target feedback and a five-mission continuous-save production-API playthrough. [Current Drive handoff](https://drive.google.com/file/d/1e6OXLmJTPwj00gROopIYdWxg6usm3IGQ/view). Next: a less loot-focused route and longer supply-consuming encounter before changing provisional rates or costs. Continue small beginner curriculum additions after those checks; keep the existing training hub.

Planning: https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view
Approved picker: https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view

## Actual-game comparison

Reviewed the [desktop](visual-review-v54/herb-screen-1440.webp), [tablet](visual-review-v54/herb-screen-768.webp), [phone](visual-review-v54/herb-screen-390.webp) and [learned/supplied phone](visual-review-v54/herb-learned-390.webp) captures against the approved picker reference. The existing original-art scene, navy panels, gold borders and headings remain coherent with that direction. Text and actions fit without horizontal overflow, and the phone preparation action is reachable by vertical scrolling. The card is text-heavy compared with the concept picker; compacting the explanation is a future polish item, not a claim of visual parity. These captures review Field Service; the phone battlefield continuation is documented in v55.

[Automated screen checks](visual-review-v54/checks.json) include paid learning, fatigue, pouch stock, untouched quest leaves and persistence through reload.

Drive handoff: https://drive.google.com/file/d/1WBcBXczwkAryYvM9Gd-46UWYgO_ERw4F/view
