# Mission supply preparation review

Draft PR #38, unmerged. Continues [loot/chest design review](loot-chest-design-review.md) and the [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view). Uses the established navy/gold panel, cream typography, real participant portraits and clear gain/count presentation. No new character or item artwork was generated.

## Playable scope

Accepted cat and herb assignments now open Supplies before deployment. Packs begin empty. Choose an available squad member, add/remove consumables from village stock, then depart. Selections save with the assignment and survive hub return/reload; they do not spend stock. Clearing or releasing an assignment loses no items. The Deploy button explicitly says when departing without consumables.

Provisional calibration: Jōnin 8 slots, Genin 6 slots, each consumable unit occupies one slot. Weapon ammunition and equipped gear retain their existing systems and do not participate in this new consumable allowance. Capacity appears on Supplies only. No equipment bonus or strength scaling is invented.

Deployment rechecks valid item IDs, integer quantities, actual available carriers, capacity and shared stock. The mission receives only packed consumables, plus an immutable reserve snapshot of unpacked village supplies and a departure allocation record. Filing a cat/herb report merges the reserve with actual remaining field inventory and acquired loot, once. Spent items are not refunded; withdrawal/failure does not discard gains. Completion rewards continue through their existing once-only path.

Compatibility: already deployed saves and historical/direct deployment calls without a packing record keep the previous shared-inventory behavior. New cat/herb UI preparation creates the packing record before enabling departure.

## Deliberate boundary and next work

This implements per-member **departure preparation**, not a complete field carrying simulation. Departure allocations are historical records; existing combat still consumes from the carried shared pool. Existing route finds retain their previous grant rules. They are not silently dropped, capped or assigned to a fictitious carrier.

Next: reconcile carried allocations with item consumption, add the in-field carrier/swap/leave decision for newly found loot, then integrate deterministic chest/key encounters. Chest rules from the previous prototype remain proposals; no live key drops or chest encounters are added here. Final capacity balance, tier contents and individual chest/key art remain open.

A final Team Assembly/Confirmation redesign is outside this pass. Existing deployed-roster eligibility is reused. Continue checking the existing herb route header alignment during the next shared-shell pass.

## Concept comparison

The screen extends the approved participant/outcome framing: navy surfaces, gold borders and action, cream serif headings, real portrait circles and green item counts. The existing Mission House background remains visible around it. This is an implementation comparison with that shared visual language, not a claim of a separately approved Supplies concept.

The first original-artwork captures exposed inherited gold selection styling that reduced count contrast, plus desktop actions below the visible panel. The continuation scopes selected cards to navy with readable cream counts, scrolls the squad/item area and keeps preparation actions outside that scroll area. The provisional calibration note lives in this review rather than the player flow.

## Validation

All steps passed in [Actions run 35615268814](https://github.com/slickgame/dawn-village/actions/runs/35615268814), testing code commit `67851bad6589b2450a69df1f4fb0bb21704d07fd`. The subsequent evidence commit only adds documentation, captures and scoped image tracking.

- All 50 focused tests pass. Seven new accounting tests cover empty packing, stock sharing, reload, limits, invalid/tampered saves, departure validation, empty/legacy deployment, withdrawal, repeated filing and combat loss.
- Full game production build and original-LFS asset integrity checks pass. Earlier route/practice/supply/chest-prototype browser checks remain green.
- New full-app checks pass for both cat and herb preparation: four loaded original portraits, empty defaults, full six-slot Genin pack and removal, unspent village stock, normal save/reload and deployment with selected inventory plus reserve.
- Widths 1440/768/390 pass overflow/reachable-action checks. Desktop deployment controls and selected-card contrast are specifically asserted after the visual correction. No browser page errors or failed game responses.
- Final desktop and phone captures inspected: navy selected cards preserve readable counts; actions stay visible while the list scrolls; the Mission House background and original portraits remain intact.

![Saved departure packing](visual-review-v40/cat-packed.webp)
![Phone preparation](visual-review-v40/cat-mobile.webp)
![Full Genin pack](visual-review-v40/herb-full.webp)
