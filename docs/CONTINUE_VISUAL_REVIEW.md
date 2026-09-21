# Dawn Village continuation handoff

Current work: restore implemented screens to approved concept art before adding further mission systems. User requested a fresh chat because the conversation reached its length limit.

## Repository
- slickgame/dawn-village
- Draft PR #38: https://github.com/slickgame/dawn-village/pull/38
- Branch: feature/mission-routes-v33
- Nothing merged. Use the latest PR head; do not restart from the old integrated-v31 checkpoint.

## Completed visual passes
1. Route map restored toward approved H: original overhead scene, circular pictograms, upward 12-stage navigation, gold reachable paths, grey unreachable nodes, blue onward previews, illustrated sidebar, live squad meters.
2. Between the Drops: approved rain-shelter illustration and choice art restored using SVG views of the original approved PNG. Live HTML controls and text. Steady practice now opens a blank participant slot, searchable eligible roster, actual gains/fatigue preview, and saved outcome panel.
- Faster and paired hand-sign choices are visibly disabled and labelled Not yet available. Their gameplay was never implemented. Do not claim the full three-choice event is complete.
- Existing steady practice still adds capped hand-sign speed +1 and fatigue +3, no chakra cost. Participant preview reflects actual caps.
- Browser checked selection, empty search, confirmation gating, outcome, return to map; no horizontal overflow at 1366x768. Isolated route build passes. Full app visual validation/build remains pending.

## Next
1. Finish approved hand-sign exercises: faster sequence and two-person practice, with previewed costs, real persistent outcomes, no rerolls or duplicate rewards. Consult planning before choosing balance or relationship behavior.
2. Browser-check each against approved artwork, including modal scrolling and keyboard interaction. Present actual screenshots to the user.
3. Correct elemental selection, Water options, participant preview, and outcome using approved references. Then remaining paired-practice visuals.
4. Only after visual checks resume loot/chest/key and other gameplay additions.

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
Browser harness: route-dev.html / route-dev.jsx (local only, not published).
Browser runtime: /tmp/dawn-visual-browser, playwright-core and @sparticuz/chromium, executable /tmp/chromium.
Launch Vite inside the browser test process; standalone tool sessions did not persist reliably.
Isolated build script: /tmp/dawn-route-build.mjs.
Read remote files via GitHub connector; shell Git authentication unavailable.
