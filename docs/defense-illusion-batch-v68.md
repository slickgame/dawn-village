# Defense and illusion batch v68

Anchored Step, Low Berm and Heavy Sleeves are implemented together. Keep PR #38 draft and unmerged. Continue in batches of 3–5 compatible moves with combined learning, regression and visual review.

## Rules and learning

| Move | Base chakra / cooldown | Role | Gradual acquisition |
| --- | --- | --- | --- |
| Anchored Step | 4 / 2 | Spend an ordinary action to clear self physical-source Off-Balance and prepare one physical Slow block, through the end of the next own turn. Can prepare while balanced. | Four Chakra Focus milestones after Chakra Padding and Genjutsu Release. |
| Low Berm | 5 / 3 | One conscious ally gets 15% reduction against one damaging, tagged ranged, non-area projectile hit. Cover then ends, or expires after two recipient turns. | Four Gravel Rise milestones; Earth affinity for both ranks. |
| Heavy Sleeves | 5 / 2 | Zero damage; a 40% base resisted illusion chance reduces the next damaging combat technique by 15%, physical or chakra, within two target turns. | Four Distracting Image milestones after Minor Veil. |

Four recorded source uses grant 25 learning toward the first eligible unlearned lesson. Sixteen uses earn one lesson from a fresh counter, after earlier lessons; learning remains separate from mastery. Existing progress, known techniques and cadence survive. No hydration grants, new menu or free unlock. The existing Chakra Focus study path supplies Anchored Step's control practice; no new climbing-event subsystem.

## Interactions and boundaries

Anchored Step spends the acting ninja's turn and chakra. It does not grant Heel Pivot's retained action or Off-Balance protection. The ward is consumed by one successful physical Slow application; a failed application does not spend it. Damage still lands. Existing Slow is not cured, and chakra/illusion Slow, Chill and Freeze bypass the ward. Injury, chakra-source and illusion Off-Balance are not actively removed; normal condition expiry still occurs when the action ends. The visible ward uses the existing condition ledger and persists in checkpoints.

Low Berm shares Defense Up with Chakra Padding. A broad existing buff is preserved unchanged; cover never stacks with it. Contact, area damage and ongoing Burn/Poison bypass this narrow cover. Misses, clone diversion and successful Substitution preserve it. Ranged weapon and ninjutsu technique tags determine projectile eligibility; an Earth affinity alone provides no armor or elemental matchup shield. The first actual damaging eligible hit consumes cover after damage calculation. It can protect the caster or another conscious ally, with ordinary support targeting.

Heavy Sleeves uses existing Genjutsu delivery, Resolve/Perception resistance, exposure memory and Release. Each committed delivery increases its per-move exposure resistance, up to 30 percentage points. An authored target unable to see the visual illusion is invalid before payment. The 40% value is application chance, not damage reduction. The penalty affects the next damaging technique command, including its whole multi-target sequence; consumable item damage retains its separate existing resolver. Misses and clone diversion spend the penalty, while support and zero-damage techniques do not. A broader existing Damage Output Decrease is preserved rather than narrowed, stacked or converted from its original source. Strength Recovery cannot cure an illusion; Genjutsu Release can.

Original artwork, inventory, stat caps, retirement, saved outcomes and the simple training hub are preserved. Numbers are provisional; controlled fixtures do not establish final balance or natural encounter frequency.

## Validation

Source: `bc279d07275270bd152e150d2851c859d4e7d858`.
Workflow: [36074209967](https://github.com/slickgame/dawn-village/actions/runs/36074209967).

All 238 canonical tests pass locally, including seven new grouped tests for the three moves, expiry/consumption, narrow versus broad effects, counters, invalid sight, payment and gradual learning for both ranks. All eight paired five-mission supply comparisons pass; only exact added study-description suffixes are normalized, with state/resources/results still strictly compared.

Current-source CI passes all 238 canonical tests, original-art integrity, production build, pressure/mission/supply comparisons and the new defense/illusion browser stage. Artifact `10839417069` matches the source above. All nine final WebP captures were inspected at 1440, 768 and 390 pixels. Each move passes actual confirmation, correct chakra payment, unchanged inventory and checkpoint reload, with no browser errors or horizontal overflow. Heavy Sleeves' initial phone guidance crowded View Details; the shorter final text passes explicit bounds checks for both the counter guidance and the complete button at every width. The broader v68 workflow is still in progress; full workflow success is not yet claimed.

Browser fixtures seed knowledge to isolate previews, commands and persistence. Captures use reduced motion; this is not a live animation film review. [Automated checks](visual-review-v68/checks.json).

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Anchored Step | [1440](visual-review-v68/anchored-step-1440.webp) | [768](visual-review-v68/anchored-step-768.webp) | [390](visual-review-v68/anchored-step-390.webp) |
| Low Berm | [1440](visual-review-v68/low-berm-1440.webp) | [768](visual-review-v68/low-berm-768.webp) | [390](visual-review-v68/low-berm-390.webp) |
| Heavy Sleeves | [1440](visual-review-v68/heavy-sleeves-1440.webp) | [768](visual-review-v68/heavy-sleeves-768.webp) | [390](visual-review-v68/heavy-sleeves-390.webp) |
 The complete previous v67 workflow [36070848298](https://github.com/slickgame/dawn-village/actions/runs/36070848298) passed, including all broader regressions.

## Next batch

Check final v68 workflow status, then implement Low Feint and Covering Retreat alongside a review/refinement of the existing Guard Break command. Reuse existing physical conditions, Protect/Guard targeting and study paths; avoid another duplicate Guard Break button. Keep Forearm Frame deferred.
