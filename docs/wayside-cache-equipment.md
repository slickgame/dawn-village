# Wayside Cache equipment

On newly deployed Missing Cat Recovery and Medicinal Herb Gathering routes, Silver Chests have a 25% chance to include a pair of Trail Boots alongside the normal contents. Key and chest tiers, route weights, and the existing supply draws are unchanged. Version-45 and older deployed routes retain their original treasure rolls and saved contents.

The matching Silver Key is spent when the chest opens. One conscious squad member carries the whole bundle, swaps items to make space, or leaves the contents behind. The boots use one ordinary pack slot, are not a consumable, and cannot be equipped in the field. The carrier can leave them behind during a later packing decision. Like other carried finds, gear still in the pack is kept if the squad withdraws and returns. Filing the report adds it once to the shared Feet Armory. Trail Boots use the existing footwear art and give +2 Vitality and +1 Resolve while equipped.

Run `node --test scripts/test-cache-equipment.mjs` to verify seeded drops, older routes, key use, packing and swapping, save/reload, both return paths, and equipping the recovered copy.

## Opening presentation

The key spend and pending find are saved together at confirmation, before the cinematic begins. The selected Key Ritual centers the chest in the seal. The key travels to the lock and turns. Only then does the chest shake and open into a short glow. Bronze, Silver, and Gold keep their own palettes and timing. Skip animation jumps to the same packing decision. Reduced-motion preferences bypass the cinematic, and reloading a pending find goes straight to the saved contents. No animation event spends a key, rerolls loot, or claims a reward.

Preview the locked chest, discovery list, and motion on the isolated route preview with `?preview=mission-preparation&step=route&activity=chest&tier=Silver`. Use `Bronze` or `Gold` to compare tier treatment. The playable draft uses B. The original A and C cuts remain available in the preview with `reveal=a` or `reveal=c`. See [equipment art](equipment-art.md) for the transparent icon format.

## Preview contents

Preview contents is available before spending a key, including when the squad does not have the matching key. It describes the per-item chance for the saved chest's tier and route version. Multiple items can appear together, so the percentages are not a pie chart. The preview does not read or expose which bundle the chest actually holds.

Names and images are revealed campaign-wide after the squad packs the respective item from a chest. Locked rows use the same generic mystery artwork, even if the player owns the item from a different source. Opening a chest and leaving the bundle does not unlock it. Credible collected-chest receipts from existing saves are recognized.

The [chest loot review](wayside-loot-review.md) compares options for universal and mission-specific pools. New version-47 D-rank routes use the [Bronze and Silver gear pilot](d-rank-cache-gear-pilot.md), with Gold and existing deployed route saves unchanged.
