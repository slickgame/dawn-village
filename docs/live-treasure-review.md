# Live chest and key review

Latest follow-up: [D-rank balance and basic techniques](d-rank-balance-review.md) adds version-45 loot tables, attribute ceilings, and usable elemental/medical/throwing learning. This document records the earlier baseline.

**Current follow-up:** [Illustrated treasure and simple field practice](treasure-art-and-fundamentals-review.md) integrates all six individual chest/key illustrations and records the newer captures. The rules and validation below describe the original live-treasure pass and remain the behavioral baseline.

Draft PR #38, unmerged. Continues [carried supplies](carried-supplies-review.md) and the [chest proposal](loot-chest-design-review.md). Source: [Drive mission-node planning](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 2, 10 and 11, read again for this pass.

## Playable flow

New cat/herb deployments prepared through Supplies include discoverable key and chest nodes in their twelve-stage route. The mandatory midpoint and finale remain unchanged. Existing deployed routes are not regenerated; legacy direct deployments use the old event pool. An unsupported treasure node in a pre-ledger save adapts to rest.

Keys are earned by the selected conscious finder and saved immediately in a persistent key ring. Supplies preparation, discovery, opening and outcomes show actual tier counts. Keys currently travel separately from consumable slots. No capacity display is added to the routine HUD.

Chests disclose their required tier and opening cost before the player chooses an actual opener. The matching key is consumed once at opening, separately from collecting contents. Contents are fixed and saved on entry. The existing carrier choice handles collection, explicit swaps and leaving opened contents. There is no automatic discard or key refund. Unopened chests remain at the location when left. All collected items and unspent keys persist after withdrawal/failure; report filing does not grant them again.

The marked caches explicitly offer supplies to passing shinobi; loose keys are found among discarded practice-ground supplies. No theft choice is silently introduced.

## Draft decisions and limits

This implements the previously documented proposal as reviewable draft behavior, not final approval of rules that Drive leaves open:

- Matching tiers only; one matching key per opening. Higher-tier substitution is not allowed in this draft.
- Keys use a separate persistent ring, with no consumable slot cost. Unopened chests cannot be carried.
- The new route pool adds one key and one chest category to the existing seven categories. Each stage still chooses three adjacent categories from a seeded offset. This is provisional encounter frequency, not a finalized drop rate.
- Seeded tier weights: Bronze 70%, Silver 25%, Gold 5%, independently per encounter. A nearby key need not match a nearby chest.
- Bronze: one First Aid Kit or Chakra Ration (Common). Silver: one Field Medicine or Concentrated Ration (Rare). Gold: three Field Medicine or Concentrated Rations (Epic). Each pair is equally likely. These reuse existing usable recovery items; exact distributions and D-rank quality boundaries remain deferred.
- No new equipment effects, scroll rewards or technique unlocks are invented. These require their own definitions and eligibility work.
- Whole contents go to one carrier in this initial flow. Partial collection across multiple carriers remains outside this pass.

## Visual direction

The live encounter uses the shared navy/gold/cream framing, original finder/opener/carrier portraits, green key gains and amber key-use/swap costs. Participant selection starts blank and offers the real conscious roster. Key counts and missing-tier messages are explicit. Main actions stay below scrolling content; the squad HUD remains visible. Existing courtyard scenery and code-native route symbols are reused. These are not dedicated approved chest/key illustrations.

Reference images were read again from Drive for this pass: [approved picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) and [approved outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view).

| Approved feature | Treasure adaptation |
| --- | --- |
| Inset navy card with thin gold frame, scenery visible around it | Bounded encounter/result panel over the existing courtyard |
| Searchable portrait rows and blank participant choice | Actual conscious finder/opener roster, no default selection |
| Large cream heading, green earned values, amber costs | Key totals before/after; spent key and explicitly discarded supplies |
| One clear result action | Continue mission; encounter decisions stay above the HUD |

## Validation

Local: all 66 focused tests pass, including eight new treasure cases covering natural route generation, all three matching tiers, replay protection, fixed contents, explicit swaps, unopened/opened leave, KO/invalid choices, legacy compatibility, withdrawal, loss, report filing and keys on a subsequent mission.

The first complete production/original-artwork browser run passed: [35622518302](https://github.com/slickgame/dawn-village/actions/runs/35622518302), source `3f963f8a5d0baa4eebd5c3464ca57a5dab459bcc`. Capture inspection found the key result spread too widely across its scene and a footer floating above unused space. The follow-up adds a centered inset navy/gold panel over visible scenery, larger centered key-result heading and a footer anchored below the scrolling area. Key/chest reward-history source labels are also corrected. The next build caught an extra closing tag introduced while wrapping the picker; that markup is corrected. The next full run passed, but manual capture inspection caught an unstyled white picker and inherited hover/placement styles on the result action. Explicit navy/cream picker styling, gold action contrast and centered result actions now have browser assertions. Final verification passed in [run 35625344641](https://github.com/slickgame/dawn-village/actions/runs/35625344641), source `2a49dcaa6191dff01ac9bed40afa05c0edebb17f`: all 66 focused tests, full production build, original-art integrity and every browser step passed. No page errors or failed game responses. Final desktop/phone captures and the participant picker were visually inspected against the linked references. The following evidence commit changes only documentation, captures and scoped image tracking. The new browser runner follows a naturally generated adjacent key/chest route, without overriding event types, tiers or contents. It checks missing/higher-tier keys, real portraits, normal reload before/after opening and collection, explicit full-pack swaps, leaving contents, exact return totals and desktop/tablet/phone actions and HUD.

## Next

Produce each chest/key illustration as its own asset in the approved early-anime icon style. Compare the illustrated flow with the approved participant and outcome references. Keep matching, carrying, tier distributions and capacity calibration visibly provisional in the review documentation. Expand contents to scrolls/equipment only after their behavior is defined. After the illustrated chest flow, the next planned simple training events are throwing practice, chakra control and first aid. The herb route header alignment remains a shared-shell polish item.

## Verified captures

![Actual portrait picker](visual-review-v42/key-picker.webp)

![Saved key outcome](visual-review-v42/key-outcome.webp)

![Matching-key chest](visual-review-v42/cat-collect-locked.webp)

![Missing matching key](visual-review-v42/chest-missing.webp)

![Phone chest encounter](visual-review-v42/cat-swap-mobile.webp)

![Opened contents and explicit swap](visual-review-v42/cat-swap-opened.webp)

![Collected chest supplies](visual-review-v42/cat-swap-outcome.webp)

![Opened supplies left behind](visual-review-v42/herb-leave-outcome.webp)

[Browser results](visual-review-v42/checks.json).

Before refinement, from the first successful run (`3f963f8`): [key result before framing and action fixes](visual-review-v42/key-outcome-before.webp).
