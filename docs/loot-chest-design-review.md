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

## Visual comparison

Compared the real supply outcome with the approved outcome reference (`1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk`): navy panel, thin gold framing, cream serif title, green before/after values and one gold continue action. The supply card uses its real finder portrait and inventory data instead of practice-stat rows. Existing location artwork remains visible around the card.

Desktop spacing and item descriptions are readable. The phone layout stacks item totals and scrolls the result above the fixed squad HUD; its continue action remains accessible by scrolling. The chest proposal follows the same palette and action hierarchy, with an explicit sample/review banner and stacked phone actions. It still needs dedicated chest/key artwork and a real carrier picker when capacity is integrated. This is a shared-style comparison, not approval of a dedicated loot/chest concept.

## Validation

All steps passed in [Actions run 35565250007](https://github.com/slickgame/dawn-village/actions/runs/35565250007), testing code commit `bf13962b67e3611ca93c90f0a2068ef4e08e048a`. The subsequent evidence commit changes only documentation, captures and scoped image tracking.

- 43 focused tests pass, including supply finder/snapshots, found and empty drops, no input mutation, replay prevention, reload, withdrawal, invalid mode and unavailable participant.
- Full production build and original-LFS integrity checks pass; earlier practice browser checks pass.
- New actual-app checks pass for cat found/empty and herb found, real finder portraits, search, normal save/reload, route return, and HUD/overflow at desktop/tablet/phone widths.
- Isolated chest checks pass for missing/matching keys, explicit full-pack swap and reload after opening/collection. No browser page errors or failed game responses.
- Initial review run hit a Chromium single-process context-lifecycle failure. The runner now omits that flag and guards save initialization by origin; the complete rerun passes.

Reviewed captures are format-compressed browser screenshots. The herb mission label sits higher than the cat label in the existing shell; normalize that shared header alignment in the next visual pass. No dedicated chest art, live key drops, per-ninja allocation or capacity enforcement is claimed.

![Playable supply result](visual-review-v39/cat-find-outcome.webp)
![Empty find](visual-review-v39/cat-empty-outcome.webp)
![Herb supply result](visual-review-v39/herb-find-outcome.webp)
![Chest design proposal](visual-review-v39/chest-matching.webp)
![Missing-key proposal](visual-review-v39/chest-missing.webp)
![Full-pack proposal on phone](visual-review-v39/chest-full-pack-mobile.webp)
