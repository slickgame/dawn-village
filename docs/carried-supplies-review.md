# Carried supplies and field finds

Draft PR #38, unmerged. Continues [mission packing](mission-packing-review.md) and [loot/chest proposals](loot-chest-design-review.md). Source: [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 2, 10 and 11.

## Playable changes

New cat/herb departures prepared through Supplies now save a live `carriedPacks` ledger as well as the historical departure allocation and village reserve. Existing pooled combat access remains unchanged. On mission combat settlement and smoke-screen spending, carrier quantities reconcile to actual remaining supplies; later packs absorb pooled depletion first, preserving earlier allocations deterministically. This is bookkeeping for the existing shared access rule, not a new reach/transfer action in combat. KO does not delete belongings.

Consumable field finds and victory drops for these missions now save their offer before adding items. The player chooses an actual conscious carrier, explicitly removes chosen quantities to make room, or leaves the find. No automatic discard, overflow acceptance or village teleport occurs. No capacity bars are added to routine mission HUDs. The Supplies decision shows whether each pack can take the find and exactly what a swap will remove. The allowance uses the same provisional 6 Genin / 8 Jōnin consumable-unit constants as departure preparation; weapons/ammunition remain separate.

Collect/swap updates carried totals, carrier allocation and the loot record together once. Leave records uncollected items without subtracting existing supplies. Pending finds block route advancement, withdrawal, report filing and dependent field choices until collect/leave is chosen. Pause and reload preserve the offer. New route outcomes name the carrier, show actual inventory totals, and disclose removed quantities separately. Reports distinguish collected from left-behind finds.

Completion/quest rewards awarded after return go to village inventory through their existing path. Already deployed missions without the new ledger retain their former automatic shared-inventory behavior; there is no retroactive redistribution or loss of acquired goods.

## Visual direction

The carrier screen extends the approved participant/outcome language: original portrait circles, navy panels, thin gold borders, cream text, green finds and amber swap costs. Carrier selection begins blank. Actions remain outside the scrolling content area on desktop/phone. Existing Mission House scenery surrounds the panel. No new artwork or dedicated chest approval is claimed.

## Next

Integrate the chest/key encounter against this now-playable collect/swap/leave operation, using the prior proposed matching and consumption rules as explicit draft decisions. Fix contents once and save key use separately from collection. Final chest distributions and capacity balance remain provisional. Then create individual chest/key artwork and compare the complete encounter against the approved style. The existing herb route header alignment also remains a shared-shell polish item.

## Validation

Pending full-game capture review. Eight new focused tests cover saved offers, collection replay protection, full-pack atomic swaps, invalid/stale/KO choices, leave behavior, pending gates, withdrawal filing, consumption, legacy saves and cat victory/pacification.
