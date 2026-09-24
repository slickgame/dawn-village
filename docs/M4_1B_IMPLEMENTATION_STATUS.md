# M4.1B — Mission Objectives + Situational Outcomes

## Status
Implemented on `feature/m4-1b-mission-objectives`.

Hands-on validation remains intentionally deferred to the cumulative M3.3C–E + M4 playtest.

## Purpose
M4.1B makes the six current mission archetypes mechanically distinct at the objective instead of treating every assignment as a route that ends at the same generic destination node.

Earlier field decisions now matter because accumulated **Intel** and **Readiness** can unlock safer / more sophisticated objective approaches.

## Archetype-specific objective state
### Escort
Tracks:
- client condition,
- safe arrival.

Objective approaches include:
- Tight Protective Formation,
- Genin perimeter screen when Readiness is sufficient,
- fast push to destination with higher risk.

### Rescue
Tracks:
- civilians secured,
- extraction quality.

Objective approaches include:
- systematic search and extraction,
- split search pairs when Intel is sufficient,
- triage-first approach when the squad is prepared enough.

### Investigation
Tracks:
- evidence gathered,
- confidence in the conclusion.

Objective approaches include:
- methodical case building,
- stakeout / observation when Intel is sufficient,
- acting immediately on the strongest lead.

### Patrol
Tracks:
- route coverage,
- anomalies investigated.

Objective approaches include:
- full coverage,
- focused anomaly investigation when Intel is sufficient,
- completing a standard patrol on schedule.

### Delivery
Tracks:
- cargo integrity,
- recipient verification.

Objective approaches include:
- verified handoff when Intel is sufficient,
- defensively securing the cargo,
- immediate handoff with less verification.

### Bandit Suppression
Tracks:
- area control,
- escape routes covered.

Objective approaches include:
- encirclement when Readiness is sufficient,
- cutting the likely escape route when Intel is sufficient,
- direct assault.

The existing M4.1A mandatory routine opposition for Bandit Suppression remains responsible for the expected combat encounter. M4.1B determines how well the squad shapes the objective area before / around that confrontation.

## Situational objective quality
Objective decisions resolve to a player-visible quality result:
- **Excellent** — 88+
- **Secure** — 68–87
- **Compromised** — 45–67
- **Failed** — below 45

Quality uses the selected approach plus relevant mission Intel / Readiness and a small deterministic mission-seeded variance.

The same mission and same decisions therefore do not reroll freely on reload.

## Consequences
Objective quality now affects mission resolution.

### Excellent
- mission can receive +15% objective compensation,
- +1 additional reputation over the normal rank result,
- +1 additional teamwork on a successful mission.

### Secure
- standard mission reward / reputation.

### Compromised
- mission can still succeed,
- -20% objective adjustment to mission pay,
- -1 reputation relative to a normal successful result, clamped so success does not create negative reputation.

### Failed
- a completed route is scored as mission failure rather than success.

Danger compensation remains separate. Routine combat still does not award danger compensation.

## Relationship-memory groundwork
M4.1B does **not** yet introduce hidden trust/rivalry scores or combat bonuses. It records evidence for M4.2 instead.

Relationship-memory seeds can currently come from:
- archetype-specific objective decisions,
- successful Genin field-utility contributions,
- standout Genin combat performance during mission combat,
- a Genin teammate being knocked out.

Examples of seed types:
- protective-trust,
- trusted-responsibility,
- trusted-independence,
- professional-respect,
- competitive-observation,
- combat-trust,
- rivalry-inspiration,
- field-trust,
- protective-concern.

Each seed records:
- source Genin,
- other Genin involved,
- trigger,
- intensity,
- readable narrative,
- future-use marker for M4.2.

On mission finalization, relevant hooks are copied into each involved Genin's `development.relationshipSeeds` history.

This allows M4.2 to build actual trust / rivalry / respect state from events that already happened instead of starting every relationship from a blank slate.

## Future M4.2 use
The intended follow-up is:

1. **M4.2A — Squad Bonds, Rivalries & Relationship Memory**
   - convert relationship seeds into persistent pairwise state,
   - preserve directionality where appropriate,
   - expose qualitative reads rather than raw hidden numbers.

2. **M4.2B — Combat Assists + Emotional Reactions**
   - high trust can improve assists / cover / coordinated responses,
   - rivalry can create inspiration / competitive pressure,
   - unhealthy rivalry can also increase overextension / impulsive behavior.

3. **M4.2C — Coordinated Techniques / Combo Jutsu**
   - compatible techniques + relationship quality + repeated coordination + proficiency drive combo reliability and eventual named squad techniques.

## Hidden-information boundary
M4.1B does not reveal:
- hidden personality values,
- hidden aptitude values,
- future raw trust / rivalry values,
- hidden mission escalation truth.

The player sees concrete events and readable objective outcomes.

## Validation note
No local build pass is claimed from the assistant environment. User-side build / playtest remains the validation gate before M3.4.
