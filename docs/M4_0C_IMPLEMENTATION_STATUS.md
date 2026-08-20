# M4.0C — Dangerous Encounters + Jonin Lead Combat

## Status

Implemented on `feature/m4-0c-dangerous-encounters` on top of M4.0B.

Hands-on validation remains queued for the cumulative M3.3C–E + M4 playtest.

## Hidden escalation becomes gameplay

M4.0A generated a small hidden escalation chance. M4.0C now consumes that hidden state once the squad reaches the generated reveal point.

- Ordinary missions do not create a dangerous reveal.
- Escalating missions reveal only after the route reaches the hidden reveal node.
- Sensory / tracking / scouting warnings from M4.0B count as advance detection.
- The player is never shown the hidden roll or exact true threat rank before the escalation becomes observable.

## Preparation states

When an unexpected professional-shinobi threat appears, the player can:

### Jonin Takes Point
The player Jonin begins the encounter guarded and is explicitly treated as the squad's professional combat anchor.

### Defensive Formation
Only available when the squad earned advance warning through field intelligence. All allies begin braced/guarding.

### Emergency Withdrawal
The Jonin can decide that getting the Genin/client out is more important than winning the fight. Withdrawal chance improves with:
- Field Intel,
- Readiness,
- advance detection.

A failed withdrawal immediately converts into combat and leaves Genin exposed at the start.

## Elite encounter templates

Dangerous opposition uses stronger mission-specific stat / discipline profiles rather than merely inflating HP.

- C-rank escalation: trained shinobi well above routine road criminals.
- B-rank escalation: professional/elite opposition near the player Jonin's combat tier.
- A-rank escalation: severe threat with attributes and Chakra beyond normal early-mission enemies.

Enemies retain supported Scout / Bruiser / Trickster combat roles, but their actions are rebuilt from their mission role + affinity so role and jutsu stay coherent.

## Jonin / Genin gap

Mission dangerous encounters apply an explicit Jonin-lead profile on top of the already stronger Jonin baseline:
- stronger professional attributes / disciplines,
- larger HP and Chakra pools,
- stronger tool baseline,
- preparation benefit when taking point.

Fresh Genin are deliberately not scaled upward to match the enemy. The intended tactical problem is for the Jonin to contain the professional threat while the students survive, support, or handle secondary opponents.

## Combat integration

M4.0C does **not** fork a separate battle engine.

`src/combat.js` routes `restartCombat(run)` through the mission-combat wrapper only when an active mission encounter spec exists. Otherwise the existing M3 roadside sandbox remains unchanged.

Mission combat therefore retains:
- M3.3B proficiency,
- M3.3C hand signs / cast timeline / interruptions,
- Items / Tactics,
- targeting UX,
- M3.3A combat telemetry and growth.

Completed mission combat additionally writes victory/defeat back to the active mission encounter.

## No permanent death yet

Defeat currently fails the mission encounter but does not kill or permanently injure Genin. M4.0D adds mission results, resource persistence, rewards, reputation, and injury groundwork while still keeping permadeath disabled.
