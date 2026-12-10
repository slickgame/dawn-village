# Advanced Sensory — v114

Source: planning workbook, Sensory Simple Pool A12:T23; preserved in advanced-sensory-source-v114.json. Implements PLN-SEN-030 Combat Relay, PLN-SEN-031 Cast Read and PLN-SEN-032 Predicted Counter. Sensory now16/21 creator rows: two foundations/fourteen paid choices. Core30/30 is not full creator completion.

## Locked source behavior

All three are B-rank/3TP. Combat Relay requires Target Callout, costs12 Chakra,5 signs,CD3. For2 target turns allied eligible attacks gain10 Accuracy/10 percentage points Critical chance, strongest with Callout/Analyze/Opening; Opening retains its separate15% damage rider. Continuous Relay does not consume after one attack. Hidden without detection suspends benefits; reacquisition restores them; refresh replaces duration.

Cast Read requires Analyze, costs8 Chakra,2 signs,CD2. For2 target turns it reports interruptible cast rank, discipline/type, nature and completion timing. Exact names require known/identified techniques. Allied interrupt attempts gain20 percentage points; instant/noninterruptible techniques do not. Hidden without detection suspends benefits. Reports and target commitments survive JSON reload.

Predicted Counter requires Threat Read, costs8 Chakra,0 signs,CD3. Self or one ally receives15 Evasion against the next eligible direct attack, consumed hit or miss, expiring after2 own turns. A missed/evaded attack permits one in-range basic counter at75% normal damage. No recursive counter, reaction or combination. Legal combined prerequisite build costs11TP/five purchases; no automatic grants to existing saves.

## Explicit working integration policies

A multi-hit action is one incoming sequence: Evasion covers its hits; any landed hit prevents the counter. Clone diversion, absorbed hits and deflection are not treated as missed sequences. Existing accuracy clamps still apply. Counters choose a usable preferred basic attack, otherwise the highest-power usable basic attack, without automatic band movement. Real ranged ammunition is spent. Casting/action-locked characters cannot execute the reaction. Guard, barriers, clones and Substitution still defend against counters. No extra main turn is advanced. Self buffs account for the application turn when setting expiry.

Cast Read integrates with the existing interruption engine rather than inventing a new Interrupt command. Attributable attack interrupts receive the bonus; a revision marker prevents stale saved attacker information from granting it to later environmental damage. Zero-chance and noninterruptible casts remain unboosted. Cast timing uses existing timeline steps. The new read report masks unknown names; this is not a claim of a complete game-wide secret-information audit.

Canonical defense order/single rounding, older formulas, full mission observation/terrain and other retained source integrations remain OPEN. These reaction-selection and sequence policies are implementation decisions, not additional locked source rules.

## Verification and next

419 focused/regression tests:416 pass,3 unchanged documented baseline failures (accuracy-team target snapshot and two physical/illusion feint preservation cases).18 new advanced-Sensory tests pass. CombatSandbox JSX compiles. Four older v89/v10 failures and unrelated Actions startup failures remain separately tracked. No full local production build, fresh live campaign or final visual review claimed. Earlier automatic review rejected Create new assignment because it could overwrite a save; do not bypass it. Verify exact-commit Vercel after push.

Next: Tactical Advance and Hunter's Lock, then Battlefield Sense, Coordinated Opening and Wide Signature Sweep. Continue mission information, remaining Sealing/confirmed Ninja Tools/eligible B/A Summoning/canonical moves and retained extensions: Fire Wall, Cinder Mine, alternate prerequisites, environments, combos and Thread integrations. Finish full content and five-step verification before multiple UI concepts for approval.

Preserve14TP/seven paid purchases/D1 C2 B3 A5/no startingS, numeric signs, scrolling, removed Leadership, approved art/LFS,18+ adult Genin and tracked intro-age bug. Six disputed weapon families remain unconfirmed. PR38 remains DRAFT/UNMERGED; no force push or merge.
