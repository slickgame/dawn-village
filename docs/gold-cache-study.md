# Gold chest review and ownership count

New D-rank deployments of **Missing Cat Recovery** and **Medicinal Herb Gathering** use **C · Signature Hunt** for Gold Chests. The route stores version 49 at deployment. Already deployed routes keep their original Gold table, even on a future stop, and saved unopened or opened treasures are never rerolled. Bronze, Silver, chest tiers, key costs, enemy rewards, and packing rules are unchanged.

| Gold outcome | Chance per Gold Chest | Result |
| --- | ---: | --- |
| Unchanged supplies | 70% | Original two- or three-slot supply bundle |
| Shared passive | 10% | Trail Canteen or Weatherproof Cloak (5% each) |
| Route signature | 20% | Calico Scout Hood on Missing Cat Recovery, Silverleaf Hand Wraps on Medicinal Herb Gathering |

The gear roll replaces exactly one randomly chosen supply slot, even if a stack has duplicates. Gold’s preview shows per-item appearance (68% Field Medicine, 68% Concentrated Ration, 9% Smoke Bomb) and keeps uncollected identities masked. The category percentages are conditional on opening a Gold Chest, not on deploying a mission.

For revealed chest equipment, **Armory copies owned** shows the campaign's total copies, including anything already equipped. The pending find and any gear still in the field pack are not counted until credited to the armory by the mission report. The label never appears on consumables or unidentified preview entries.

The disposable Vercel route preview compares **B · Current Playtest** (78% unchanged supply bundle, 12% shared passive, 10% route signature) and **C · Signature Hunt** (70% unchanged supply bundle, 10% shared passive, 20% route signature). In C, Trail Canteen and Weatherproof Cloak are 5% each, and Field Medicine and Concentrated Ration are 68% each with Smoke Bomb at 9%. One gear outcome replaces one supply slot, including when a supply appears as a stack. Potential contents uses the chosen study weights and retains the usual unknown-item masking. Campaign and study share the category, slot-replacement, and appearance calculations, but use separate seed streams. Study parameters never affect campaign saves.

Use `?preview=mission-preparation&step=route&activity=chest&tier=Gold&gold-study=c&loot=gold-signature&state=near-full&bundle=3&contract=herb`.
Choose `gold-study=b` for the control. Existing Gold study links without a balance parameter still use B. Choose `loot=gold-supplies`, `loot=gold-passive`, or `loot=gold-signature` for deterministic fixtures. Choose `contract=cat` for Missing Cat Recovery or `contract=herb` for Medicinal Herb Gathering. Add `bundle=3` for the existing three-slot fixture. The test Canteen starts with one armory copy. All other default Gold previews, without a study fixture, still use the campaign Gold table.

To compare weighted draws, choose `loot=gold-roll` and set `gold-seed=sample-1` (up to 24 letters, numbers, hyphens or underscores). Keep the same seed and contract while switching between B and C to compare the same underlying random draw. This mode draws the usual two- or three-slot supply bundle and replaces one random unit only if the gear roll hits. Named fixtures deliberately force an example and do not measure how often it appears.

For a paired three-slot example, use `contract=cat&loot=gold-roll&gold-seed=sample-131&state=near-full`. The same roll gives Field Medicine, Concentrated Ration, and Weatherproof Cloak under B, or the same two supplies and Calico Scout Hood under C. For the equivalent Herb Gathering example use `contract=herb&gold-seed=sample-92`. These examples were picked to illustrate the difference, not as a random sample of typical drops.

## Tactical Packboard

Gold Chests use the Original C Tactical Packboard after the normal key-opening sequence. The three panels separate newly revealed rewards, the selected carrier's actual ordinary pack slots (six for Genin, eight for the Jōnin), and the rest of the deployed squad's capacity. Two and three distinct item rows fit on a typical desktop. When more rows or a short viewport cause overflow, only the revealed contents list scrolls. Stacked items use one illustrated row with a quantity badge while still taking their actual number of pack slots.

Each revealed item or individual unit in a stack has its own carrier selector. Assign only what you want to take. Give spare space to multiple conscious squadmates or put everything in a single pack if it fits. The packboard shows projected capacity and rejects a drop when the destination has no room. Changing the inspected pack does not change the draft.

Confirmation collects only the selected units and closes the decision. Unassigned loot stays at the chest and is not in the mission rewards or unlock ledger. On the outcome, the receipt lists what each carrier packed and exactly what stayed behind. Collected equipment occupies its assigned ordinary pack until it can be credited to the Dawn Armory. Older saved pending finds without a complete opened-chest receipt can still be resolved on the classic packing screen.

For the three-item playtest, add `bundle=3` to the near-full signature fixture. Each conscious carrier starts with just one free slot. Try assigning all three units to three different squadmates, then try taking only one or two.

For a campaign-odds packing test, open `?preview=mission-preparation&step=route&activity=chest&tier=Gold&bundle=3&state=near-full&contract=cat`. This uses a naturally seeded matching key and a three-slot chest that rolls the route signature. Use `contract=herb` for the other route or add `gold-rules=legacy` to see the same seed on version 48, with Field Medicine, Concentrated Ration, and Smoke Bomb. To compare with the prior one-carrier layout, add `layout=classic`. These overrides exist only in the disposable preview.

## Drag and drop

Take only what you want. Drag a loot illustration to a free inventory slot or onto a conscious squadmate, or choose a carrier with the existing selector. Multi-unit stacks have separate draggable units. Drag inside a pack to swap positions, and drag between packs to hand off ordinary supplies. Dropping on an occupied slot in another pack uses the first free slot, never replaces the item. Dropping an already packed chest item onto the revealed area returns it to the chest. Sealed and equipped items are not exposed in this board, and previously packed armory cargo cannot be transferred. Click a source then a destination for keyboard and touch.

A drop outside all legal chest/pack targets opens an explicit discard warning. Cancel keeps the slot unchanged. A confirmed mark can still be undone. Changes to slot order, handoffs, discards and collections commit together only when confirming the chest. Leaving without changes cancels the draft. A staged handoff does not change squad totals. Placing a unit in a draft pack removes it from Revealed Contents immediately; returning it to the chest restores that unit. Duplicate stacks display only the remaining units. Longer descriptions and selectors keep their own row and the loot list can scroll. Unclaimed chest loot is not a reward. The playtest's optional slot order is reconciled against actual quantities before display. The previous selector and Twin Packboard shortcut remain available with `controls=assign`; `layout=classic` still shows the original packing board.

Add `record=compare` to test all three Field Record directions after opening and resolving the same Gold Chest. **A · Trail Ledger** keeps the chest scene beside a dark illustrated receipt. **B · Sealed Dispatch** frames the outcome as a warm parchment document. **C · Squad Manifest** gives each carrier a portrait card and makes the item assignments prominent. All three separate chest loot left behind from items discarded from packs, record handoffs and the key spend, and include Continue Mission. The older receipt is available with `record=classic`.

Visual standard: [Master Visual Direction & UI Bible](https://docs.google.com/document/d/1TidsLUKg6b80qWD73ETAaK2phbFTJcsXtSiszP0lVyo/edit).


## Ink Chronicle — selected Field Record

Opened Bronze, Silver, and Gold Chests use **F · Ink Chronicle** on campaign routes and in the isolated preview. Bronze uses copper trim, Silver uses cool silver trim, and Gold keeps its approved Gold Chest art direction. A single carrier or left-behind bundle gets a centered illustrated card. Untouched chests and loose keys keep their classic receipt.

Carrier results, loot left in the chest, and items left from packs are separate cards. Handoffs stay in the footer. Record details contains the opener, key balance and ring, shared supply changes, and equipment return note. Continue Mission stays outside the carousel. Open the same fixture with `record=classic` to compare the old receipt for any of the three tiers. No preview override changes loot, campaign saves, or equipment.

When more than one page is available, click and hold the row and drag left or right. The carousel follows the pointer and settles into place on release. You can also use the engraved brass arrows, page markers, or Left/Right and Home/End with the result row focused. The desktop row fits a short receipt without clipping the Left in Chest card. The scene, result deck and Continue Mission fit the visible viewport. Record details opens a separate panel so that reading the key balance and handoff ledger cannot push the footer down. If an unusually long item list needs more room it scrolls within its own card. Deck width adapts to the viewport and respects reduced-motion preferences. The older three-way comparison still opens with `record=compare`. This does not change campaign saves, item rules, or chest odds.

## Locked chest decision

**A · Shrine Seal** is the selected design for the locked chest decision. A clean dusk shrine painting fills the desktop viewport, with the closed chest centered inside an independent painted ring. Gold uses a new closed sprite, and Bronze and Silver keep their tier-specific chest art. The three real key counts are on the left and the deployed squad's current portraits are on the right. The paper labels, etched plates, navy lacquer, and gold action texture are separate from the live text and state. On narrow screens the same controls stack. Open the Shrine Seal badge for mission actions, route information, and details about the isolated loot playtest when applicable.

**Preview contents** opens a read-only list of possible loot and odds with no key spend. Item discovery still controls which names and art appear. **Use [tier] Key** opens the chest and consumes one matching key, even if the squad packs nothing. A missing matching key or conscious opener disables only the opening action. **Leave chest** keeps the chest locked. Key pickups, odds, packing, and receipt rules are unchanged.

### Opening animation

Shrine Seal now continues into the default key-opening animation. The position of the shrine, title, painted ring, and closed chest stays fixed while the matching key approaches, turns and fades. The open gold sprite is fitted to the same base position. Bronze and Silver use their existing open sprites and their own key and glow colors. The Gold Tactical Packboard uses the same open chest and painted ring in its header.

The key is already spent before the animation begins. Skip animation, Escape or reduced motion go straight to the same pending contents. Loading a saved pending chest does not replay the animation. The previous opening art directions can still be compared using `reveal=a`, `reveal=b`, or `reveal=c`.

### Bronze and Silver packing

Both tiers use the Gold Tactical Packboard's creek backdrop, painted seal, parchment banners, brass-edged panels, portrait roster, and inventory grid. The title, open chest sprite, and key-spend line match the actual tier. Select a carried item to mark or unmark that slot. The status shows the projected pack usage, or how many more slots are needed. Marks commit only with **Swap and collect**. **Leave contents** does not alter the pack.

The entire Bronze or Silver bundle still goes to one carrier under the ordinary packing rules. Nothing in this layout enables splitting or changes key costs, loot rates, equipment handling or save data. Use `layout=classic` in the disposable route preview to compare the previous packing screen. Gold's drag-and-drop and split packing are separate.



## Mission Debrief — Mission Ledger

The illustrated Mission Ledger replaces the general return/debrief screens for both D-rank routes. The separately approved finale reports keep their distinct layouts. The three panels show wallet credit, illustrated finds, and squad HP. Journal details retain the pay split, practice gains, medical handoff, and the mission log. Select a squad portrait to inspect its resources, fatigue and recorded medical details. The portrait only flags knockout, hospitalization or an actual documented wound.

Field Finds shows the collected items and any gear actually being carried back. With multiple finds, press and drag left or right, swipe, or use the engraved arrows and keyboard. A single find stays centered without carousel controls. Filing uses the existing campaign settlement and updates the Armory label once. No loot rates or rewards changed.

Try the disposable desktop preview at `?preview=mission-preparation&step=route&activity=debrief&contract=herb`. Use `contract=cat` for Missing Cat Recovery, `finds=one` for the single-find display or `debrief=classic` to compare the prior layout.

The Mission Ledger's decorative pass adds illustrated ryō, a debrief-only
Silverleaf Hand Wraps image, scalable riveted brass frames, and a dry-brush
vermilion footer. The brass frame is a nine-slice so the corner fittings
retain their proportions on cards and on narrower buttons. The approved game
portraits, accessible HTML text, HP, condition flags, and loot data stay live
and are not painted into any art asset.

The matching pass keeps the approved 1672 × 941 desktop proportions and an
illustration-only recreation of the header and outcome stamp. Squad Condition
uses the existing Genin and Jōnin condition portraits and normal roster order.
Secondary navigation and payout details are in Mission Journal. The Contract Pay
panel shows the amount without a pre-filing wallet caption. Totals, outcome words,
character names, HP, and controls remain live.

For a disposable stress test, add `debrief=stress` to the Mission Ledger
preview URL. It opens a report with eight finds, distinct low-HP, knockout and
battle-wound examples, and real report filing. Add `viewport=compact` for the
same case in a 1024 × 600 desktop viewport. This fixture never writes to a
campaign save or changes reward tables.

The wider dot rail keeps eight find markers visible on desktop. On compact
layouts, smaller markers and a fixed position counter leave room for both arrows.
