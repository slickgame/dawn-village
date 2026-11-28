# Elemental Development — three desktop concepts

Status: awaiting the user's A/B/C choice. Gameplay remains v245; no Elemental production UI has been replaced.

## Review

Interactive comparison: https://dawn-village-playtest.vercel.app/design-reviews/elemental/index.html?concept=a

- A — Affinity Ledger: large character-and-exercise scene, five nature choices below, participant and development ledger at right.
- B — Shinobi Field Guide: illustrated two-page field book, participant and nature choices on the left, exercise and forecast on the right.
- C — Practice Pavilion: persistent four-shinobi roster, central nature/exercise workspace, separate forecast ledger.

The comparison is a standalone, in-memory sample. It does not read or write a campaign. Begin Practice, skip, result, continue and reset are interactive examples using captured production-resolver results. They do not alter the live game. Choosing a concept is still required before integration.

## Current planning and source

Read the Game Planning hub, Visual Direction & UI Bible, Training/Jutsu Learning and v245 handoff before composing the concepts. Preserve mission-led progression while standalone repeatable training remains paused. Preserve the approved v244 mentor/learner rail and the clear space between its characters.

Sources at v245 commit `147d5d20d64cab5ac84e3c83472c140470c9868c`: `src/ElementFieldPractice.jsx`, `src/fieldPractice.js`, `src/missionRoute.js`, `src/techniqueCardArt.js` and the current preview fixture. Existing canonical stream exercise illustrations, nature icons, portrait seals, hand-sign art, navy frames, book shell and jade buttons are reused at their public canonical URLs.

## Matched example and truthful outcomes

The default is Akira Ibara, Wind affinity, at Silverleaf Stream during Medicinal Herb Gathering, Day 3, Stage 4 of 12. It is a synthetic progressed review squad, not the user's campaign. The real resolver preview and result records were captured for the sample.

| Choice | Growth | Chakra | Fatigue |
| --- | --- | --- | --- |
| Shape Wind nature | Permanent nature proficiency 0 → 2, cap 100 | 77 → 71 | 0 → 4 |
| Refine Wind Cutter | +3 practice XP; derived proficiency 8% → 21% | 77 → 71 | 0 → 4 |
| Learn Focused Gust | Learning points 0 → 25; technique remains unknown | 77 → 71 | 0 → 4 |

XP, proficiency, permanent nature growth and learning points are separate measures. The comparison does not present +3 XP as +3 percentage points. Focused Gust has a combat definition, so this is learning rather than research. The Wind exercise is keeping a leaf suspended in a controlled breeze. Its authored title is Between the Shutters. Each deployed participant has its own affinity, resources and eligibility; Lightning is unavailable for this sample roster.

## Verification

All three layouts passed the same browser checks: the three selectable default modes, exact preview/result gains and costs, skip for every mode, return to Stage 5 with the matching route marker, reset, participant changes, mastered/known Fire restrictions, unavailable Lightning, decoded canonical images and no campaign storage writes or API mutations. There were no HTTP or JavaScript page errors and no offline asset fallback. The existing live Elemental screen was also captured with a matched fixture for nature, known, learning, unlock and skip branches.

The review is desktop first. The three modes were checked at 1440×900 and 1280×800, including forecast bounds and persistent action buttons. A direction remains unapproved; this is not a production gameplay release or a full gameplay regression run.

## Saved review and next action

Drive review folder: https://drive.google.com/drive/folders/1ea1m_7CR0qerG8OR7E5PXtZ6hDA15JT2

PR #38 stays draft and unmerged. After the user chooses A, B, C or an explicit combination, implement that composition through the real Elemental activity and its current resolver. Show the matched live before and in-game after inline, verify forecasts, gates, results and reload behavior, and provide an updated Vercel link. Do not advance to another screen before completing that chosen screen.
