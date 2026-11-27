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
