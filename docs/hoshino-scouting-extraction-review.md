# Hoshino scouting and courier-extraction review

The charted-combat review stays ahead of Mission Preparation. The current pass
checks the existing roadblock and proposes a separate objective encounter. It
does not replace Lantern Road Patrol’s opening, add a new encounter, or change
sight, technique, item, combination, enemy, or save rules.

## Matched Hoshino practice

Replay the same mission-backed opener at [with Chakra Pulse][with] or
[without Chakra Pulse][without]. Use **Practice Guide** to switch versions or
**Reset Practice** for a fresh copy of the checkpoint. Neither version reads or
writes a campaign slot. The normal campaign continues to use its existing rules.

Run `node scripts/measure-hoshino-scouting.mjs 48` from the project root.
The harness uses the real roadblock reached through Lantern Road Patrol.
It runs 48 matched RNG seeds per approach and profile, 384 opening replays
total. Match route, squad, positions, gauge, stats, equipment and resources.
Use one allied unit activation as a turn. A contact is a living, targetable
enemy visible to the squad. A legal shot is a direct damaging attack that
can reach a fighter instead of cover. An attack committed is separate from
an available shot and need not hit.

| Opener | First actionable contact | First legal attack | First committed attack |
| --- | --- | --- | --- |
| B9 → B6, either arm | Turn 1, all 48 in each arm | Turn 1, all 48 | Turn 1, all 48 |
| B9 → B8, Guard without Pulse | Turn 2, all 48 | Turn 3, all 48 | Turn 3 in 39 of 48, otherwise turn 5 |
| B9 → B8, Chakra Pulse | Turn 1 in 29 of 48, otherwise turn 2 | Turn 3, all 48 | Turn 3 in 40 of 48, otherwise turn 5 |

In the B8 comparison, all 29 early contacts were exact shared Trail Runner
positions before the scout’s first turn. Pulse used 6 Chakra and one action.
The public pair uses the alternate Perception 85 creator requirement to add
active Scan without passive Sense, and the B6 policy attacks instead of scanning
when it already has a clear shot. As a sensitivity check at Perception 80,
full Sensory Arts identified the scout before the first player turn and enabled
a turn-one shot at that scout in 39 of 48 runs for each approach. The matched
no-specialty arms first had a direct shot at the scout on turn three.

Keep sight, ranges and recovery unchanged for this pass. The tested routes
show a reason to scout while keeping an ordinary opening viable. This is a
local opening test with two scripted approach policies, not a win-rate study
or a claim about every squad, approach, or charted encounter.

## Courier extraction candidates — Concept A approved

Lantern Run was selected. See the [implemented encounter and playtest](lantern-run-escort.md).
The comparison below is retained as design history. B and C were not built.

All three use the existing combat shell, a compact two-step objective pin, and
normal survey and detection. Secure the courier from an adjacent tile, bring the
carrier to an exit, then explicitly extract. Securing alone does not pay out.
Extraction can finish the battle with enemies standing. If a carrier falls, an
ally can recover the courier. If the squad clears the enemies first, the courier
can still be extracted. Retreat or squad defeat before extraction does not count
as mission success. Any optional recovery, actor credit, and injuries belong in
the normal debrief, settled only once. These are candidate rules for review.

| Concept | Board and route | Tactical question | Gear or team follow-up |
| --- | --- | --- | --- |
| A · Lantern Run (recommended) | 4 × 12 road. Reach the courier at D7 and bring them back to B11. | Stay behind cover or take the shorter exposed return while an ally draws attention? | Start with existing moves. Consider one tile-based Smoke Screen only if the retreat needs a clearer cover option. |
| B · Last Ferry Out | 4 × 12 river approach. Reach the courier at C7 and escort them north to the ferry at B3. | Interrupt the cast aimed at the causeway, use the cover bay, or commit to crossing? | Start with current Wind Blade and Shoulder Check. Adapt a packed disruption tool only if an actual gap remains. |
| C · Reedbank Fork | 6 × 12 approach. Reach the courier at D7, then choose screened A10 or exposed F4. | Which exit fits the squad’s position and remaining resources, and is an optional dispatch worth the risk? | Start with an existing authored snare and supported push or pull. Consider one map-native paired follow-up only if the route test needs it. |

The approved sequence is to play Lantern Run with ordinary gear, then address
only the specific gear or team interaction the fight needs. Do not require
Sensory Arts, a specific item, or a combo to extract. Resume Equipment & Supplies
and Review & Deploy after this combat pass.

[with]: https://dawn-village-playtest.vercel.app/?preview=combat&scenario=scouting-sensory
[without]: https://dawn-village-playtest.vercel.app/?preview=combat&scenario=scouting-no-sensory
