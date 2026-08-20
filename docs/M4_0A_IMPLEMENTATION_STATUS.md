# M4.0A — Mission Board + Mission Generation

## Status

Implemented on `feature/m4-0a-mission-board`.

This milestone deliberately builds the mission-selection / generation layer without changing the M3.3C combat timeline. Hands-on validation is queued for the cumulative M3.3C–E + M4 playtest.

## Implemented

### Persistent mission state

`ensureMissionState(run)` adds:
- four stable current-day board postings,
- board generation cycle metadata,
- one persistent active mission,
- history slot reserved for mission results.

Board generation is deterministic from run seed + village day + board cycle + slot.

### Mission content

Current archetypes:
- Escort
- Patrol
- Delivery
- Investigation
- Rescue
- Bandit Suppression

Early board distribution is mostly D-rank with occasional C-rank postings.

Each mission includes:
- posted rank,
- objective / client / destination,
- route and terrain,
- estimated travel time,
- reward,
- civilian risk,
- expected opposition,
- briefing confidence,
- Dawn intelligence notes,
- requested field-utility capabilities,
- generated route shell.

### Hidden danger foundation

Each generated mission separately stores hidden escalation data:
- whether escalation exists,
- hidden escalation probability / roll,
- severity,
- actual threat rank,
- narrative cause,
- future reveal-node index,
- elite encounter seed.

None of these hidden values are rendered in the player-facing Mission Board.

Current escalation probabilities are intentionally small and vary with mission rank/archetype, generally landing in the rough 5–10% region. M4.0C will consume this state to create actual dangerous encounters.

### Route shell

Routes contain:
- departure,
- travel,
- unresolved field/event node,
- approach,
- objective,
- return.

M4.0A visualizes this route. M4.0B will make the field nodes interactive.

### Preliminary field utility

A utility metadata layer currently recognizes mission-relevant capabilities from existing techniques and the player Jonin specialty.

Examples already tagged:
- Transformation → infiltration / deception
- Clone Technique → scouting / trap testing / deception
- elemental starter/support techniques → traversal, terrain, smoke/fire/water/mechanism utility where appropriate
- Genjutsu → deception / distraction / infiltration
- Sensory Arts specialty → sensing / tracking / ambush warning / routefinding

This milestone only compares documented squad utility with mission-requested utility. M4.0B turns those tags into actual choices/checks.

### Acceptance

Accepting a mission:
- persists the exact mission rather than regenerating it,
- preserves hidden escalation truth,
- preserves the generated route,
- snapshots documented squad field utility,
- prevents accepting a second mission.

A prototype-only Release Assignment action is available until M4.0B deploys squads into the field.

## Locked future behavior

See `docs/M4_MISSION_DESIGN_LOCK.md` for:
- incomplete intelligence,
- dangerous Land-of-Waves-style escalation,
- strong Jonin/Genin power gap,
- ninjutsu utility outside combat,
- M4.0A–D roadmap.

## Validation

See `docs/M4_0A_ACCEPTANCE.md`.

No local build is claimed from the assistant environment; runtime/build verification remains pending.
