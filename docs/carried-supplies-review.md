# Carried supplies and field finds

Draft PR #38, unmerged. Continues [mission packing](mission-packing-review.md) and [loot/chest proposals](loot-chest-design-review.md). Source: [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 2, 10 and 11.

## Playable changes

New cat/herb departures prepared through Supplies now save a live `carriedPacks` ledger as well as the historical departure allocation and village reserve. Existing pooled combat access remains unchanged. On mission combat settlement and smoke-screen spending, carrier quantities reconcile to actual remaining supplies; later packs absorb pooled depletion first, preserving earlier allocations deterministically. This is bookkeeping for the existing shared access rule, not a new reach/transfer action in combat. KO does not delete belongings.

Consumable field finds and victory drops for these missions now save their offer before adding items. The player chooses an actual conscious carrier, explicitly removes chosen quantities to make room, or leaves the find. No automatic discard, overflow acceptance or village teleport occurs. No capacity bars are added to routine mission HUDs. The Supplies decision shows whether each pack can take the find and exactly what a swap will remove. The allowance uses the same provisional 6 Genin / 8 Jōnin consumable-unit constants as departure preparation; weapons/ammunition remain separate.

Collect/swap updates carried totals, carrier allocation and the loot record together once. Leave records uncollected items without subtracting existing supplies. Pending finds block route advancement, withdrawal, report filing and dependent field choices until collect/leave is chosen. Pause and reload preserve the offer. New route outcomes name the carrier, show actual inventory totals, and disclose removed quantities separately. Reports distinguish collected from left-behind finds.

Completion/quest rewards awarded after return go to village inventory through their existing path. Already deployed missions without the new ledger retain their former automatic shared-inventory behavior; there is no retroactive redistribution or loss of acquired goods.

## Visual direction

The carrier screen extends the approved participant/outcome language: original portrait circles, navy panels, thin gold borders, cream text, green finds and amber swap costs. Carrier selection begins blank. Actions remain outside the scrolling content area on desktop/phone. Existing Mission House scenery surrounds the panel. No new artwork or dedicated chest approval is claimed.

The first full-app captures show clear original portraits, readable carrier status and a navy/gold hierarchy consistent with the approved picker and outcome. Desktop has a two-column roster; phone uses one column with fixed actions below the scroll area. The ordinary collection outcome preserves the approved result framing and shows the actual carrier and saved inventory gain. Final full-pack captures confirm the exact per-item removal controls and disabled collection until enough room exists. Swap outcomes show the original carrier portrait, amber removed quantities and green actual gains. Leave outcomes explicitly say supplies were left behind and show no acquired gains. Phone captures preserve readable single-column content and reachable fixed actions.

## Next

Integrate the chest/key encounter against this now-playable collect/swap/leave operation, using the prior proposed matching and consumption rules as explicit draft decisions. Fix contents once and save key use separately from collection. Final chest distributions and capacity balance remain provisional. Then create individual chest/key artwork and compare the complete encounter against the approved style. The existing herb route header alignment also remains a shared-shell polish item.

## Validation

All checks passed in [run 35619403118](https://github.com/slickgame/dawn-village/actions/runs/35619403118), testing source commit `28038e503663891138714311f1bce460c962b1de`: 58 focused tests, full production build, original-LFS integrity and all existing and new browser checks. No page errors or failed game responses. The subsequent evidence commit changes only documentation, captures and scoped image tracking.

The new actual-app browser checks cover collection, full-pack swap, explicit leave, pending/outcome reload, four original carrier portraits, responsive actions/overflow and confirmed withdrawal/report filing with exact remaining/reserve totals. The first run exposed a harness omission: native withdrawal confirmation was dismissed by default. The harness now explicitly accepts and checks that confirmation; the complete rerun passed.

Eight new focused tests cover saved offers, collection replay protection, full-pack atomic swaps, invalid/stale/KO choices, leave behavior, pending gates, withdrawal filing, consumption, legacy saves and cat victory/pacification.

## Captures

![Choose an actual carrier](visual-review-v41/cat-room-offer.webp)

![Collected find](visual-review-v41/cat-room-outcome.webp)

![Full pack and explicit removal](visual-review-v41/cat-swap-offer.webp)

![Swap outcome](visual-review-v41/cat-swap-outcome.webp)

![Phone full-pack screen](visual-review-v41/cat-swap-mobile.webp)

![Find left behind](visual-review-v41/herb-leave-outcome.webp)

[Browser results](visual-review-v41/checks.json).
