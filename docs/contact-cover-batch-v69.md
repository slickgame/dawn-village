# Contact and cover batch v69

Follow-up: v69 validation is recovered. Workflow-only commit `26a24c4259bb994f6d2a593cd91f88a3508e59b6` preserved gameplay and split the suite into three bounded jobs. [Recovery run 36122666965](https://github.com/slickgame/dawn-village/actions/runs/36122666965) passed every job, including shared field practice, supply screens, mission packing and carried loot. The original run below remains cancelled. The queued moves are implemented in [v70](accuracy-team-batch-v70.md).

Latest continuation: [Contact and cover batch v69](contact-cover-batch-v69.md). Low Feint and Covering Retreat are implemented; existing Guard Break is revised. Source `8763f8c4dec1c81f338a5798af9fe6e969c957d4` passes 248 tests, original-art checks, production build, mission/supply comparisons and nine inspected desktop/tablet/phone previews plus confirmation/reload. Artifact 10843462650 is saved. Workflow 36084743692 ended before all broader regressions completed; inspect its final status before continuing. The complete previous v68 workflow passed. Keep PR #38 draft and unmerged. Next: finish remaining broader validation, then batch Clearing Gust, Quiet Footfall and Call the Opening. Preserve saves, artwork, growth caps, known moves and retired outcomes; keep the training hub simple.

## Implemented rules

- **Low Feint:** zero chakra, cooldown 2, quarter-strength contact setup hit, resisted 40% base chance of one-turn physical Defense Down (+15% incoming direct technique damage). No Off-Balance or automatic interrupt. Guard Recovery cures it. Longer existing Defense Down is preserved; opening bonuses do not stack. Four Sweeping Kick milestones after Wrist Tap.
- **Covering Retreat:** zero chakra, cooldown 3, another conscious ally takes 15% less contact physical technique damage until the start of their next turn. Ranged, area, ninjutsu and ongoing damage bypass it. Shares Defense Up; broader buffs are preserved and narrow variants replace each other. No healing or Guard preparation. Four Guard milestones after Rallying Signal.
- **Guard Break:** existing command, now 60% attack value and cooldown 3. Bypasses ordinary Guard only, not Protect or chakra mitigation. Misses, Clone diversion and successful Substitution preserve Guard. Explicit contact reach and break log. Existing acquisition retained; no duplicate command.

Four recorded source uses grant 25 learning; four milestones unlock a lesson after earlier prerequisites. No free unlocks or new training menu.

Saved-battle migration updates only existing Guard Break action metadata, including already-upgraded v53 saves. Active cooldown counters, HP/chakra, inventory, pending casts, order and known actions remain unchanged. Migration is idempotent.

## Validation

[Workflow 36084743692](https://github.com/slickgame/dawn-village/actions/runs/36084743692) final conclusion: **cancelled**. The job was cancelled during Shared field practice comparisons; Supply screens and chest design review, Mission supply preparation, and Carried supplies and loot decisions were skipped. Do not claim a full pass. The earlier stages through Full game navigation passed, including this batch's browser stage. Investigate the workflow time budget before repeating the entire growing suite.

All 248 canonical tests pass locally and in CI, including ten new grouped tests. All eight paired five-mission supply comparisons pass. Only exact study-description suffixes are normalized; state/resources/outcomes remain strictly compared.

Artifact 10843462650 matches the source above. All nine final WebP captures were inspected. Counter guidance, View Details and Confirm controls fit; no horizontal overflow or browser errors. All three actions confirm at zero chakra cost and survive checkpoint reload. Fixtures seed knowledge and use reduced motion; they establish neither natural acquisition frequency, final numerical balance nor a live animation film review.

[Automated checks](visual-review-v69/checks.json)

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| low-feint | [1440](visual-review-v69/low-feint-1440.webp) | [768](visual-review-v69/low-feint-768.webp) | [390](visual-review-v69/low-feint-390.webp) |
| covering-retreat | [1440](visual-review-v69/covering-retreat-1440.webp) | [768](visual-review-v69/covering-retreat-768.webp) | [390](visual-review-v69/covering-retreat-390.webp) |
| guard-break | [1440](visual-review-v69/guard-break-1440.webp) | [768](visual-review-v69/guard-break-768.webp) | [390](visual-review-v69/guard-break-390.webp) |
