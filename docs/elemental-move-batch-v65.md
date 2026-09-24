# Elemental move batch v65

Kindling Touch, Ankle Wash and Crosswind Nudge are implemented together. Continue in batches of 3–5 compatible moves, with shared learning, regression and visual review. Keep PR #38 draft and unmerged.

## Playable rules

| Move | Chakra / cooldown | Role and counter | Gradual acquisition |
| --- | --- | --- | --- |
| Kindling Touch | 4 / 2 | Contact Fire setup hit, 25% of its stat-scaled attack value; 55% base resisted Burn chance. Wet blocks Burn on this hit, reduces Fire damage by 20% and dries the target. Water or Burn Treatment counters an existing Burn. | Four Cinder Flick milestones, 25 learning each, matching Fire affinity. |
| Ankle Wash | 5 / 2 | Grounded Water setup hit, 25% attack value, Wet and 30% base resisted non-illusion Slow. Wet extinguishes Burn and raises the next Lightning hit by 20%. Slow lasts two target turns and uses existing Mobility Recovery counterplay. | Four Water Jet milestones after the existing Water Splash lesson, matching Water affinity. |
| Crosswind Nudge | 4 / 2 | Conscious ally gains +10 percentage points before the accuracy cap on its next weapon-projectile command within two recipient turns. No damage, healing or ammunition. Shares Steady Aim's single Accuracy Up condition. | Four Focused Gust milestones after Fan the Embers, matching Wind affinity. |

Every fourth recorded source use grants a 25-point milestone. From a fresh usage count, a learner who already knows the prior lesson needs sixteen source uses; a learner starting the Water/Wind sequence must first finish its existing lesson. Existing usage-counter cadence is preserved, but hydration never awards past milestones retroactively. Jōnin and Genin use the existing persistent study APIs. Hydration grants nothing for free. Base costs above remain subject to existing proficiency/affinity rules.

## Commitment, interactions and presentation

Normal signs, casting time, interruption, chakra reservation and cooldown rules apply. Invalid targets are rejected before payment. If a target becomes invalid after a paid cast starts, completion cancels its effects without a second charge or refund. Misses, Clone diversion and Substitution spend the committed cost but apply no elemental hit effects. No new inventory resource is consumed.

Ground/contact eligibility uses explicit authored combatant flags: `grounded:false` or `airborne:true` blocks Grounded moves; `contactReachable:false` blocks tagged melee contact. Unspecified actors retain ordinary reach. This also honors Gravel Rise's existing Grounded tag. There is no new positioning grid or newly authored flying encounter.

Crosswind does not stack with Steady Aim or narrow/extend a broader Accuracy Up buff. Projectile misses and clone diversion consume the buff and ordinary ammunition; ninjutsu does not consume it, and an empty-pouch rejection consumes neither. The existing multi-projectile command resolves as one attack commitment. Wind feedback travels to the recipient and displays next-projectile accuracy, with no damage burst or misleading healing/Guard label. Kindling uses contact delivery and Ankle Wash ground delivery.

The batch also fixes Genin Pursuing Step: commanded timeline actions temporarily use the Jōnin wrapper, so refinement lookup now prefers the original student's development ledger. The learned bonus survives that wrapper and does not unlock early.

No extra training screen, generated art, save reset, stat-cap change, free supplies or retired-outcome migration.

## Verification

Source: `962db9802cc30c3b208b6cbd36c7c76aef65f989`.
Workflow: [36039462852](https://github.com/slickgame/dawn-village/actions/runs/36039462852).

- All 215 canonical tests pass locally, including eleven new focused cases covering elemental counters, target rejection, casting cancellation, ally selection, buff consumption/expiry, gradual learning for both ranks and the Genin wrapper regression.
- Eight paired five-mission supply comparisons pass. Only exact added study-description text is normalized; resource, outcome and known-technique comparisons remain strict.
- Existing 24 Heel Pivot pressure comparisons pass with the established 47 aggregate HP benefit unchanged.
- The same 215 tests, pressure/mission/supply checks, original-art integrity and production build pass in CI on the source above. Combined browser checks pass for all three moves at 1440/768/390 widths, including valid previews, no horizontal overflow, command confirmation, chakra payment, unchanged inventory and checkpoint restoration; no browser errors.
- All nine captures from artifact `10826512004` were inspected. Ankle Wash's long condition label initially pushed its Lightning warning below the phone inspector; the final shorter label and explicit bounding-box check keep the warning visible before confirmation. Original portraits, battle art and navy/gold/cream controls remain intact.
- The complete v65 workflow subsequently passed, including all broader regressions (verified during v66).

Previous v64 workflow [36033432336](https://github.com/slickgame/dawn-village/actions/runs/36033432336) completed successfully, including every broader regression.

Fixture coverage verifies command behavior and presentation, not live mission frequency or final balance. Browser review seeds knowledge to isolate commands; learning itself is tested through production study APIs.


| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Kindling Touch | [1440](visual-review-v65/kindling-touch-1440.webp) | [768](visual-review-v65/kindling-touch-768.webp) | [390](visual-review-v65/kindling-touch-390.webp) |
| Ankle Wash | [1440](visual-review-v65/ankle-wash-1440.webp) | [768](visual-review-v65/ankle-wash-768.webp) | [390](visual-review-v65/ankle-wash-390.webp) |
| Crosswind Nudge | [1440](visual-review-v65/crosswind-nudge-1440.webp) | [768](visual-review-v65/crosswind-nudge-768.webp) | [390](visual-review-v65/crosswind-nudge-390.webp) |

[Browser checks](visual-review-v65/checks.json). Viewport captures are scrolled toward the command area; the inspector retains its existing scroll for further details. Reduced-motion browser fixtures verify controls and persistence; animation semantics are covered by the focused resolver/beat test, not a recorded animation film.

## Next batch

After checking this workflow's final result, implement Soot Wisp, Spark Flinch and Firm Grip together: two distinct accuracy-disruption roles and physical-only ally support, using existing conditions and gradual lessons. Check overlap with Cinder Veil and Reinforcement, preserve their stronger roles, and review payment, counters, learning and phone previews as one batch. Do not return to one audit-only turn per move.

## Concurrent record preservation

A concurrent approved-Azami record commit (`cf2d5c3dbf55763f770e26740807777d54a666e2`) contained only its two edited record files and inadvertently removed the rest of the repository. This evidence save restores the complete verified v65 tree and overlays those two records unchanged; it does not revert their approvals. No force push or history rewrite.
