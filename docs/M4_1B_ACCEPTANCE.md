# M4.1B Acceptance — Mission Objectives + Situational Outcomes

Use this during the cumulative mission playtest.

## 1. Objective identity
Across multiple missions, confirm the objective panel changes by archetype:
- Escort → Client condition / Safe arrival
- Rescue → Civilians secured / Extraction quality
- Investigation → Evidence / Confidence
- Patrol → Coverage / Anomalies checked
- Delivery → Cargo integrity / Recipient verified
- Bandit Suppression → Area control / Escape routes covered

Stop if every mission still feels like the same generic final node.

## 2. Earlier field work affects objective choices
Before the objective node, deliberately build Intel / Readiness with field utility.

Confirm threshold-gated choices unlock when their requirements are met, such as:
- Escort perimeter screen → Readiness 3+
- Rescue split search → Intel 3+
- Investigation stakeout → Intel 3+
- Patrol anomaly investigation → Intel 2+
- Delivery verified handoff → Intel 2+
- Suppression encirclement → Readiness 3+
- Suppression escape-route plan → Intel 3+

Repeat at least one archetype without meeting its threshold and confirm the choice remains visible but disabled with a readable reason.

## 3. Objective resolution
Choose an objective approach and confirm:
- the objective resolves exactly once,
- a quality score appears,
- result is Excellent / Secure / Compromised / Failed,
- the archetype-specific metrics update,
- the field log records the decision,
- the route advances rather than trapping the player on the objective node.

## 4. Objective consequences
Across test missions, confirm:
- Excellent can increase objective pay and reputation,
- Secure gives standard objective payout,
- Compromised can still complete the mission but reduces objective pay / reputation,
- Failed objective converts a completed route into mission failure.

Danger compensation must remain separate from objective adjustment.
Routine combat must not create a danger bonus.

## 5. Suppression interaction with combat
On Bandit Suppression:
- make an objective tactical choice,
- confirm expected hostile opposition still occurs through M4.1A unless superseded by a dangerous escalation,
- verify objective quality and combat result remain separate concepts,
- verify the mission cannot simply bypass mandatory expected opposition through Avoid Contact.

## 6. Relationship-memory seeds
Create at least three different seed sources.

### Objective decision
At the objective, verify a pairwise relationship-memory event is recorded.

### Field utility
Have a Genin successfully use a field technique / specialty contribution and verify another Genin can record either field-trust or rivalry-inspiration style memory.

### Combat performance
During mission combat:
- let one Genin score a KO or perform several techniques,
- verify a standout-performance relationship seed can be recorded for another Genin.

If practical, let one Genin be knocked out and confirm a protective-concern seed can be recorded.

Important: M4.1B should **record** these events only. It should not yet alter combat stats, trust, rivalry, or combo success.

## 7. Mission debrief
Confirm the debrief displays:
- archetype-specific objective result,
- objective metrics,
- objective quality,
- objective pay adjustment if non-zero,
- routine encounter summary,
- dangerous escalation summary if applicable,
- squad condition,
- field-development contributions,
- relationship-memory seeds.

## 8. Persistence
During an active mission:
- reach the objective but do not finish the route,
- close the Mission Board,
- refresh / reload,
- reopen.

Confirm objective state, quality, choice, relationship hooks, mission resources, routine encounter state, and dangerous encounter state persist.

## 9. Finalization writeback
File the report and check an involved Genin's stored run data / later relationship system once available.

Confirm relevant mission hooks were copied into:
`student.development.relationshipSeeds`

They should apply once only. Reopening the debrief must not duplicate them.

## 10. Regression checks
Recheck that M4.1B did not break:
- field Chakra costs,
- routine combat,
- dangerous escalation,
- mission resource persistence,
- mission debrief finalization,
- day advancement,
- ryō,
- reputation,
- teamwork,
- fatigue,
- field-development evidence.

## Pass criteria
M4.1B passes when:
1. the six archetypes produce meaningfully different objective decisions,
2. earlier mission preparation changes what is possible at the objective,
3. objective quality changes consequences without replacing combat outcomes,
4. relationship seeds reflect recognizable squad events,
5. no relationship bonus is applied prematurely,
6. mission finalization remains idempotent,
7. hidden values remain hidden.
