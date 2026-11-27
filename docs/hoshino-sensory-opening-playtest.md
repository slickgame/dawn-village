# Hoshino Crossing — matched opening playtest

The Sparring Dojo preset now assigns two movement tiles to newly created
battles. Explicit two- and three-tile overrides are still honored. An existing
checkpoint retains its stored range, or the original three-tile fallback if it
predates the stored value. Hoshino Crossing retains three tiles.

## Opening comparison

Start from the same playable Hoshino Crossing roadblock checkpoint with Ren at
B9, hidden Trail Runner at B4 and Hired Shinobi at C4. Keep the units, stats,
terrain and action gauge unchanged. For the scan arm, add only the canonical
Chakra Pulse: Scan action to Ren's combat action list in the test checkpoint.
This probes access to the active scan, not the separately learned passive
Basic Chakra Sense. Both arms move Ren from B9 to B6. Without the scan, Ren
opens with Wind Blade on Hired Shinobi. In the scan arm, Ren spends the opening
action scanning. Later allies may reposition to use a legal direct attack on
the scout if visible.

| Measure | No scan | Open with Chakra Pulse |
| --- | --- | --- |
| First legal direct target | Allied turn 1, Hired Shinobi | Allied turn 1, Hired Shinobi |
| Scout confirmed before its first action | 0 of 24 | 17 of 24 |
| First damaging attack attempt against either opponent | Allied turn 1 | Allied turn 2 |
| First legal direct attack on Trail Runner | Allied turn 2 | Allied turn 2 |

The 24 matched runs per arm used varied deterministic random seeds on the
same checkpoint. A browser run in each arm verified the selected attack,
concealment and the shared scan report. Trail Runner attacked and gave away
its position after Ren's first action in every tested opening. Scan therefore
provided early intel when it confirmed, but did not buy a firing window
against the scout in this specific encounter opening.

Before tuning scan range or sight, compare an encounter where the concealed
opponent holds position or repositions without attacking. That isolates the
situations where a timely scan can change the squad's next tactical choice.
