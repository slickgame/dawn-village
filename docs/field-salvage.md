# Field Salvage
The physical reward from a mutant-cat or Nao victory gets a dedicated post-battle packing screen. It is shown when returning from combat, before stabilizing and transporting the calico or before harvesting the silverleaf. It does not replace the battle result or either mission's filed report.

Pack opens the same squad inventory board used by Gold Chests. Assign finds by dragging, or pick up an item and choose a slot or squadmate by click or keyboard. There are no carrier dropdowns on this board. Players can drag individual rewards into available ordinary slots, split them between conscious squadmates, reorder packs, hand off consumables, or mark existing supplies for discard. Dragging a stacked reward’s artwork moves one copy. The remaining count stays visible until the last copy is assigned, and returning a copy restores the row. Unassigned finds are left at the encounter site. Both encounters keep the reviewed plan uncommitted until Continue Mission. Pack, Use packing plan, and Leave all use the same flow. Back to salvage never applies edits made on the current board. No save migration, new loot roll, items, pay changes, or modified insight chance are part of this UI change. Mutant Cat Form insight does not enter a pack and is unchanged. Non-victory finds and chests keep their existing screens.

Containment keeps the moonlit yard from the following handoff. The calico rests with closed eyes and her chin on her paws in this scene, beside a standalone open carrier, without a handler on screen. Both use separate transparent cel-shaded cutouts. The canvas First Aid Kit follows the Field Salvage concept and is scoped to this screen, as are the other physical cat-victory reward cutouts. The handoff keeps its established awakened pose. Nao's existing silverleaf scene and reward illustrations are unchanged. Her seated pose was checked against her established in-game portrait for hair, costume and silhouette. The screen uses the approved navy, parchment, brass, and vermilion direction from the [Master Visual Direction & UI Bible](https://docs.google.com/document/d/1TidsLUKg6b80qWD73ETAaK2phbFTJcsXtSiszP0lVyo/edit).

The Calico and Nao share the desktop stage from the approved 1672 × 941 concept. Horizontal anchors fill the viewport, while vertical anchors compress together on wide displays. The scene extends behind the 60/40 reward card and the gold footer overlaps the stage rail. The canvas kit, four-rivet panel face, navy button face, brush paper, source plaque, red stamp, ink clouds, and engraved gold button are separate images with transparent edges. All labels remain live type. Open mission controls via the Battle Resolved stamp. The carrier list is outside the reward card, leaving the illustrated find, source and two choices in the foreground. Narrow viewports stack the scene, reward card, and action.

## Adding an encounter

Add a scene entry in `src/fieldSalvage.js` with the mission-state key and stage, encounter and victory-receipt suffixes, backdrop and alt text, source, and post-battle copy. Optional layered subject and prop sprites default to the full-width composition. Use `framing: 'art-left'` for a precomposed character and background like Nao’s image. Only opt into custom reward art when an encounter needs it. The component and CSS own the frame, responsive placement, carousel, inventory, and confirmation, so a new scene does not need its own screen.

## Interactive comparisons
Open `?preview=mission-preparation&step=route&activity=salvage&contract=cat` or use `contract=herb`. Add `salvage=classic` for an unchanged generic packing screen with the same find. Add `state=full` for full packs. The isolated fixtures enter the ordinary finale and pass a victory report through the campaign handler. The finds come from normal seeded rewards.

Add `salvage=bundle` to either encounter preview to browse three distinct finds. This isolated sample adds supplies after the ordinary victory reward. Campaign tables and receipts are unchanged. Multi-item rewards keep one artwork and count per slide, with drag/swipe, arrow buttons, and keyboard navigation. Repeated units of one item stay together on a single slide. Browsing is read-only. Choose the items to take in Squad Inventory, not on the carousel. Add `viewport=wide` to inspect the layout at the wide desktop aspect ratio.

## Encounter bundle study

Add `salvage-study=a`, `b`, or `c` to the Calico or Nao preview link. Each deterministic study option replaces the one physical victory find already generated in the disposable preview. Nothing is added to the campaign tables, technique-insight odds, pay, or completion rewards. The inventory labels the active study case as playtest only.

| Case | Calico | Nao | What to test |
| --- | --- | --- | --- |
| A · Field Pair | First Aid Kit ×1 + Smoke Bomb ×1 | Stabilizing Salve ×1 + Field Medicine ×1 | Two thematic finds force a split with one free slot per ninja. |
| B · Stocked Kit | First Aid Kit ×1 + Chakra Ration ×2 | Stabilizing Salve ×1 + Concentrated Ration ×2 | Three slots. Move the stack one copy at a time, split it, or leave part behind. |
| C · Quick Recovery | Smoke Bomb ×1 | Field Medicine ×1 | One slot. Check whether a lean reward is distinctive enough. |

Use `state=near-full` to give each deployed ninja one free slot. Leave the study parameter off to view the unchanged seeded control.
