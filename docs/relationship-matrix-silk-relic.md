# Relationship Matrix — Silk Relic Scroll

Approved December 3, 2026. Open **Squad → Relationships** in a campaign. The matrix has a row and column for each actual squad member. Select a cell to inspect the original direction, or reverse the read from the vellum pair panel. **Stories** retains the separate approved Story Ledger and its “View relationship” jump.

- The original brush scroll and portrait-only axes fit the Relationships window without an outer scrollbar. The standalone key was removed. The transparent Selected Pair panel sits inside the painted parchment and scrolls independently, with Reverse read pinned above its details. On narrow screens the matrix and pair record stack within the window, with the same parchment artwork cropped behind the pair. The matrix supports directional keyboard navigation.
- Respect and Trust have six tiers each. Rivalry, Friction and Familiarity have five each. Overall is nine possible combined patterns, not another ranked stat. The matrix cells and selected records use the existing gameplay classifications.
- New mission, field and combat memories save the actual per-stat change after rule modifiers and caps. Mirrored memories keep their own applied changes. Older records are not rewritten and show “Not recorded for this memory” when the effect is unknown. The relationship math and story scheduling have not changed.
- Longer names, descriptions, signed effects and absent legacy effects are exercised separately from campaign saves. The synthetic stress fixture is deliberately labelled and never changes a campaign.

[Read-only sample](https://dawn-village-playtest.vercel.app/?preview=relationships) · [Long-content stress preview](https://dawn-village-playtest.vercel.app/?preview=relationships&stress=1) · [Approved UI style guide](https://docs.google.com/document/d/1UI2307EL33pLUP6KJOe93TC6GckSXA7gJmylirxSoII/edit) · [Draft PR #38](https://github.com/slickgame/dawn-village/pull/38)

Check both preview cases at desktop and phone sizes. Change the matrix reading, select an opposite direction, open an earlier memory and return from the Story Ledger. Use `npm run test:relationship-matrix`, `npm run test:story-ledger` and the Vercel build to guard the classifiers, saves and existing Stories workflow.
