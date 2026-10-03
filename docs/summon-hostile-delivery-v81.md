# v81 — explicit authored hostile-control delivery

## Scope

This batch connects the v79 Tongue Pull, Tongue Snare and Constricting Coil transitions to an explicit authoring/test command entry and the actual production timeline finish. It does not approve missing resistance coefficients, enable these commands in ordinary gameplay, retire Hold Position, or claim complete C-rank kits. The four v80 commands remain unchanged.

`src/summonHostileCommands.js` exports immutable previews and a side-symmetric single-action resolver. `combatTimeline.js` exposes `previewAuthoredSummonControl` and `playerActAuthoredSummonControl`. The latter finalizes through the existing `completeManualTurn` exactly once. Normal `playerAct` still honors all v80 hostile-command gates.

## Explicit inputs, not invented balance

A caller must supply a nonempty `profileId` and a pure `resolveContest` callback. The callback receives disposable copies of the state, acting summon, actual recipient, move rule, authored base application and any existing disguise accuracy penalty. It must return a final `applicationChance` from 0 through 100; Bind also requires an independently authored finite nonnegative `bindStrength`.

The bridge does not reuse application chance as Bind strength and does not silently add a second ordinary accuracy roll. All applicable execution, resistance, size and modifier calculations belong to the approved resolver. Base application remains Pull 75 / Snare 70 / Coil 80, with Coil +10 when the actual recipient is Poisoned. Test values are explicitly TEST-ONLY, not a new canonical profile.

## Delivery and state behavior

- Contact auto-advance respects frontmost screening, Bind, the two-band shift budget, blocked boundaries and existing recovery points. The movement/cost is committed only after validation.
- An explicit interception adapter may select a legal recipient and consume the original recipient's Protect once. No recursive redirection is performed. An active Protect state without its adapter rejects the command rather than bypassing it. This is an integration boundary, not implementation of Roku or Rinbo's kits.
- Existing disguise redirection resolves before the recipient-specific contest. Existing Clone diversion happens before application. A diverted attempt pays its authored cost/cooldown but applies no Pull, Delay or Bind.
- A recognized active barrier needs an explicit `blocksDelivery` rule. Missing rules reject the command. A declared block spends the attempted action, preserves the barrier's integrity and leaves Clone untouched; it deals no HP damage.
- Guard and damage-triggered Substitution are not consumed by a zero-damage control. This does not change their behavior against damaging techniques.
- Pull applies one band or its existing Delay 10 fallback; Anchored is consumed only by an actual attempted hostile shift. Bind remains movement-only, with its existing duration/strength replacement behavior.
- Successful and unsuccessful committed attempts use one Chakra payment and one production condition/cooldown/pending-cast/gauge finish. Result metadata records profile ID, intended/actual recipient, chance, payment and outcome. Callbacks are never stored in checkpoint JSON.

## Validation

`scripts/test-summon-hostile-commands.mjs` covers default gates, immutable previews, invalid inputs, Pull/Delay/Anchored, independent Bind strength, normal advance cost, screened/blocked movement, Poison recipient selection, Clone/disguise, explicit Protect/barrier boundaries, exactly-once ticks, real checkpoint serialization and side-symmetric resolution. The focused workflow retains all 125 v80-and-earlier checks. Inspect the completed current-source run and machine-readable validation before claiming a pass.

Local validation before the first commit is syntax-only; full runtime tests execute against the repository in GitHub Actions. No browser screenshots, enemy named-AI decisions, balance simulations or whole visual-workflow approval are claimed.

## Remaining decisions and next work

The final physical Pull/Bind pressure, resistance, size adjustment and independent strength profile still need explicit authoring/approval. The locked Fuinjutsu resistance formula in Drive Scaling Rules row 144 belongs to sealing; it has not been relabeled as an approved physical-summon formula. Do not treat the new callback boundary or TEST-ONLY resolver as resolving that design decision.

After an approved resolver is connected, run normal command/UI and enemy-decision tests before removing the gates or Hold fallback. Yura/Roku/Rinbo remain later compatible batches. SUM-SIM-001 remains BLOCKED by the separate formula/reference mismatch. Preserve all original artwork, saved resources, known techniques, unlocks, campaign rules and PR #38 draft/unmerged status.
