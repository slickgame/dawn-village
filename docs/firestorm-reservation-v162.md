# Firestorm Vortex reservation foundation — v162

## Status: staged, NOT playable

This batch adds a pure, tested two-participant transaction module. `FIRESTORM_RECIPE.runtimeReady` is false. Nothing imports it into live combat, creator menus or campaign saves. It does not apply HP damage, Pull, Burn II, hazards or reduced component effects. It produces settlement descriptors for the next integration batch. This milestone does not increase completed creator-content counts or close Firestorm Vortex CJ-001 / COM-001.

Parent: cf8860c485c7bafd523e8be5d38c5f0e3eb7c834. Repository slickgame/dawn-village; branch feature/mission-routes-v33; PR38 remains draft/unmerged. Preserve the full remote tree and LFS assets.

## Source and rule status

Read live workbook 1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0: Combination Jutsu A1:V2, Scaling Rules A41:H45, Status Effects PRIMED/INTERRUPT rows and canonical damage. Exact responses are retained in firestorm-source-v162.json. Recipe and combo formulas are WORKING, not locked rules. Canonical effective-profile/damage architecture is LOCKED; older WSS output is deprecated.

- Two teammates, Fire Wall NIN-112 plus Vacuum Pull NIN-414; learned pair recipe, Chemistry35 and Drill20. No recipe, chemistry or drill is fabricated or automatically granted.
- Partner resolves before primer's next main turn. PRIMED is a timeline state, not an ordinary buff icon; one incompatible reservation per participant.
- TTS = .6 average component Execution + .25 Chemistry + .15 Drill.
- Coordination = clamp(.85,1.2,.8 + .0025 Chemistry + .0015 Drill).
- Synchronization chance = clamp(10,95,75 + TTS - 42 + situational modifiers).
- Success budget = 28 × average component output × Coordination, BEFORE area efficiency and target resolution. Never both full component damage plus fusion damage.
- Source success riders: Pull one step, Burn II on hit and one-turn hazard. Failure: approximately60% legal component effects, no fusion Burn II. These effects remain UNIMPLEMENTED in this batch.

## Tested staged contract

`previewFirestorm` checks distinct allied participants, owned ready components, cooldown/seal/control availability, exact learned participant set, thresholds, shared geometry, unique visible enemy IDs and affordable effective costs. It is pure and does not consume randomness or resources.

`primeFirestorm` requires an unused current main action. It pays the primer and starts its component cooldown once; the partner's Chakra stays on the actor but is held by `comboHeldChakra`. `comboSpendableChakra` exposes the unreserved amount. The committed reservation includes target IDs, band, boundary, costs and math snapshots. Pair and recipe keys are sorted JSON arrays, not collision-prone concatenated strings.

`completeFirestorm` requires the partner's unused current main action, unchanged effective cost and readiness. It rechecks committed targets without substituting new occupants. It consumes the partner payment/cooldown once and closes with a single success/failure settlement. Invalid random samples do not pay. Closed reservations reject replay; serialized state preserves receipts and selections. No settlement modifies HP or conditions.

`reconcileFirestorm` closes a reservation on participant unavailability, team change, interruption, primer next main action, lost/sealed components or lost held resources. Cancellation releases the partner hold, retains the spent primer payment/cooldown and emits a reduced-primer descriptor only where eligible. Explicit repeated cancellation does nothing. These transaction/refund details are WORKING implementation policy: the source specifies interruption follows reservation rules but does not lock exact refunds.

## Working choices and required adapters

- Staged geometry:1–3 visible enemies in one band adjoining Front–Mid or Mid–Back. This is NOT a locked source target cap. Legal medium-area geometry must be reconciled before enabling runtime.
- Profiles use effective Control/Ninjutsu output `(1+E(Control)/100)*(1+.004E(Ninjutsu))`, and targeted-Chakra Execution `.5E(Control)+.2E(Perception)+.3E(Ninjutsu)`. Target defenses, rounding, equipment, outgoing modifiers, area efficiency, hit resolution and status contests are NOT applied here.
- Readiness conservatively excludes casting and paralysis. Prime/complete currently assume execution-ready actors. The future handsign adapter must explicitly coordinate casting and reservations rather than call these blindly during a cast.
- Caller must honor `mainActionSpent`/`suppressComponentEffect`, perform normal turn advancement and cooldown decrement, invoke expiry at the START of primer's next main action, and route interruption events. Current module alone cannot enforce ordinary-action resource holds or stop unrelated actions.
- All normal spending, incompatible actions, casting, KO/removal and save migrations need live timeline hooks. Campaign chemistry, rare Combo Breakthrough/mentor learning and pair-specific Squad Drill need real earned adapters; absent state intentionally blocks use.
- Revalidate geometry/targets and all target defenses in the settlement consumer. Reduced-component descriptors require fresh legality checks; they are not permission to bypass restrictions or grant full effects.
- Settlement application must have durable once-only receipts, including save/reload between commit and effect application. Current receipts prevent duplicate settlement creation, NOT repeated downstream effect application.
- Queue preview must show both users/costs, held resources, geometry, Chemistry/Drill, chance, deadline and interruption risk. AI allied-area/risk checks and learned-pair selection remain OPEN. No combat button is enabled.

## Verification and next

20 focused tests pass: math/clamps, pair-key isolation, hard learning gates, ownership/team/readiness, geometry/visibility, pure preview, payments/holds, turn eligibility, success/failure descriptors, cancellation/interruption/expiry, resource loss, cost changes, committed targets, invalid randomness, reverse order and JSON replay protection.

Selected regression results are recorded in the release receipt and current handoff. No local full JSX/build claim: this partial workspace lacks full dependencies/assets. No fresh live campaign test; the earlier Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, three selected baseline failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

NEXT: wire live timeline reservations/holds/casting, a single canonical fusion hit with defense/area efficiency, Pull/BurnII/hazard and60% fallback application, durable effect receipts, queue controls and real learning/drill integration. Keep Firestorm unavailable until this contract is complete and tested. Then continue ALL retained elemental/environmental/canonical and prior creator integrations, safe five-step desktop/mobile verification, and multiple UI concept examples for approval before redesign.
