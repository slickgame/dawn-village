# Wayside Cache equipment

On newly deployed Missing Cat Recovery and Medicinal Herb Gathering routes, Silver Chests have a 25% chance to include a pair of Trail Boots alongside the normal contents. Key and chest tiers, route weights, and the existing supply draws are unchanged. Version-45 and older deployed routes retain their original treasure rolls and saved contents.

The matching Silver Key is spent when the chest opens. One conscious squad member carries the whole bundle, swaps items to make space, or leaves the contents behind. The boots use one ordinary pack slot, are not a consumable, and cannot be equipped in the field. The carrier can leave them behind during a later packing decision. Like other carried finds, gear still in the pack is kept if the squad withdraws and returns. Filing the report adds it once to the shared Feet Armory. Trail Boots use the existing footwear art and give +2 Vitality and +1 Resolve while equipped.

Run `node --test scripts/test-cache-equipment.mjs` to verify seeded drops, older routes, key use, packing and swapping, save/reload, both return paths, and equipping the recovered copy.
