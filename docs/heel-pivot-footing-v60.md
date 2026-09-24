# Heel Pivot footing protection v60

PR #38 remains draft and unmerged. Balance remains provisional.

## Implemented revision

Heel Pivot still requires physical Off-Balance, costs no chakra, deals no damage and retains the current action window. It now arms one Footing protection: the next successful non-illusion Off-Balance application is blocked and spends it. Incoming damage still applies. It expires at the start of the next own action window, including a skipped/casting opportunity. The retained immediate action does not expire it prematurely. Illusions and other conditions bypass it without consuming it. Here physical means the existing non-illusion condition category, including chakra-caused loss of footing.

The same two-subsequent-own-turn cooldown, learning milestones and teacher requirements remain. Footing is explicit combatant state, survives JSON checkpoint restore and requires no save migration. Old saves acquire no free protection. Original character art, inventories, caps, learned moves and retired outcomes are preserved.

The command preview explains the benefit and limits. The fighter card shows Footing · 1 with an expiry/coverage tooltip; the recovery animation applies that badge at impact. It grants no Guard or damage shield. The combat log identifies blocked Off-Balance and spent Footing.

## Evidence

191 canonical gameplay tests pass locally, including single consumption, damage-state preservation, illusion bypass, reload and next-own-window expiry. The production pressure harness retains the original 24 seeds and 60 ordinary own turns per policy. It observed 164 physical windows, 157 recoveries, seven cooldown blocks, nine Footing blocks and 47 aggregate HP less incoming damage than attack-only. See [report](balance-review-v60/heel-pressure.json). This is a controlled high-HP drill, not population calibration; no broad balance claim follows.

The [v59 no-benefit baseline](heel-pivot-pressure-v59.md) is preserved. Earned source-use learning, completed-battle growth settlement and four teacher-led lessons still pass. The teacher-experience gate remains provisional.

Local full build is blocked by pre-existing missing Concept Art imports. CI hydrates original assets and must verify build and 1440/768/390 previews, phone Footing feedback, checkpoint restoration and the following action. Current-source visual results are pending; the previous full workflow is not proof of this revision.

## Next

Finish current-source CI and screenshot review, preserve the v60 evidence and refresh this status. Then reassess the conditional-use teaching gate before expanding the next catalogue move. Keep PR #38 draft and unmerged.
