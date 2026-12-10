# Five-step Jōnin creator — September 28, 2026

The New Game route now opens Identity & Attributes → Disciplines & Specialty → Chakra Nature → Starting Techniques → Final Review, then the existing three-student reveal and squad hub. PR #38 stays draft and unmerged.

Implementation: `0c05d849f969975c41c81a99ab0ac0322dfb3394`; casting-preview initialization correction: `8977be639af18d353e762365593b1e5b9364e6c7`. Current [CI workflow](https://github.com/slickgame/dawn-village/actions/runs/36473144284).

## Approved art and behavior

- [Exact approved Final Review concept](https://drive.google.com/file/d/1enXiOTFwUkNWKfo3GHSsEyn3DG4WJ3tN/view).
- [Rebuilt daylight village background](https://drive.google.com/file/d/1vm-TvlSnCKdlo-Or8FSNwktmzdFXDCVl/view), approved after generation. Original PNG retained in Drive; optimized WebP used in game. The original repository Jōnin character reference remains separate from the background.
- Existing navy/gold frame and segmented attributes. Attribute descriptions support hover, focus and tap. The five-step navigation has no Leadership page or fixed doctrine/mentor selector.
- Starting Techniques on Final Review shows two rows before scrolling, with a total, visible overflow cue and keyboard/touch support. Budgets, validation and confirmation stay outside that list. Details use numerical hand-sign counts, actual combat previews, chakra cost, cooldown, scaling and effect metadata.

## Working rules and persistence

- Seven attributes: 60 baseline, 140 allocation points, 1 point per increase through 80 and 2 thereafter, creation ceiling 90. This is working UI allocation, not final balance calibration. Existing combat formulas remain in place; the separately approved formula migration is still future work.
- Different primary/secondary disciplines, all six specialties, all five natural affinities. Ninja Tools chooses 1–2 priority weapons from eight families. War Fan requires Wind. One weapon/tool can be equipped per current slot; another selected weapon is recorded in armory stock. Chain & Sickle, War Fan and Chakra Blades have ordinary basic handling attacks; advanced chakra behavior is not invented.
- Five summon species persist an established contract. No Sage unlock. Branches describe later training; they do not silently grant unavailable commands.
- Explicit executable catalogue with 14 TP / seven-purchase limits. Universal fundamentals are separate and free; equipment supplies its own basic attack. Generalist has two D/C flex slots, total 4 TP. Selection is revalidated after every related change; invalid selections remain visible until corrected.
- Creation draft uses its own session-storage key. Existing campaign/checkpoint data is untouched until final confirmation. Finalized attributes, exact repertoire, equipment and contract are saved to the real campaign. Legacy saves keep their previous priorities, doctrine and mentoring bonuses; numeric attributes are preferred for new characters.

## Deliberate current limits

This completes the five-step creator workflow, not all planned jutsu. Shipped combat definitions currently offer only E/D creation entries, so a seven-technique roster cannot spend all 14 TP. The UI states this and allows unspent TP to expire. No speculative C/B/A command is sold as functional, and no old command is renamed or reranked to impersonate a planning move. See the [live planning matrix snapshot](creator-eligibility-source.md).

Healing Palm is included for Medical Arts; Emergency Stabilization remains unavailable. Sensory records Basic Chakra Sense and uses the existing Analyze tactic, but the Hidden/Revealed sensing system is not implemented. Summoning and Sealing foundations are recorded but their combat technique pools remain future implementation. These limits are explained in their specialty cards.

Approved animal concept artwork has not been extracted into individual production assets. Contract selection currently uses readable species cards; a later art pass should integrate the exact approved animal designs without replacing them with different designs.

## Validation

- Creator rules test: allocation boundaries, names, duplicate disciplines, equipment/affinity, flex limits, contracts, exact repertoire hydration, combat actions and legacy attribute compatibility.
- All 299 canonical gameplay checks passed locally, plus the existing Jōnin proficiency/balance regressions.
- Local browser test covers five steps, modal details, keyboard overflow, desktop/tablet/phone/320px/landscape, cancellation, draft reload, exact confirmed save and real squad reveal/hub. Local missing legacy artwork was substituted only by an uncommitted preview configuration; original-art evidence is checked in CI. The initial implementation run passed original-art integrity, production build, creator rules and the complete five-step browser path before being superseded by the casting-preview correction. Evidence upload failed because GitHub Actions artifact storage quota was exhausted (reported 2026-09-28 19:34 UTC); this was an infrastructure limit, not a creator test failure. Do not delete existing artifacts or disable upload gates without an authorized retention decision. Check the current linked run before claiming latest-source verification.
- Dedicated CI job checks original LFS artwork, builds the full game and runs `check-creator.mjs`. Existing title-save test now navigates the creator before confirming. No prior CI gate was removed.
- An exploratory all-files test glob also includes obsolete historical checks and a local missing-art check; those are not reported as passing. Canonical CI remains the regression gate.

## Next

Finish latest-source CI and retrieve original-art screenshots after artifact storage becomes available. The initial build and browser path passed, but final screenshots have not been visually inspected with repository character artwork. Then implement planned specialty foundations and advanced creator techniques in compatible batches, with their real combat behavior and learning routes. Migrate the separately approved attribute/proficiency formulas with comparison tests before treating creation balance as final.
