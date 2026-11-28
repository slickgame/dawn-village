# Elemental Sentry Ink — route and icon refinement

The user supplied Sentry Ink (B) and requested improvements to the top field route, all five element icons, and the three exercise boxes/icons. This is a refinement of the selected review surface and its approved A composition. Production gameplay remains v245; this standalone candidate does not write a campaign.

Review: https://dawn-village-playtest.vercel.app/design-reviews/elemental-sentry/index.html?concept=b
Original: https://dawn-village-playtest.vercel.app/design-reviews/elemental-art/index.html?concept=b

## Changes

- The route is a dedicated navy-and-brass strip with twelve numbered stops, a completed check badge, a prominent jade current stop, hollow upcoming stops, a separate activity phase and current-stage counter. Every stop has a stage number and an accessible status. The current marker moves to Stage 5 after continuation.
- Five newly generated elemental illustrations replace the old small symbols: Fire, Wind, Lightning, Earth and Water.
- The three exercise cards lead with larger illustrations: a leaf held in controlled wind, precise hand seals for known-technique refinement, and an open scroll for new learning. Titles and explanatory text sit below the art.
- At 1440×900, exercise art is 64px and nature art 50px; at 1280×800 it is 52px and 48px. The prior exercise icons were 31px. The compact participant header makes room for the larger cards while keeping forecasts and actions visible.

## Art assets

Eight individual transparent images were generated with the built-in image tool and inspected for subject, silhouette and style. Preserve their original PNGs and full-resolution lossless versions in the source archive. The deployed 256px WebP derivatives preserve the artwork without cropping or retouching; all eight total 180,450 bytes. Their decoded alpha matches the resampled source alpha. Full prompts, generation paths, source hashes and delivery hashes are recorded in the asset manifest.

The delivery files use a narrowly scoped ordinary-Git asset exception for `public/design-reviews/elemental-sentry/assets/*.webp`. No global LFS behavior changes. Only these eight optimized WebPs are deployed; original source PNGs are not shipped with the review page.

## Preserved behavior

Read the current Game Planning hub, Visual Direction & UI Bible and branch handoff before this update. Keep mission-led development and the pause on repeatable standalone training. This review preserves the existing outcome fixture and shared exercise resolver records.

Default sample: Akira Ibara, Wind affinity, Silverleaf Stream, Medicinal Herb Gathering, Day 3, Stage 4/12. It is a synthetic progressed review squad, not a loaded player campaign.

| Exercise | Growth | Chakra | Fatigue |
| --- | --- | --- | --- |
| Shape Wind nature | Permanent nature proficiency 0 → 2 | 77 → 71 | 0 → 4 |
| Refine Wind Cutter | +3 technique XP; proficiency 8% → 21% | 77 → 71 | 0 → 4 |
| Learn Focused Gust | Learning 0 → 25; usable at 100% | 77 → 71 | 0 → 4 |

Skipping spends and earns nothing. Participant changes update affinity, resources and eligibility. The phase, current stop and completed count remain separate. Every state has one current route marker. Keep prerequisites and resources unchanged.

## Delivery and next step

Drive archive: https://drive.google.com/drive/folders/1rajLfudKbhypBQU7kCqM1iisYfEdD4JC

The final review includes both desktop sizes, all exercise modes, previews/results, actual costs, route semantics, skip/continuation/reset, eligibility restrictions, image decoding and no campaign storage writes or API mutations. The public deployment must match the frozen files and assets. This is a sample UI verification, not a full gameplay regression run.

Keep PR #38 draft and unmerged. Next, integrate this refined Sentry Ink treatment into the real Elemental activity with the approved A layout, verify production forecasts, saved results and reload behavior, and show the live before/in-game after inline with the updated Vercel link.

## Hand anatomy correction

The user identified merged fingers in the known-jutsu refinement icon. A targeted image edit replaces the interlaced center with two separately readable hands, each with one raised index, a distinct thumb and three folded fingers. The purple cuffs, jade effects, illustration style and transparency remain consistent. Independent full-size and64px visual checks found no fused fingers or extra digits. The review now uses `practice-refine-v2.webp`; the original PNG and earlier delivery asset remain available for history. No CSS, outcome fixture or gameplay behavior changes. See the updated icon manifest for the exact prompt, source hash and delivery hash.
