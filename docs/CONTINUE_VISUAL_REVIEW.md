# Dawn Village continuation handoff

Current work: restore implemented screens to approved concept art before adding further mission systems. User requested a fresh chat because the conversation reached its length limit.

## Repository
- slickgame/dawn-village
- Draft PR #38: https://github.com/slickgame/dawn-village/pull/38
- Branch: feature/mission-routes-v33
- Nothing merged. Use the latest PR head; do not restart from the old integrated-v31 checkpoint.

## Completed visual passes
1. Route map: approved H overhead scene, circular pictograms, upward 12-stage navigation and live squad meters. Return from practice checked.
2. Between the Drops: all three choices now implemented. Steady +1 speed/+3 fatigue; demanding +0.5–3 speed/+4–6 fatigue; paired +0.5 speed/+2 fatigue each. These numbers are provisional calibration, not approved final balance. No chakra charge. Honest ranges, deterministic outcomes, conditional personality/history-based rapport, capped persistent gains, no rerolls or duplicate rewards.
3. Hand-sign UI: blank one/two-participant slots, searchable full eligible deployed roster, duplicate exclusion, actual portrait paths, pinned actions, before/after rows and genuine relationship changes only.
4. Elemental UI: approved selection scene and icons plus all five element-specific exercise scenes/illustrations restored. Water blank learning preview, neutral requirements, actual costs, learning/progress outcome and amber chakra cost restored. Known-jutsu selection and existing learning are eligibility-gated. Existing elemental balance retained.
5. Browser checked hand-sign and Water selection/outcomes, reload, cancellation, keyboard, scrolling, duplicate exclusion, route return and widths 1366/768/390. 35 focused regressions and isolated route build pass.

See [field-practice-visual-review.md](field-practice-visual-review.md) for exact provisional balance, source references, screenshots, validation and limitations. Reproducible fixture: `scripts/visual-review/`.

## Next
1. Restore the existing LFS artwork and verify real portraits and the full game. This checkout lacks the existing portrait and imported Home/Squad UI binaries. Screenshots currently show initials in portrait circles; this is not a completed portrait visual pass. Full-game build remains blocked by those pre-existing missing assets.
2. Continue sparring and instruction concept-art comparison. Their existing `PairedFieldPractice` still uses flat participant slots and generic outcome paragraphs. Apply the approved shared preview/outcome presentation; do not claim harder/coached sparring or the full instruction specification is already implemented.
3. Check HUD integration and normal game save/reload after the full-app build is available. Browser fixture uses generated data and sessionStorage; pure logic tests cover hydration, filing, withdrawal and duplicate guards.
4. Only after visual checks resume loot/chest/key and other gameplay additions. Do not merge without authorization.

## Drive references
Planning folder: 1Raf7y2Mn9r-fl1gnyYsLLVXbnvwRlEkk
Approved art folder: 1xg-pJad0YcbCNCUWvcT3pHZ-i7XR3oYv
Mission node planning text: 1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz (read latest)
Approved H: 1sb5dncudVIOPTyZpgI1X4vX4mLySfXFC
Between the Drops event: 1vLmtm2JbWf4bxDT317Ntj_wEO46rGhWH
Participant picker: 1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6
Outcome: 1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk
Element selection: 1BnA1jsxR3il8dNZ0zT_HUnHXav8eLEsG
Water choices: 105DmvjX1CHt_Pk-uCFEUTWAyrpY-UPAp
Water learning preview: 1_h5zt4r1ciwefl3v3wf743ew31AMbKUZ
Water learning outcome: 1Zi6YJlgvyVHBQUoir0kVVfzU2fj5FdMX

## Locked rules
- Early Naruto anime aesthetic, navy/gold UI, readable cream text, no slogan filler.
- 12 stages, not 12 total nodes; one chosen node per stage; mandatory midpoint at six and finale at twelve.
- No mission time system/costs in the reworked route.
- Blank participant slots open full searchable eligible roster, including appropriate Jonin options.
- Primary elemental affinity already known on recruitment. Eligibility-gated development.
- All gains persist after withdrawal/failure. Resolve/save once, no reroll/replay rewards.
- Cat and herb routes preserve their existing finales, mutant escalation, and Nao story/retirement logic.
- No merge without authorization; draft PR is the review location.

## Existing gameplay in PR
Cat/herb branching routes, hand signs, elemental practice/research, sparring, peer/Jonin teaching, supplies, recovery, personality/history-shaped relationship events. Loot tiers and chest/key expansion not yet done. Tests passing do not substitute for concept-art checks.

## Local workspace if retained
/workspace/scratch/9285b93d486c/dawn-current
Browser harness: scripts/visual-review/index.html and fixture.jsx (development only, not linked from the app).
Browser runtime: /tmp/dawn-visual-browser, playwright-core and @sparticuz/chromium, executable /tmp/chromium.
Launch Vite inside the browser test process; standalone tool sessions did not persist reliably.
Isolated build script: /tmp/dawn-route-build.mjs.
Read remote files via GitHub connector; shell Git authentication unavailable.
