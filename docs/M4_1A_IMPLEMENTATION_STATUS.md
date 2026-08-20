# M4.1A — Routine Mission Encounters — Implementation Status

## Status
Implemented on `feature/m4-1a-routine-mission-encounters`.

Hands-on validation is intentionally deferred into the cumulative M3.3C–E + M4 playtest because the user has not yet run the pending M4.0D test.

## Why this milestone exists
M4.0C added rare mission escalation: a posted mission can unexpectedly become far more dangerous than its rank suggested. M4.1A adds the opposite half of the field-combat loop: **ordinary opposition that actually matches the mission posting**.

A D-rank or C-rank mission should not require a hidden Zabuza-style escalation to produce combat. Armed criminals, bandits, hired muscle, scouts, and low-level rogue ninja can appear as expected mission threats. These fights are intended to provide real Genin field experience while preserving the large power gap between the player Jonin and fresh students.

## Encounter planning
`src/routineEncounter.js` builds a deterministic mission-local routine encounter plan from the mission generation seed.

Prototype encounter likelihood by archetype:
- Escort: 42%
- Patrol: 38%
- Delivery: 22%
- Investigation: 36%
- Rescue: 34%
- Bandit Suppression: guaranteed

C-rank missions receive an additional +14 percentage points and can rarely contain a second routine encounter.

Routine encounter planning is persistent. Reloading the game does not reroll whether a route contains ordinary combat.

## Separation from dangerous escalation
Routine and dangerous encounters are separate state machines.

Routine encounter:
- threat broadly matches the posted rank,
- meant to be manageable by the squad,
- Genin are expected to contribute,
- Jonin remains the professional safety net,
- can sometimes be avoided after advance detection.

Dangerous escalation:
- hidden mission intelligence failure / unexpected professional threat,
- opposition can jump above the posted rank,
- Jonin is expected to take the lead heavily,
- emergency withdrawal remains a legitimate answer.

When both systems would reveal at the same route moment, dangerous escalation receives priority.

## Routine enemy profiles
Routine enemies use the existing combat engine and enemy action packages, but receive rank-appropriate generated stats instead of the stronger M4.0C elite templates.

D-rank contacts generally sit around fresh-Genin / armed-criminal capability.
C-rank contacts are stronger and can include a modest veteran opponent, but remain well below the dangerous elite templates.

This preserves the intended early-game relationship:
- fresh Genin can meaningfully fight routine enemies,
- the Jonin is clearly stronger than either the students or routine opposition,
- dangerous professional shinobi are the encounters that force the Jonin to fight seriously.

## Player preparation choices
Before routine combat the player can choose:

### Standard Squad Formation
The Genin engage normally while the Jonin supervises.

### Jonin Overwatch
The Jonin begins Guarding and is positioned as the emergency anchor.

### Prepared Opening
Available after advance detection. The full squad begins Guarding.

### Avoid Contact
Available only when the encounter was detected early and it is not tied directly to the mission objective. Avoiding costs route time but preserves HP, Chakra, items, and projectile supply.

## Sensory / field utility interaction
Routine encounters treat strong Field Intel, Readiness, or prior warning evidence as advance detection.

This extends the M4 field-utility loop:
Sensory Arts / scouting / tracking → earlier contact read → better preparation or possible avoidance → more resources preserved for later nodes or a dangerous escalation.

## Multi-encounter resource persistence
Routine combat routes through the same M4.0D mission-combat wrapper.

Therefore:
- current mission HP enters the fight,
- current mission Chakra enters the fight,
- projectile supply enters the fight,
- shared item counts enter the fight,
- ending values write back after combat.

A routine fight can therefore weaken the squad before a later dangerous escalation.

## Telemetry routing
Mission combat telemetry now records `missionEncounterKind` in addition to encounter id / mission id.

`AppM3` routes completed combat to the correct result handler:
- `routine` → `applyRoutineEncounterCombatResult`
- dangerous / legacy mission encounter → `applyMissionEncounterCombatResult`

Standalone Combat Test remains isolated from mission resource writeback.

## Mission debrief
Mission reports now retain routine-contact history:
- routine victories,
- contacts avoided,
- routine defeat if applicable.

Routine contacts remain distinct from hidden dangerous escalation in the debrief and in cumulative mission totals.

## Persistence
Routine encounter plan, resolved encounter ids, active encounter state, and encounter history live on the active mission and are saved through the existing run persistence path.

## Deferred / intentionally unchanged
- No continuous action-gauge rewrite.
- No permanent injury or death.
- No sophisticated enemy squad AI beyond current M3 behavior.
- No mission-specific battlefield art yet.
- No procedural enemy visual generation yet.
- No client-protection combat objective yet.
- No capture / pursuit / survival victory conditions yet.
- No combat flee command yet; route-level avoidance / dangerous withdrawal remain the retreat mechanics.

## Validation
See `docs/M4_1A_ACCEPTANCE.md` and the updated `docs/M3_M4_CUMULATIVE_PLAYTEST.md`.

No local build pass is claimed from the assistant environment; hands-on compile/runtime validation remains pending.
