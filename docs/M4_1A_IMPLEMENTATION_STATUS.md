# M4.1A — Procedural Missions, Route Variety + Reward Economy

Status: **first playable implementation complete; hands-on validation deferred**.

Branch: `feature/m4-1a-procedural-missions`

## Purpose

M4.0 established the mission framework. M4.1A makes repeated assignments feel like roguelike field runs rather than fixed scripts.

The mission archetype now supplies recognizable anchors and responsibilities, while a deterministic mission seed selects intervening route structure, field events, ordinary encounters, optional branches, interactions, and reward opportunities.

## Procedural mission identity

Supported procedural archetype pool now includes:

- Escort
- Patrol
- Delivery
- Investigation
- Rescue
- Bandit Suppression
- Capture
- Reconnaissance
- Protection
- Search & Recovery

Each archetype has:

- its own objective language,
- mission-specific opening anchor,
- civilian-risk assumptions,
- suggested field-utility capabilities,
- shared procedural route rules.

The generator still preserves similarities within an archetype. An Escort is recognizably an Escort, but the path between securing the client and reaching the destination can differ substantially from one mission to another.

## Seeded route generation

Accepted missions are deterministic.

Route generation uses the mission's existing generation seed plus the M4.1A route key. Reloading, reopening the Mission Board, or backing out does not reroll:

- branch presence,
- random field nodes,
- ordinary encounter slots,
- scenario selection,
- hidden dangerous escalation.

A generated route contains required anchors plus a variable selection of:

- social interactions,
- environmental complications,
- investigation nodes,
- opportunities/rest points,
- ordinary combat encounters,
- optional route branch,
- objective,
- possible return-route event.

Approximately 58% of generated routes currently include one route decision. This is prototype tuning, not a locked final rate.

## Branching routes

A route decision currently offers:

- **Safer route** — costs more route time and grants a small readiness benefit.
- **Riskier route** — saves time but commits the squad to a less predictable node.

Only the selected branch is played. The alternate branch is marked skipped and the route rejoins at a merge node.

This is intentionally a light roguelike branch model rather than a full map graph. Larger multi-branch mission maps can build on this later.

## Scenario pools

M4.1A adds weighted scenario pools for:

### Social
- merchant dispute,
- unmarked checkpoint,
- frightened witness.

### Environmental
- fast-moving storm,
- rockfall,
- flooded trail cut.

### Investigation
- abandoned camp,
- false tracks,
- unusual / chakra-like damage.

### Opportunity
- sheltered rest point,
- discarded field supplies,
- useful high ground.

Weights respond to:

- mission rank,
- terrain,
- archetype,
- encounter cap for the route.

Within one route, scenario duplication is strongly avoided. Recently completed M4.1A mission scenario IDs are stored in mission history and receive a large weight reduction on subsequent mission generation.

## Field utility

All M4.0B/M4.0D field-utility behavior remains active.

Examples:

- Sensory Arts can improve ambush warning and ordinary-encounter preparation.
- Tracking can resolve evidence-heavy nodes.
- Clone/scouting tools can inspect routes before commitment.
- Transformation/Genjutsu-based deception can bypass some ordinary encounters.
- Earth/Water/mobility techniques can solve environmental obstacles.
- Medical skill can improve civilian/witness interactions.
- Sealing/tools can support recovery and protection objectives.

Field techniques continue to consume mission Chakra where appropriate.

## Ordinary random encounters

M4.1A separates two kinds of mission combat:

### Expected-threat encounters

These are ordinary, rank-appropriate random encounters produced by the route generator.

Prototype profiles:

- armed bandits / smugglers,
- hostile wildlife,
- low-level rogue/contract shinobi scouts.

D-rank missions generally generate 0–1 ordinary encounter slot. C-rank missions can generate up to 2.

The player can often:

- engage normally,
- use Sensory/scouting utility to enter prepared,
- attempt an infiltration/deception bypass.

Bypass attempts are deterministic once the mission is generated and improve with accumulated Intel/Readiness.

Ordinary encounters use the existing combat engine and persistent mission-resource pool. They do **not** receive the special Jonin-lead scaling reserved for hidden dangerous escalations.

### Dangerous escalations

The M4.0C hidden escalation system remains separate.

A routine mission can still reveal unexpectedly professional opposition beyond its posted rank. Those encounters continue to use the special Jonin-lead framing, emergency withdrawal option, and danger compensation system.

## Jonin / Genin power relationship

M4.1A does not flatten the existing power gap.

- In expected-threat fights, the Jonin remains the substantially stronger experienced ninja, while the Genin have room to participate and learn.
- In hidden dangerous escalations, the existing extra Jonin-lead profile remains active because the professional threat can overwhelm fresh Genin.

## Reward economy

M4.1A replaces the single-number payout with an explainable reward ledger.

### Base contract
Paid on mission success from the posted mission reward.

### Optional objectives
One objective is normally generated for D-rank missions and two for C-rank missions.

Current pool:

- return with useful intelligence,
- bring every Genin back conscious,
- apply specialized field skills,
- avoid unnecessary route delay.

Each has a visible bonus amount on the Mission Board.

### Ordinary encounter hazard pay
Successful missions gain a modest bonus for expected-threat encounters actually defeated.

Current prototype values:

- D-rank: 75 ryō per ordinary encounter victory,
- C-rank: 150 ryō per ordinary encounter victory.

Avoiding an unnecessary fight does not grant combat hazard pay, but can help preserve resources and satisfy other objectives.

### Unexpected danger compensation
If a mission escalates beyond its briefing and the squad still succeeds, compensation scales with the gap between posted rank and actual threat rank rather than using one flat bonus.

Current prototype rates:

- +1 rank beyond briefing: ~50% of base contract,
- +2 ranks: ~90%,
- +3 or more: ~140%.

These values are tuning placeholders.

### Responsible withdrawal compensation
If the mission contains an unexpected dangerous escalation and the Jonin successfully withdraws, the normal contract is not paid, but Dawn can award critical-intelligence / responsible-withdrawal compensation.

Current prototype compensation is roughly 20–30% of the contract depending on intelligence gathered, with a small minimum floor.

The purpose is to reinforce that protecting three fresh Genin can be the correct Jonin decision when Dawn's briefing was wrong.

## Debrief changes

Mission Debrief now exposes the reward ledger:

- posted/base contract,
- each optional objective and whether it was earned,
- ordinary encounter hazard pay,
- unexpected danger compensation,
- responsible-withdrawal compensation,
- total payout.

Ordinary encounter history is also shown separately from dangerous escalation history.

## Persistence

M4.0D persistence remains in force across procedural missions:

- HP,
- Chakra,
- field Chakra expenditure,
- projectile supplies,
- shared items,
- combat results,
- field evidence,
- mission records,
- fatigue,
- mission history,
- reward and reputation results.

## Files

New:

- `src/missionProcedural.js`
- `src/missionGenerationM41a.js`
- `src/fieldMissionM41a.js`
- `src/ordinaryEncounter.js`
- `src/OrdinaryEncounter.jsx`
- `src/missionRewardsM41a.js`
- `src/m4-1a.css`
- `docs/M4_1A_IMPLEMENTATION_STATUS.md`
- `docs/M4_1A_ACCEPTANCE.md`

Modified:

- `src/AppM3.jsx`
- `src/MissionBoard.jsx`
- `src/MissionField.jsx`
- `src/MissionReport.jsx`
- `src/combat.js`

## Deferred

- Genin personality-driven field behavior / relationship moments (planned M4.1B).
- More ordinary enemy families and custom enemy art.
- Combat objectives beyond total enemy defeat (protect client, stop escape, survive rounds, etc.).
- Multi-branch route maps with several merge points.
- Region/faction reputation tables.
- Supply shopping / mission preparation economy.
- Permanent injury/death.
- Continuous action-gauge rewrite.

## Validation note

The user cannot run the cumulative test yet. M4.1A should remain draft/unvalidated and be added to the existing M3.3C–E + M4 cumulative playtest before the action-gauge rewrite.

No local build pass is claimed from the assistant environment.
