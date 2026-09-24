# Heel Pivot pressure and earned learning v59

PR #38 remains draft and unmerged. This continuation adds a reproducible verification harness and findings; gameplay and balance numbers are unchanged.

## Finding: recovery still lacks a measured role

Across 24 paired, seeded 60-own-turn pressure drills, the recovery policy encountered 164 physical Off-Balance windows, recovered 157 times and was blocked by its cooldown seven times. Every corresponding ordinary-action HP, chakra and battle-clock trace matched the attack-only policy.

Physical Off-Balance currently exposes its bearer to incoming physical follow-up damage. It normally expires when the affected actor completes an action, before the enemies act. Removing it and retaining that same action window avoids wasting a turn, but did not improve the following ordinary attack or its outcome in these drills. This supersedes any inference from v58 that successful activation alone demonstrated tactical usefulness.

This is a concrete design issue, not a reason to lower the cooldown or make learning cheaper. Do not describe Heel Pivot as balance-validated yet.

## Earned learning and teaching

- Started with Shoulder Check known and Heel Pivot unknown.
- Completed a controlled battle with 16 actual Shoulder Check commands, observing its normal cooldown. The full battle took 66 commands in this fixture.
- Production telemetry and once-only growth settlement awarded four +25 curriculum milestones. Reload retained the learned technique; settling the same report again was rejected.
- Newly discovered Heel Pivot could not immediately be taught under the existing 16-recorded-use physical-teacher requirement.
- A separate completed extended pressure fixture recorded 62 actual recoveries across 708 commands. Production settlement retained those uses and qualified the teacher. No usage counter or learning progress was manually assigned.
- Four existing field lessons taught a Genin. Each participant spent 16 chakra and gained 12 fatigue in total; the technique appeared only after lesson four. JSON reloads preserved every step.

The long teaching fixture is not a recommendation to grind hundreds of commands. The conditional-use requirement may make this move unusually slow to pass on, but its usefulness should be corrected before tuning acquisition.

## Method and limits

Run `node scripts/playtest-heel-pressure.mjs`. Saved [machine-readable evidence](balance-review-v59/heel-pressure.json).

These are controlled production-resolver drills, not the authored Friendly Bout interface, mission encounter-frequency estimates or human playtests. HP is deliberately enlarged: 10,000 for pressure participants, 500 for the guard-only learning opponent, and 100,000 for the teacher in the completed experience fixture. Pressure opponents use real Shoulder Check, Straight Punch and Guard. The second opponent has +20 Agility to stagger pressure. No conditions are injected and status success is not forced. Learning uses the completed battle's production telemetry, not synthetic use records. Learner Control is set to 50 solely to isolate teacher eligibility.

Both policies share the same seed, learned starting character and ordinary attack decisions. Equality is checked after each of 60 ordinary turns, not merely at the final result. The retained-action assertions verify actor, clock, HP, chakra and inventory. These cases do not prove equivalence for every cast, reaction or future condition duration.

The equality assertion records the current problem; revise that expectation alongside an intentional role fix rather than treating uselessness as required behavior.

## Validation

The complete drill and all six focused Heel Pivot tests pass locally. All 94 local top-level JavaScript source files matched the latest remote tree before testing. No gameplay/UI/art files changed. The full v57 original-art workflow remains the visual evidence; no new browser validation is claimed for this harness/documentation change.

## Next implementation recommendation

Give recovery a small, explicit footing benefit while keeping the accepted immediate follow-up action: block one new physical Off-Balance application before the actor's next own turn, then expire. It should not block damage, grant Guard, cure illusions or other conditions, stack, or advance time. Keep the existing two-turn cooldown provisionally. This is a proposed revision, not implemented behavior.

Verify real value against the same paired pressure fixture, plus expiry, one-use consumption, illusion bypass, saved state and readable actual-game feedback. Then reassess the 16-recovery teaching requirement. Resolve this role before adding the next catalogue technique; keep the training hub simple.
