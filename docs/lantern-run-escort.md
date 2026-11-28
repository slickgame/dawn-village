# Lantern Run — approved Concept A

Lantern Run is a separate optional D-rank follow-up to the filed Lantern Road
Patrol. The original Hoshino roadblock and matched scouting practices are
unchanged. In a campaign, take Lantern Run from the Mission Board after the
patrol report, depart, then approach the courier’s position at Hoshino.

The [interactive practice encounter](https://dawn-village-playtest.vercel.app/?preview=combat&scenario=lantern-run)
uses the same authored contract and battle through a disposable mission ledger.
Reset and exit do not write campaign progress, rewards, resources or injuries.

## Escort rules

- Reach an open tile next to the courier with an eligible squad shinobi. Confirm
  the move and choose **Secure courier**. Securing or recovering uses that
  shinobi’s action. A move or attack forecast does not change the courier’s
  committed state.
- Move the carrier south on later turns. The briefing and compact tracker
  name the two objectives. The map marks known objective objects individually,
  with no suggested route, route toggle, or preferred tiles. Normal legal-move
  highlights, fog, cover and player-selected move previews remain in place.
- Stand on the lantern exit, confirm the move and choose **Extract courier**. Extraction
  ends the encounter even when enemies are still standing. Defeating every
  opponent does not skip the escort. A fallen carrier drops the courier so
  another conscious squad shinobi can recover them.
- Campaign checkpoints retain the committed carrier and location. On success,
  the report names the extracting shinobi and the base 425 ryō reward can be
  filed once. The contract cannot be filed as a success just for clearing the map.

## Visual implementation

The revised desktop screen uses the close standard Hoshino battle layout,
with larger board sprites, standard camera controls, the compact header tracker,
and the live bottom-up turn order. New Lantern Run battles extend the same
four-column map to sixteen rows. The courier remains at D7 and the lantern
exit moves to B15, with additional cover and usable choices around it. The fourth
art section fills the new stretch without stretching the other panels.
Older active specs and battle checkpoints keep 12 rows and the B11 exit.

- `public/images/battlefields/lantern-run-exit.webp` — original extracted
  lantern prop, painted cel-shaded wood, aged brass and amber rice paper.
- `public/images/battlefields/lantern-run-filigree.webp` — original brass
  center-divider motif, scaled for desktop and smaller views.
- `public/images/battlefields/lantern-run-lower-road.webp` — painted dusk-road
  segment for the four new rows, matching Hoshino's dirt, stones and foliage.

No new item, passive scouting requirement, terrain effect, or formation combo
is added. Two unmarked routes through the extended board were tested with
ordinary gear and Guard, and both can finish with enemies still alive. A
legacy checkpoint was also resumed and extracted at its original exit.

Equipment & Supplies is the next separate review, followed by Review & Deploy.
