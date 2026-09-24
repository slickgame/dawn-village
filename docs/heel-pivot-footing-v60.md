# Heel Pivot footing protection v60

PR #38 remains draft and unmerged. Balance remains provisional.

## Implemented revision

Heel Pivot still requires physical Off-Balance, costs no chakra, deals no damage and retains the current action window. It now arms one Footing protection: the next successful non-illusion Off-Balance application is blocked and spends it. Incoming damage still applies. It expires at the start of the next own action window, including a skipped/casting opportunity. The retained immediate action does not expire it prematurely. Illusions and other conditions bypass it without consuming it. Here physical means the existing non-illusion condition category, including chakra-caused loss of footing.

The same two-subsequent-own-turn cooldown, learning milestones and teacher requirements remain. Footing is explicit combatant state, survives JSON checkpoint restore and requires no save migration. Old saves acquire no free protection. Original character art, inventories, caps, learned moves and retired outcomes are preserved.

The command preview explains the benefit and limits. The fighter card shows Footing · 1 with an expiry/coverage tooltip; the recovery animation applies that badge at impact. It grants no Guard or damage shield. The combat log identifies blocked Off-Balance and spent Footing.

## Evidence

191 canonical gameplay tests pass locally, including single consumption, damage-state preservation, illusion bypass, reload and next-own-window expiry. The production pressure harness retains the original 24 seeds and 60 ordinary own turns per policy. It observed 164 physical windows, 157 recoveries, seven cooldown blocks, nine Footing blocks and 47 aggregate HP less incoming damage than attack-only. See [report](balance-review-v60/heel-pressure.json). This is a controlled high-HP drill, not population calibration; no broad balance claim follows.

The [v59 no-benefit baseline](heel-pivot-pressure-v59.md) is preserved. Earned source-use learning, completed-battle growth settlement and four teacher-led lessons still pass. The teacher-experience gate remains provisional.

Source `154b0112de49f8c46976cbdac579733cf9d87f93` passes the 191 tests, pressure comparison, mission-supply checks, original-art integrity, production build and the 1440/768/390 Heel Pivot browser stage in [workflow 35946549203](https://github.com/slickgame/dawn-village/actions/runs/35946549203). The phone check verifies the Footing badge, checkpoint restoration, unchanged timing and a following action, with no browser errors. All four captures were inspected against v57: the badge fits beside Poison, the preview explains coverage, and existing navy/gold/cream frames and original artwork remain consistent. Artifact `10786563110` is preserved as optimized WebP captures and checks below. Broader regression stages are still running; complete workflow success is not claimed.

[Desktop](visual-review-v60/heel-pivot-1440.webp) · [Tablet viewport](visual-review-v60/heel-pivot-768.webp) · [Phone viewport](visual-review-v60/heel-pivot-390.webp) · [Phone recovery](visual-review-v60/heel-recovery-390.webp) · [Browser checks](visual-review-v60/checks.json). Tablet/phone selection images are viewport captures; their commands continue below the fold.

## Next

Check the broader workflow's final status and update this handoff. The focused visual review and evidence save are complete. Then reassess the conditional-use teaching gate before expanding the next catalogue move. Keep PR #38 draft and unmerged.
