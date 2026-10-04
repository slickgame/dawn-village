# v89 — named summon tactical choices

Implements the next v88 handoff batch for Yura, Roku and Rinbo. The policy chooses a main action and recipient from available commands and the live combat preview. The in-game **Tactical choice** button fills the existing command inspector and target; **Confirm Action** executes through the ordinary player resolver. Repeated tactical-choice clicks do not commit actions. The player can change the selection and retains control of Roku's reaction checkboxes.

## Policy

These are deterministic decision heuristics, not new combat rules or catalogue changes. No RNG is rolled by the selector. Ties use stable action/target IDs.

| Summon | Main-action priorities |
| --- | --- |
| Yura | Cleanse one eligible Burn/Poison first; then Regeneration for at least 4 missing HP without active Regeneration; then Barrier for a threatened ally below 65% HP or casting, without an active Barrier; otherwise legal Mucus Flick or Hold. |
| Rinbo | Loyal Rush to reach/protect a threatened ally below 65% HP or casting, without existing Protect. If an ally below 35% HP is two bands away, approach one band and explicitly explain that Protect will not apply yet. Otherwise prefer legal Marked Prey for Watchdog Bite, then wounded legal enemies, then Hold. |
| Roku | Use legal Staff Thrust. If enabled and ready Intercept covers a threatened vulnerable same-band ally, prefer a stationary Reach attack; Hold if attacking would move Roku away. Never enable, disable, prepay or trigger reactions through the selector. |

Threat means a conscious opponent currently has an available, formation-legal direct damage command eligible for protection. It is a possible attack, not a prediction of the enemy's next RNG roll or selected target. The selector does not promise that Protect will trigger before expiry. Cooldowns, Chakra and movement restrictions come from shared availability and preview functions. Hold has no damage preview and is accepted only from the available self-command list.

## Boundaries

This is player-confirmed tactical selection. It does not turn on autonomous combat, automatic calling/dismissal, enemy summon spawning, or new per-summon saved preferences. Human actions and unsupported summons retain their existing manual controls. It does not change damage, costs, cooldowns, condition duration, call signs, stats, growth or supplies. Gamae/Seki tactical policies can be added next using their locked physical-control kits.

## Verification

302 targeted local tests pass, including 13 new policy/resolver tests. Cases cover no RNG or mutation, stable JSON choices, one payment/turn, cleanse eligibility, no support refresh waste, cooldown/Chakra exclusion, Mark Prey and screening, movement-only versus Protect, movement blocks, and preservation of Roku reaction settings/coverage. See `summon-validation-v89.json` for production-build and browser results. The browser exercises repeated selection before confirming and reloads the resulting checkpoint.

SUM-SIM-001 remains blocked by the canonical/reference-versus-production mismatch. No balance PASS or retuning. The pre-existing legacy pending-cast projection failure remains separately flagged. v88 art remains draft single-pose artwork; no new art generated or approval inferred.

Review corrections: the initial Roku scenario incorrectly expected Scout despite equally healthy targets; the fixture now wounds Scout to exercise the intended priority. A later run checked the sprite before image decoding finished; the harness now waits for a loaded image. Manual phone review also found the generic combat text rule overriding the new gold button's dark label; selector specificity was corrected. None of these changes altered combat rules.

Final workflow 37217593994 passed all three scenarios, each with a production build and 71 runtime tests. Six desktop/phone previews, three repeated-selection/confirmation/reload sequences and live regeneration/protection observations passed with no page errors. Four final previews were manually inspected.
