# Sensory advance and tracking — v115

Source: live planning workbook, Sensory Simple Pool A18:T22, preserved in sensory-advance-source-v115.json. Implements PLN-SEN-033 Tactical Advance and PLN-SEN-034 Hunter's Lock. Sensory18/21 creator rows: two foundations/sixteen paid choices. Core30/30 remains distinct from full creator-content completion.

## Locked rules and implemented behavior

Tactical Advance: B/3TP,14 Chakra,5 signs,CD3,requires Combat Relay. All conscious allies gain10% Turn Gauge immediately and10 Evasion against their next eligible direct attack, consumed hit or miss. Evasion expires at their next completed main turn, strongest with other Evasion Up effects; Agility is unchanged. Advance can reach readiness but cannot create a recursive turn loop.

Hunter's Lock: B/3TP,12 Chakra,5 signs,CD3,requires Signature Pursuit. A Detected enemy faces a+35 tracking contest; an already Revealed enemy succeeds automatically without a roll. Success refreshes Revealed to3 target turns and two shared allied landed damaging attacks at+10% damage. Misses preserve uses. Opening Call's15% damage rider wins over the10% rider without adding them. Refresh restores two uses; duration/use state survives saves. No extra secret information is revealed.

Complete prerequisite paths for both moves cost13TP/six paid purchases. No moves are automatically granted to existing characters. Source magnitudes and gates remain unchanged.

## Working engine policies, explicitly distinguished from source rules

The acting recipient's gauge credit is carried into its next scheduled readiness, then cleared, because normal scheduling would otherwise overwrite it. Nonacting recipients subtract10/meterSpeed from ready time, clamped to current action time. Generic pending credit is capped90 points to retain positive recovery; this move contributes only10. Puppet proxies without independent turns are excluded; conscious independent summons are included. This reuses the current meter-speed formula, not a canonical attribute-formula migration.

Granting/completion action does not immediately expire its acting recipient's Evasion; expiry is the following completed own turn. Existing timeline own-turn accounting is retained. Current conscious recipients are evaluated when a delayed cast resolves. Tactical Advance and Predicted Counter use strongest temporary Evasion; permanent training remains separate. One incoming multi-hit sequence consumes the preparation once; the selected Evasion applies throughout that sequence. Counter/reaction/DoT/environmental packets do not consume it, consistent with v114 reaction exclusion.

Hunter charges count damaging attack sequences, not each strike: one landed sequence spends one charge and its hits use the selected strongest bonus. Clone diversion, full Deflection and Substitution preserve charges; a landed attack absorbed by a barrier consumes one. Damaging items share the same rules. These sequence/defense edge policies are working interpretations. The existing defense order/rounding remains; canonical final-damage ordering is still explicitly OPEN. An independent longer Reveal does not extend the Lock rider beyond its own3-turn deadline.

New status badges and existing technique previews expose Evasion and remaining Hunter attacks. No redesign or final visual review is claimed.

## Verification

437 focused/regression tests:434 pass,3 unchanged documented baseline failures (accuracy-team snapshot and two physical/illusion feint preservation cases). All18 new tests pass, including legal creator paths, no grants, gauge scheduling/clamping, exclusions, strongest bonuses, hit/miss/multi-hit use handling, exact tracking boundary, defensive interactions, items, expiry and delayed casting/JSON reload. CombatSandbox JSX compiles.

Four older v89/v10 failures remain separately tracked; unrelated GitHub Actions startup failures remain. No full local production build, fresh live campaign or final desktop/mobile review claimed. Earlier automatic review rejected Create new assignment due to save-overwrite risk; NEVER bypass. Verify exact-commit Vercel after push.

## Next and retained scope

Next meaningful batch: Battlefield Sense, Coordinated Opening and Wide Signature Sweep (the three remaining A-rank Sensory creator rows), including recurring detection events and once-per-encounter timing. Mission information and derived Shadow Clone sensory coverage remain separate integration work.

Then remaining Sealing, confirmed Ninja Tools, eligible B/A Summoning and canonical moves, plus all retained extensions: Fire Wall/Cinder Mine, alternate prerequisites, environments/collateral, combos, Thread objects/links, packed ammo unification, canonical defense/formulas and full observation/terrain. Finish all content and five-step verification before multiple UI concepts for user approval.

Preserve14TP/seven paid purchases/D1 C2 B3 A5/no startingS, numeric signs/scrolling, no Leadership, approved art/LFS, adult Genin18+ and tracked intro-age bug. Six disputed weapon families stay unconfirmed. PR38 DRAFT/UNMERGED; no force push or merge.
