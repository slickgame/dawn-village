# Map First combat HUD

Approved Concept C is the presentation for charted encounters. It leaves legacy
band combat intact. Use the existing map art, actor art, terrain sprites and
actual technique availability. Hoshino and the dojo use the same HUD but
retain different map sizes, camera behavior and rules.

- The desktop grid takes the main area, the projected timeline runs vertically
  on the right, and Move, Techniques, Items and Tactics anchor the lower-left
  side. Small touch screens use a compact Now/Next strip with the full sequence
  in a dialog, and the same commands in a horizontal row beneath the map.
- Survey/Arena opens the context panel without permanently taking map space.
  Center, zoom, edge navigation, dragging, hardware-keyboard navigation, actor
  equipment, command details and the battle log remain available.
- Mint marks the active actor and available movement. A visible aimed opponent
  uses warm coral. Existing concealment, unsurveyed and displacement cues
  remain on the board. The artwork never conveys hidden facts.
- Selecting a tile or command is an inspection step in charted battles.
  Confirm move reserves movement, while Undo or the turn's original tile can
  refund it before action commitment. For area targeting the original tile
  remains aimable and the explicit Undo button handles refunds. Confirm Action
  is the sole main commit control. Numerical balance is unchanged.
- Generated WebP art in public/images/ui/map-first/ is decorative. Live labels
  and hit areas are rendered independently. The art brief used the approved
  concept as the style reference for textless sumi ink panels, an ivory glyph
  sheet, sparse maple foregrounds and a cold slate crossing texture. The in-game
  review led to a second backdrop pass and spacing/contrast fixes, not a
  change to the approved layout.

Next iteration: compact distant timeline events, clarify cast milestones and
distinguish acting from upcoming fighters. Explore favorites and a predictable
technique browser for larger repertoires without changing what a ninja knows.

## Default visual direction

Carry the approved Map First visual language onto new screens. Use painted ink
surfaces, worn slate, parchment-colored type, mint focus, and sparse clay-red
commit controls. Reuse these motifs without forcing every screen into a combat
layout. Review earlier screens case by case rather than reskinning them as a
batch.

## Descending order and practice

The visible timetable is read from bottom to top. Now stays at the bottom and
the next visible event sits directly above it. A projected release is purple
with a dashed edge. A pending release is amber-labelled and solid after the
cast is committed. Full Order uses the same sequence, as does the compact
phone strip. Concealed opponents still do not appear until known.

The public campaign build also supports /?preview=combat. It opens an
in-memory practice encounter assembled from game data. Players can move, undo,
aim, commit, or use Reset Practice without opening a campaign or writing to a
save. The normal title page is unchanged. This route is also the test surface
for the next technique-navigation pass.

## Combined repertoire

Techniques opens to Favorites. Browse All has its own All and learned-discipline
tabs and six-card pages. The pin button is separate from the action button.
Campaign pins are stored as local preferences per campaign seed and fighter.
Practice pins are temporary and reset with the encounter. Empty Favorites are
allowed and do not restrict available actions.

Browsing does not change the selected action, target, tile aim, or turn order.
The fixed folio shows live cost, range or target type, damage and hit chance
when available, plus descriptions and the existing specialized controls. Range
numbers use charted combat rules, not artwork or sample values. Legacy combat
and the Items and Tactics lists keep their existing controls.

## Folio and aim comparison

The selected technique uses the Field Folio treatment from concept B: always
show Cost, Range or Target, Est. Damage, and Hit chance in a fixed fact row, then
the actual description. Missing estimates use a dash. Area damage and hit
chance aren't presented as a single roll. Supplemental effects and cooldowns
remain available underneath.

Cards compare against the held public unit or aimed tile. Distance and line of
sight come from the normal charted rules and the same previewed position as the
map. Area techniques check scouted aim cells and keep the tile-targeting cue.
Blocked comparisons do not spend an action or disable choosing a different
target, but invalid confirmation remains gated. Hidden units do not get
comparison hints and general availability reasons keep priority.

Aimed charted area attacks show per-enemy on-hit damage ranges and hit chances
for visible recipients. They share the area resolver’s target cap and order,
and the direct preview’s damage and accuracy math. Forecasts use current
conditions, exclude critical hits, and never count concealed or detected-only
fighters. Moving the aim updates the table. The combat preview has a separate
two-target area scenario at `?preview=combat&scenario=area`.

Area forecast rows have small factor chips when a supported effect changes the
displayed result. Damage chips compare the same enemy with one effect removed
(Guard, barriers, Defense Up/Down, Wet, or an elemental barrier matchup).
Agility compares the same enemy using the visible aim target's Agility, with
other inputs fixed. These are independent comparisons, not additive bonuses.
No chip means none of the supported comparisons changed the displayed value.

For a single-target attack, the folio places each applicable damage factor
directly beneath the estimate. The chip shows the damage range for the same
enemy with only that effect removed. Both ranges are visible on
touch screens. Changing the held target recalculates the comparison before
the player commits the action.

Open `?preview=combat&scenario=defenses` to start with Ren's Wind Blade aimed
at the guarding Bruiser on B5. The Trickster on B6 has a 20-point Barrier.
Reset Practice restores both defenses and the opening aim.

## Technique reach during movement

Choosing a destination previews the fighter there. With a technique selected,
the map marks the projected origin and outlines its known reach. Direct attacks
mark eligible opponents; area techniques outline known aim tiles and show the
effect area when aimed. Ally and self techniques mark their eligible recipients.
Reach uses the squad's existing survey and contacts, so moving provisionally
does not scout new terrain or reveal enemies.

Select Move to try another destination. A held enemy stays selected for direct
attacks, letting the player compare its forecast across positions. Confirm Move
reserves the destination, then Confirm Action commits the action. Undo Move
returns to the starting tile until the player acts.

Open `?preview=combat&scenario=reach` to start with a provisional move from B9
to B7 and Straight Punch aimed at B6. Try B8, switch to Wind Blade, or undo.

## Cover and field interactions

Trees, boulders, and barriers occupy their tiles. An intervening obstacle takes
the damage from a direct tangible attack. The map marks the obstacle, and the
folio shows its tile, HP, and projected damage. A fighter can also target known
cover directly. Destroying it opens the tile and clears its obstruction.
Piercing attacks can pass through cover. Visual genjutsu still needs sight,
while auditory genjutsu can reach a target behind a barrier. A blocked sight
line identifies the responsible obstacle when the squad has surveyed it.

Toggle Inspect and select a tile to examine its terrain, cover HP, hazards,
occupants, or item requirements. Leave Inspect with the same button or Escape
to resume the previous command and aim.

At Hoshino Crossing, stand on loose items and select their field action to
collect them. Open chests and evacuate civilians from an adjacent tile. Field
interactions preserve the acting ninja's turn. Confirm a provisional move
before interacting. Once the ninja collects or evacuates, that move is final.
Tool pouches and first aid kits go into the ninja's carried supplies. The
mission report records recovered items, rescues, and treasure.

Open `?preview=combat&scenario=field` to test the Hoshino roadblock directly.
Ren starts on the B9 purse with Wind Blade aimed through the C6 barrier.
The Bronze key at A8 opens the chest at A9.

The field-objective tracker shows the patrol dispatch and stranded courier
throughout Hoshino combat. Recovering the dispatch or evacuating the courier
checks off that objective immediately. Collecting optional loot does not
advance either one.

In Inspect, each subject on a selected tile has its own information button.
For example, the purse, the fighter standing over it, and the ground beneath
them can each be examined. Closing the information window returns to the
same inspection. A visible enemy shows its name and HP. A sensory contact
outside direct sight remains anonymous. To read a visible enemy in field
practice, choose Tactics → Analyze and target that enemy, then inspect it
again. Trained Analyze records a chakra band and current observations.
Cast Read can identify properties of an interruptible cast while its mark
is active. Neither opening Inspect nor reading an information window spends
an action.

Visible enemies open the Seal Archive. The portrait and current HP sit
above two hanging reports. Expand Analyze to review that fighter’s recorded
strengths, techniques and trained observations. Expand Cast Read to inspect
an interruptible cast while the mark is active. Each report explains how
to reveal it when it is sealed.

Field objects, terrain and unidentified contacts use the low Sensory Seal.
A detected contact has its own anonymous illustration. Closing inspection
returns to the same subject’s information button.

Open `?preview=combat&scenario=inspect` to start with the Roadside Trickster’s
seal open at B6. Reset Practice restores the unexamined enemy and opens its
seal again.

When a successful Analyze or Cast Read reveals a finding, opening that
enemy's seal marks the newly learned rows with **New** and briefly splits
the corresponding ink stamp. Reduced motion shows the split stamp immediately.
Opening the same record again keeps the findings and their source visible.
The marker belongs to the specific enemy and observation. Ordinary cast
countdown changes do not mark the cast as newly discovered.

Open `?preview=combat&scenario=findings` to inspect a Trickster that Ren has
already analyzed while its Wind Cutter cast is interruptible. Close the seal
and reopen the fighter's information to compare the first and later views.
Reset Practice repeats the demonstration.

Inspect an ally to see their rank, specialty, known affinity, discipline
scores or roster grades, and current equipment. Choose **View full profile**
to open the ally’s Overview, Techniques and Equipment pages. Tool counts
reflect what the ally has left in this battle. The direct practice link
`?preview=combat&scenario=ally` opens Ren’s full profile.

Use **Preview range** on a recorded technique in Analyze or a named active
cast in Cast Read. For an ally, open a technique in the full profile.
The map marks the inspected fighter’s origin and the technique’s reach
through surveyed terrain. You can pan and zoom during this read-only view.
**Back to report** or Escape restores the report at the same technique.
Opening and closing the preview does not change the turn or a move draft.

Turn Order includes a **Range** shortcut for pending enemy casts that an
active Cast Read has identified. On a phone, look beside the next cast
or open **Full Order** for later entries. **Back to turn order** or Escape
returns focus to the same cast. The full list reopens when it was the
starting point. To try it directly, open `?preview=combat&scenario=cast`.

A named Cast Read can also mark a pending cast’s locked fighter or aim tile.
The aim marker is distinct from the general range. Area casts show their
potential footprint through surveyed terrain. The readout shows the remaining
timeline steps. The forecast updates with positions and cover as the battle
changes. Practice area aim at `?preview=combat&scenario=cast-area`.

The **Interrupt forecast** compares the acting ninja’s eligible techniques
against that same identified cast. Open it to see reach, hand-sign timing,
and conditional interrupt chances where the combat rules support them.
The forecast also uses a pending move’s projected tile. It leaves the
technique selection, movement draft, and combat clock in place.
Open `?preview=combat&scenario=interrupt` to compare an immediate attack
with an out-of-range strike and an area technique that would resolve late.

Select a technique in the forecast to trace its attack line or see the
suggested aim and potential effect area. A short line ends at the technique’s
range limit or known cover. Paths stop at the boundary of surveyed terrain.
Select the same technique again or choose **Clear highlight** to remove the
guide. The highlighted technique does not replace the selected combat command.

For blocked or out-of-range techniques, tiles marked **Opens line** show
where the acting ninja can reach the caster and still attempt the interrupt
before release. Each safe tile shows the extra recovery points for taking
that route. Movement adds five points per tile actually traveled, applied
to the next-turn refill when your turn ends. These are neither seconds
nor added hand-sign steps. Select a tile to trace the numbered gold movement trail
and compare the cyan attack line and odds. **Projected turn order** shows
which visible fighters gain a turn before the acting ninja's next turn
because of the movement alone. It compares scheduled turns, not cast
releases, and does not simulate hits or future decisions. The live turn
order stays in place. All guide steps come from the
normal movement planner and stay on surveyed tiles. A known snare or fire
that would stop the move is marked **Stops move**. Inspect it to see its
landing damage and why the queued interrupt would not fire. **Back to
current tile** returns to the original line. This is a comparison only and
leaves any actual move draft untouched.
Use **Stage this move** on a safe comparison to leave the forecast and open
the usual unconfirmed move preview at that destination. It replaces only
an unconfirmed move draft and keeps the selected technique and target.
The movement-only turn-order note stays by **Confirm move** for this draft
and after confirmation, until you undo or act. It is recalculated from
the current turn rather than saved with the move.
**Confirm move** holds the new position for this turn without ending it.
**Undo move** returns to the turn's starting position before acting.
Undoing a forecast-staged move exposes **Return to forecast** beside the
movement controls. It reopens the same pending cast and highlights the
same technique from the current position. The options are recalculated and
no comparison tile is selected. **Back to battlefield** and Escape return
to the shortcut. Ordinary moves do not create it. The shortcut expires when
you stage a new move, act, or the original forecast is no longer current.
Try the rock cover example at `?preview=combat&scenario=interrupt-cover`.
B10 leaves the visible order unchanged, while B11 puts an additional Ren
turn before Aya in the projection.
Compare a snare and a safe detour at `?preview=combat&scenario=interrupt-hazard`.

Standalone Combat Menu Practice is isolated from campaign saves and
progression, including when the fight ends. Contact weapon arts such as
Crosscut display a melee effect, while thrown weapons keep their projectile
animation. Neither change alters technique resolution.

See the [Hoshino scouting and courier-extraction review](hoshino-scouting-extraction-review.md)
for the matched campaign opener and the three subsequent encounter concepts.
The extraction concepts are pending approval and do not change this battlefield.
