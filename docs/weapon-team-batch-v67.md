# Weapon and teamwork batch v67

Prepared Draw, Double Needle and Rallying Signal are implemented together. Keep PR #38 draft and unmerged and continue in batches of 3–5 compatible moves.

## Rules and learning

| Move | Chakra / cooldown | Playable role | Gradual acquisition |
| --- | --- | --- | --- |
| Prepared Draw | 0 / 3 | Spend an action to prepare +10 accuracy points before the cap on the next damaging sword command within two own turns. Requires an equipped sword; no instant strike or damage boost. | Four Hilt Check milestones; Genin require 55 Blade familiarity. |
| Double Needle | 0 / 2 | Spend two carried senbon on one light attack sequence: half of its stat-scaled attack value, one hit roll and one resisted 60% base Slow roll. Slow lasts two target turns. | Four Senbon Pin milestones; Genin require 55 Senbon familiarity. |
| Rallying Signal | 0 / 3 | Spend the acting ninja's turn to clear another conscious ally's ordinary non-illusion Off-Balance. No HP restoration, Footing protection or extra action. Self, enemy, KO, absent-condition, illusion and injury-source targets are invalid. | Four Guard milestones, through the existing ordinary study system. |

Every fourth recorded source use grants 25 learning; four milestones unlock a move. This takes sixteen uses from a fresh counter. Existing counter cadence, earned progress and known moves survive; hydration grants no past milestones. Both Jōnin and Genin use existing study APIs. Equipment must still be carried after learning. The training hub stays unchanged.

## Distinct roles and commitment

**Double Needle** is the shipped name of catalogue proposal **Pinning Pair**, not an additional fourth technique. The original proposal's 40% Slow chance would be weaker than the implemented Senbon Pin's 48% while costing twice the ammunition. v67 deliberately revises it to 60% base Slow at lower damage and a two-turn cooldown. Senbon Pin retains its ordinary single-needle damage/cost and existing chance. Resistance still applies; balance remains provisional.

Two senbon are spent once, including misses, Clone diversion and Substitution. Insufficient ammunition or missing equipment rejects the command before spending. One simultaneous release draws two nearby projectile paths; there is only one damage result and one status roll, with existing Guard, accuracy, resistance and Mobility Recovery counterplay. No second Slow application or duplicated resource charge.

Prepared Draw shares one Accuracy Up condition with Steady Aim/Crosswind Nudge. Sword and projectile preparations replace one another rather than combine. A broader existing accuracy buff is preserved. Only a damaging sword command receives and consumes the sword benefit; misses and clone diversion consume it. Projectile/ninjutsu commands do not gain it or consume it as an attack, though normal own-turn expiry continues. The preparation itself consumes an ordinary action and starts its cooldown.

Rallying Signal uses the existing Fight/Taijutsu command group for ordinary physical coordination. It has no medical qualification requirement and cannot remove injury-source imbalance. Its warning/recovery feedback does not display a healing number, Guard shield or an extra-action promise. Heel Pivot keeps its distinct self-only retained-action recovery and Footing benefit; the medical cure keeps its broader eligible coverage. Rally does not reset either character's conditions, clock or other cooldowns.

No new inventory items, generated character art, stat growth, save migration, retirement change or additional training menu.

## Validation

Source: `56faa6dffcddbb1e742d6903ecb0ae2eaf623f1d`.
Workflow: [36070848298](https://github.com/slickgame/dawn-village/actions/runs/36070848298).

All 231 canonical tests pass locally, including eight new tests covering preparation/equipment, scope and miss/diversion consumption, non-stacking/expiry, comparative damage/status role, exact double-ammunition payment, single status-roll count, shortage rejection, Rally turn cost and invalid target rules, and gradual learning/familiarity for both ranks. All eight paired five-mission supply comparisons pass. The exact added study-description suffixes are normalized; other state/resources/results remain strictly compared.

Current-source CI passes all 231 canonical tests, original-art integrity, production build, mission/supply comparisons and the new weapon/teamwork browser stage. Artifact `10837873645` matches the source above. All nine final WebP captures were inspected: 1440, 768 and 390 pixels for each move, with visible counter guidance and confirmation controls and no horizontal overflow. All three commands were confirmed and survived checkpoint reload; zero chakra cost, two-senbon payment, sword preparation and ally recovery were verified. The broader v67 workflow is still in progress; full workflow success is not yet claimed. Browser fixtures seed knowledge to isolate previews, actual commands and checkpoint restoration. They do not establish natural acquisition frequency or final numerical balance.

The captures review command layout using reduced motion; they do not constitute a live animation film review. Automated checks: [checks.json](visual-review-v67/checks.json).

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Prepared Draw | [1440](visual-review-v67/prepared-draw-1440.webp) | [768](visual-review-v67/prepared-draw-768.webp) | [390](visual-review-v67/prepared-draw-390.webp) |
| Double Needle | [1440](visual-review-v67/double-needle-1440.webp) | [768](visual-review-v67/double-needle-768.webp) | [390](visual-review-v67/double-needle-390.webp) |
| Rallying Signal | [1440](visual-review-v67/rallying-signal-1440.webp) | [768](visual-review-v67/rallying-signal-768.webp) | [390](visual-review-v67/rallying-signal-390.webp) |

The full previous v66 workflow [36064376301](https://github.com/slickgame/dawn-village/actions/runs/36064376301) passed, including every broader regression.

## Next batch

Check final v67 workflow status, then implement Anchored Step, Low Berm and Heavy Sleeves together. Reuse existing condition families and study paths, keep elemental/medical/illusion distinctions and counterplay explicit, and review costs, expiry, stacking and phone previews as one batch. Forearm Frame remains deferred.
