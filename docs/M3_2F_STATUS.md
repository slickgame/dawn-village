# M3.2F — Tactics & Bingo Book Status

## Implemented Tactics
The third top-level combat command now has a more distinct purpose. Universal battlefield decisions live under **Tactics** rather than being mixed into learned jutsu.

Current actions:

- **Guard** — self-defense using the existing guard behavior.
- **Wait** — pass the turn and recover a small amount of Chakra.
- **Charge Chakra** — universal deliberate Chakra recovery; currently +10 Chakra as a prototype value.
- **Protect** — target a conscious squadmate and give them cover against the next clean hit. Protect cannot target the acting ninja; self-defense remains Guard.
- **Analyze** — spend the turn studying one enemy, immediately exposing its combat profile and recording that enemy type in the persistent Bingo Book.
- **Flee** remains visible but disabled until mission consequences, retreat checks, and failure-state rules exist.

Learned defensive jutsu remain in their natural **Fight** category. Tactics represents tactical decisions, not a catch-all Defense tab.

## Bingo Book
`src/bingoBook.js` adds a persistent intelligence layer stored on the run as `run.bingoBook.entries`.

Analyze records a profile keyed to the **enemy type**, not the temporary combat-instance id. A stored profile currently contains:

- enemy name / role
- elemental affinity
- strongest attributes
- strongest combat disciplines
- known combat techniques
- recorded equipment
- number of analyses

A new **Bingo Book** launcher opens a player-facing record viewer.

When an identical enemy type appears in a future encounter, its stored profile is loaded automatically. The battlefield marks it as a known profile and the enemy's analyzed affinity is treated as known for elemental previews rather than returning to an unknown read.

Re-analyzing an already known enemy refreshes/merges its record instead of creating a duplicate entry.

## Persistence boundary
M3 battle damage, injuries, item depletion, and projectile depletion remain non-persistent. **Bingo Book knowledge is intentionally persistent now**, because the point of field analysis is to build long-term player knowledge across encounters.

## Deferred / future expansion
- partial or uncertain analysis based on Perception / circumstances
- multi-stage intelligence quality rather than one full prototype scan
- observations learned merely by watching an enemy use a technique
- named missing-nin / boss Bingo Book entries with bounty/rank/history data
- village intelligence reports, NPC informants, interrogation, quests, and purchased information
- Analyze bonuses from Sensory Arts / Perception-focused builds
- Assist / formation bonuses after a fuller positioning system exists
- real retreat/Flee resolution

## Likely next pass
After validating the current combat architecture, the next major step should begin moving from sandbox-only combat toward **persistent mission combat results** so technique-use counters, jutsu proficiency, supplies, injuries, and mission consequences can finally write back to the run.
