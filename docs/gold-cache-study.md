# Gold chest review and ownership count

The campaign Gold table still rolls only supplies. Bronze and Silver pilot rates, key behavior, and enemy rewards are unchanged.

For revealed chest equipment, **Armory copies owned** shows the campaign's total copies, including anything already equipped. The pending find and any gear still in the field pack are not counted until credited to the armory by the mission report. The label never appears on consumables or unidentified preview entries.

The disposable Vercel route preview uses a proposed **78% unchanged supply bundle, 12% shared passive, 10% route signature** split. One gear outcome replaces one supply slot, including when a supply appears as a stack. Shared passives have 6% each. Potential contents uses the study weights and retains the usual unknown-item masking. The project’s campaign Gold sampler never imports the study.

Use `?preview=mission-preparation&step=route&activity=chest&tier=Gold&loot=gold-signature&state=near-full&contract=herb`.
Choose `loot=gold-supplies`, `loot=gold-passive`, or `loot=gold-signature` for deterministic fixtures. Choose `contract=cat` for Missing Cat Recovery or `contract=herb` for Medicinal Herb Gathering. Add `bundle=3` for the existing three-slot base bundle. The test Canteen starts with one armory copy. All other default Gold previews, without a study fixture, still use the campaign Gold table.

## Tactical Packboard preview

Gold Chest route previews now use the Original C Tactical Packboard after the normal key-opening sequence. The three panels separate newly revealed rewards, the selected carrier's actual ordinary pack slots (six for Genin, eight for the Jōnin), and the rest of the deployed squad's capacity. Two and three distinct item rows fit on a typical desktop. When more rows or a short viewport cause overflow, only the revealed contents list scrolls. Stacked items use one illustrated row with a quantity badge while still taking their actual number of pack slots.

Each revealed item or individual unit in a stack has its own carrier selector. Assign only what you want to take. Give spare space to multiple conscious squadmates or put everything in a single pack if it fits. The packboard shows per-carrier assignments and projected capacity. An overfull draft blocks confirmation until you reassign loot, transfer ordinary carried supplies to another squadmate, or mark carried items to leave behind. Changing the inspected pack does not change the draft. Reducing an allocation clears unnecessary Leave marks.

Confirmation collects only the selected units and closes the decision. Unassigned loot stays at the chest and is not in the mission rewards or unlock ledger. On the outcome, the receipt lists what each carrier packed and exactly what stayed behind. Collected equipment occupies its assigned ordinary pack until it can be credited to the Dawn Armory. The preview does not change odds, campaign saves, or the classic packing flow.

For the three-item playtest, add `bundle=3` to the near-full signature fixture. Each conscious carrier starts with just one free slot. Try assigning all three units to three different squadmates, then try taking only one or two.

To compare with the prior loot-packing layout, add `layout=classic`. The classic layout is unmodified.
