# Charted combat foundation

This pass is about interaction correctness. Character stats, jutsu numbers,
enemy layouts and turn timing are unchanged.

## Move, inspect, act

- Show the active ally by name on the battlefield. When not aiming a
  command, show the tiles that unit can reach.
- Choose a highlighted tile to preview the unit on it. Confirm reserves
  movement for this turn without ending it. Undo restores the origin and the
  movement allowance. The origin tile also undoes the route in movement mode.
- Inspect and select commands from the proposed tile. An unconfirmed move
  cannot be combined with an action. Once confirmed, movement remains
  reversible until a command is used.
- The reversible preview does not survey new terrain, expose new enemies,
  apply traps or write a moved position into the checkpoint. Actual movement
  resolves on the next command. If an unseen obstruction or a snare stops
  the move, the selected command is not spent. A valid action clears Undo.
  Existing forced-movement and action-specific movement are separate from
  ordinary movement. Reloading an uncommitted draft restores the last
  committed position.

## Terrain

| Tile | Handling |
| --- | --- |
| Low rocks | Traversable, using the existing ranged cover penalty |
| Tree or solid barrier | Blocks walking, line of sight and forced movement |
| Wire snare | Stops movement and applies the existing hit |
| Shallow water | Traversable, without a new Wet, Slow or damage rule |
| Rear mist | Opt-in on the Hoshino field preset. Spend the Hide tactic while standing inside. Leaving or attacking breaks concealment. No built-in ambush bonus. |

Encounter specs may supply tile overrides in `chartedTerrain`. The field
preset accepts `chartedRearMist` for two tiles behind its default deployment.
A scenario can keep the flag off. The limited dojo preset ignores rear mist.
Known terrain uses readable labels and six dedicated sprites. Concealed
tiles retain the prior scouting rules. The stone/timber barrier sprite is
distinct from the dojo's existing pillar.

There is no need to rebalance jutsu for this pass. Recheck which moves still
depend on front/mid/back bands before enabling them broadly on the grid.
Prioritize self-positioning and escape techniques, placed barriers/traps,
and persistent effects such as smoke and elemental zones. Adapt placement,
pathing, line of sight and duration before adjusting damage or cost.

## Verified

Run the charted battlefield and charted combat test suites. The browser
checks cover move preview, confirm, range changes, undo, post-action locking,
reload, mobile layout, snare interception, six terrain sprites and rear
mist. New tree, water and rear-mist layouts were exercised in an isolated
review map, not enabled in the existing authored encounter.
