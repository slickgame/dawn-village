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

## Validation

Pending full-game browser evidence. Seven new accounting tests pass alongside the existing 43 focused tests. They cover empty packing, stock sharing, reload, limits, invalid/tampered saves, departure validation, empty/legacy deployment, withdrawal, repeated filing and combat loss.
