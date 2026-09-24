# Friendly Bout continuation

Historical note: the later [field breakthrough review](field-breakthrough-review.md) adds an initial two-technique Taijutsu pool. The broader curriculum remains deferred.

This extends draft PR #38 without merging. Source: [current mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 5, 8, 9 and 36.

Technical sparring remains safe. Harder sparring and qualified Jōnin coaching use the existing approved courtyard, blank participant slots, searchable roster and saved outcome. Coaching uses the two slots as Coach and Learner. There is no separate training hub or timer.

## Provisional calibration

| Choice | Progress | Fatigue | Risk / qualification |
| --- | --- | --- | --- |
| Technical | Up to +2 Taijutsu per student | +4 each | No HP/chakra cost |
| Harder | +1–4 Taijutsu per student, capped at 100 | +6–8 each | 20% per student of a glancing hit costing ceil(3% max HP), no lasting injury; must have enough HP to remain conscious |
| Coached | Up to +3 Taijutsu for learner | +2 coach, +3 learner | Available deployed Jōnin with Taijutsu primary/secondary specialization or at least 70 proficiency, exceeding learner proficiency; no HP/chakra cost |

These numbers and the specialization equivalence of 70 are implementation calibration, not final approved balance. Preview shows each selected participant's capped range, maximum cost and actual possible HP loss. Resources and availability are rechecked on confirmation. Costs, progress and relationship changes are saved together. Event/actor identity determines harder outcomes, so reloading or swapping slots does not reroll a student's result. Existing route guards prevent repeated resolution. Gains persist on withdrawal.

Rapport is conditional on patient cooperation or existing trust in a coach. Rivalry requires a competitive personality, closely matched proficiency and a clean harder bout; it increases respect without adding friction. Existing high friction/low trust blocks these gains. The outcome displays only real changed relationship values and their cause. No instant reconciliation or automatic friendship is awarded.

Breakthrough rewards remain deferred. The planned 5% opportunity is not enabled without a defined eligible technique pool and prerequisites. Example technique names in planning are not implemented as finalized moves.

## Validation and comparison

38 focused gameplay checks pass locally, including bounds, HP costs, qualification, unavailable participants, deterministic reload, swap invariance, one-time resolution, withdrawal and conditional relationship changes. The full-game workflow now exercises technical, harder and coached practice separately with original LFS portraits, normal localStorage saves, route/hub return and desktop/tablet/phone HUD checks. The full-game checks passed for all three choices in [review run 35561743197](https://github.com/slickgame/dawn-village/actions/runs/35561743197), code commit `328d6c4f31bf0d24aecf313b5e19d7c42391998e`. All workflow steps passed, including the shared hand-sign, elemental and instruction comparisons. The original-portrait desktop previews/outcomes and mobile layouts were visually inspected. Navy/gold framing, cream text, green development and amber costs remain consistent with the reference. The two-card adaptation makes each participant’s different costs explicit. Longer outcomes and mobile previews scroll within the game frame; confirmation controls and the squad HUD remain visible. The reference courtyard is unchanged.

Reference: [approved participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view), [approved outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view). The courtyard remains a reused approved environment rather than a newly approved dedicated sparring concept.

## Next

Define the eligible D-rank breakthrough pool and prerequisites against existing combat techniques, then continue concept comparisons for that flow. Loot/chest/key proposals follow; matching, consumption, contents and carrying rules still need concrete design.

## Captures

Actual app screenshots with original portraits. Names and values are generated test data.

![hard sparring-preview](visual-review-v37/hard-sparring-preview.webp)

![hard sparring-outcome](visual-review-v37/hard-sparring-outcome.webp)

![hard mobile-preview](visual-review-v37/hard-mobile-preview.webp)

![coached sparring-preview](visual-review-v37/coached-sparring-preview.webp)

![coached sparring-outcome](visual-review-v37/coached-sparring-outcome.webp)

![coached mobile-preview](visual-review-v37/coached-mobile-preview.webp)

