# Loot and chest flow review

Draft PR #38, unmerged. Source: [current Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 10–11.

## Playable supply-screen pass

Existing cat and herb supply searches now use a blank participant slot, searchable eligible roster with real portraits, relevant HP/fatigue information, and a navy/gold outcome. Findings name the searcher and show item quantity, existing rarity, actual use, and shared inventory before/after. Empty finds have their own quiet outcome. Existing drop tables and grant timing are retained. Invalid search modes are rejected. Finds remain saved once and survive withdrawal.

This does not implement the proposed target-tool loot table or assign new D-rank item boundaries. The current route uses shared inventory and has no per-ninja capacity enforcement. The screen says Shared supplies rather than pretending items were assigned to a carrier. Existing location art is reused; no dedicated chest or loot concept was found in the connected planning search.

## Concrete chest proposal for review

The isolated prototype is at `scripts/visual-review/chest-review.html`. It is not linked from the game, uses its own sessionStorage key and has a visible design-review banner. Example contents, sample carrier and stack limits are illustrative.

| Decision | Proposed behavior |
| --- | --- |
| Matching | Bronze opens Bronze, Silver opens Silver, Gold opens Gold; no substitution |
| Consumption | One matching key is consumed when opening succeeds |
| Missing key | Explain the required tier; allow leaving with all keys unchanged |
| Unopened chest | Remains at the location; not carried; leaving consumes that route opportunity |
| Contents | Fixed when encounter is created; persist when opened; no reload rerolls |
| Full pack | Opened contents wait while choosing a carrier or explicit swap; never silently discard inventory |
| Collection | Add only accepted items once; persist carrier allocation and shared totals together |
| Leaving opened contents | Explicit leave; used key is not refunded |
| Keys between missions | Persist acquired unspent keys even on withdrawal/failure |
| Tier quality | Separate from mission rank; exact content distributions remain deferred |

The prototype demonstrates matching-key opening, missing-key refusal (including a higher-tier mismatch), full-pack swap/leave and reload after opening/collection. A sample three-stack pack only demonstrates the decision, not final carrying balance. The example First Aid Kit uses its existing 38-HP effect. No chest tiers or key drops have been added to the live route.

## Next implementation boundary

Implement per-ninja inventory allocation/capacity as a shared contract with the Supplies page, then integrate this chest flow with real item stacks, deterministic encounters and one-time saves. Finalize the proposed matching/carrying behavior and tier contents through review. Commission individual chest/key assets only after the flow and silhouette direction are settled. Continue comparison against the approved participant/outcome framing; this prototype is not approved chest concept art.

## Validation

Gameplay, browser and visual inspection results will be added after the checks finish.
