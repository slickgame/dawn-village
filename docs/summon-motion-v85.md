# Gamae / Seki normal-speed playback review v85

This continuation reviews the existing v84 production presentation with `prefers-reduced-motion: no-preference`. It does not change gameplay, summon values, approved artwork or campaign saves. Isolated browser contexts use real checkpoint/public combat APIs and actual in-game controls.

## What is checked

The fourteen existing scenarios cover Rescue Tongue, Tongue Lash, Pull with movement and with Delay, Snare, resistance, Clone diversion, stronger Bind retention, Venom Fang, Coiling Advance with and without a strike, Coil, Protect redirection and a screened invalid target. Pull/Snare/Coil previews and details are checked at desktop, tablet and phone widths.

A DOM observer records actual rendering changes through resolution. Checks require commands to remain unavailable throughout busy frames, resolved Chakra and bands at the control impact, the correct actual recipient, no damage popup on a pure control, exact final state/payment/turn, and a checkpoint reopen without replaying old cues. The harness waits for resolution to finish rather than relying on a fixed reduced-motion delay. Full timing traces and compact screenshots accompany the result JSON.

## Packaging correction

First attempt `37209364870` stopped at `git lfs fsck`: v84 JPEG evidence had been committed as ordinary Git blobs but lacked the narrow attribute exceptions used by previous optimized review captures. This was an evidence-packaging defect in the previous handoff, not a gameplay failure. Explicit v84/v85 review-directory JPEG exceptions fix the mismatch. Original artwork remains under its existing LFS rules, and the complete integrity gate is retained.

## Boundaries

Passing normal-speed state/feedback checks does not constitute authored creature-animation approval. Gamae and Seki still use named contract tokens. The control effect layer has no dedicated tongue/coil creature animation. Dedicated art, motion and visual approval remain unfinished; no new art was generated. Hold Position remains available with no Chakra recovery. Yura/Roku/Rinbo and named tactical AI are later compatible batches. SUM-SIM-001 remains blocked, without retuning or cross-contract balance claims.

## Previous broader workflow completion

v84 broader workflow `37180630212` completed successfully. Creator, hub, supplies, review, combat regression, foundation and baseline jobs passed. Mitsu/Kobu/Mito/Nagi/Maro and final balance jobs were skipped. This does not resolve SUM-SIM-001.

The second attempt, `37209456648`, exposed a harness race: remote visibility polling could miss a brief result after an action click returned. In-page mutation sampling now verifies windup, release, impact and recovery, including the actual recipient and its displayed state. Screenshots intentionally show settled outcomes; they are not claimed as recordings of the complete animation.

Final current-source results and screenshot provenance are recorded in `summon-validation-v85.json`.

## Final results

Source `d18623b43bd520db3e75ca403c181242bb7cc286`, workflow `37209682771`: all three jobs succeeded. Fourteen scenarios, thirteen confirmations/reloads, nineteen preview/details viewport checks and one blocked invalid target passed with no page/HTTP errors. All thirteen normal-speed traces contain the four phases; Coiling Advance plus its strike records consecutive beats. The 34 presentation/animation regressions and original-art/production-build gates passed. Gameplay is unchanged from v84, whose187 runtime tests remain the runtime evidence; they are not claimed as rerun here.

Three settled screenshots were inspected. Snare shows Gamae14/18 Chakra and Bind on the unchanged-HP Scout; Protect shows Seki15/18 Chakra in Front and Bind on the guardian, with Protect consumed; Delay leaves the target in Front and charges Gamae2 Chakra. Live control cues and state at impact are verified by the traces, not by these settled images.

Battle Simulations A170:N170 and Summoning Rebuild A696:F698 were written and read back exactly with existing wrapped formatting and no unexpected chips/validation. Native Google rendering was not inspected. v85 broader workflow status is recorded separately in the validation JSON; it is not needed for or included in this scoped normal-motion result.
