# Village in the Dawn: gate title screen

The user selected the squad-at-the-gate concept, approved removal of every Dawn emblem, then authorized separating the art and integrating the interactive menu. This changes the actual title entry in `src/AppM2.jsx`, reached through `src/main.jsx` and `src/AppM3.jsx`. It does not change gameplay balance or the materials-batch continuation. Keep PR #38 draft and unmerged.

## User approval: September 25, 2026

After receiving an interactive in-conversation menu preview, the user approved it with “looks good” and requested a GitHub commit. The approved presentation is the symbol-free gate scene, ivory title, moving gold highlight, four menu actions and their dialogs. The preview used a sample campaign and did not run gameplay or access the user's real save. The actual game implementation and artwork were already committed and are retained unchanged; this commit records the approval. PR #38 remains draft and unmerged.

The complete workflow [36143622201](https://github.com/slickgame/dawn-village/actions/runs/36143622201) was rechecked at approval: all three jobs succeeded, including the production build, title-screen/save-preservation checks, and broader combat and field/supply regressions.

## Artwork and provenance

The approved composite is preserved unchanged. Three derived assets were generated with the built-in image tool: an opaque background without UI, a transparent ivory title, and one transparent gold selection brushstroke. Menu text, hit targets, focus rings, dimmed states, backing gradients and movement are code. No separate screenshots per button state and no Dawn emblems.

Original PNGs are saved in Drive, Dawn Village - Game Planning / Approved Art:

| Asset | Drive original | Repository derivative |
| --- | --- | --- |
| Approved symbol-free concept | [Approved concept](https://drive.google.com/file/d/1xf_-zf19nL_rOSFywSKny4mJLw3pnypX/view) | Reference only; not baked into controls |
| Gate and squad background | [Background PNG](https://drive.google.com/file/d/15ppKNP0cBWoEHYz7uVIlPkqRcxr3KVqP/view) | `public/images/title/gate-background.webp` |
| Transparent title lettering | [Logo PNG](https://drive.google.com/file/d/1s6jWcIq3smFxQ7URbeYXSvaUInRgEvNB/view) | `public/images/title/title-logo.webp` |
| Transparent gold brushstroke | [Brush PNG](https://drive.google.com/file/d/1LULYneAKvKV4z8MNqmVFJK6WK539ErbP/view) | `public/images/title/selection-brush.webp` |

The background uses quality-92 WebP; both transparent derivatives use lossless WebP. Originals are retained without edits. Only these new derivative paths and title-review captures are exempted from Git LFS. Existing artwork and LFS rules are preserved.

Generation prompts: remove only the title/menu/gold highlight from the approved composite and restore the shaded wall; reproduce only the three-line ivory title on transparency without symbols; reproduce only the gold menu brushstroke on transparency without text. These are derived renderings, not lossless extraction of the original lettering.

## Behavior

- Continue calls the existing campaign continuation and is disabled without a save.
- New Game calls the existing character creator. When a campaign exists, a native confirmation dialog explains that replacement occurs only after finishing the new assignment. Cancelling or returning from the creator preserves the old campaign.
- Load Game previews the existing single saved campaign (squad, day, leader and member names), then calls the same continuation. It is not a new multi-slot, import or cloud-save system.
- Settings stores larger title-menu text and reduced menu motion under a separate preference key. System reduced-motion preferences are also respected. These controls affect this screen only; no audio controls are implied.
- Quit is omitted in the current browser build.
- Native buttons support mouse/touch, Tab, Enter/Space and arrow/Home/End navigation. Native modal dialogs contain focus and support Escape, with focus returned to the invoking control.
- Desktop keeps the approved left-menu composition. Portrait screens place the scene above a readable navy menu. Short portrait and landscape layouts retain usable touch targets.

Hub entry now refreshes checkpoint availability against the current campaign identity so a completed new assignment cannot retain a stale Resume battle button from the previous campaign. No campaign/checkpoint persistence functions are replaced. Existing pending combat remains available through the hub resume action. No other UI, techniques, inventory, growth caps or approved art are changed.

## Validation

All 288 existing canonical gameplay tests passed locally. A local component review passed five viewport layouts, hover/keyboard behavior, dialogs, setting persistence, disabled actions and callbacks. Screenshots were visually inspected. A local complete build could not be performed because the partial source checkout does not contain the repository's original Git LFS artwork; this is not claimed as a successful full build.

The existing remote workflow retains every previous check and adds `scripts/visual-review/check-title-screen.mjs` after its original-art full production build. The new check uses the actual app and real generated campaign/combat fixture. It checks campaign and combat-checkpoint bytes through load, continue, dialogs, cancellation and return from creation, plus replacement only after completing a new assignment. The initial and follow-up title checks passed in the real app. The review harness waits for font readiness and completed frames before capturing. Close-up inspection confirms all dialog text is present; an apparent blank-text issue in a scaled preview did not reflect the actual screenshot. Final verification is tracked in workflow 36143622201 on source `fcb34ba41439272ae9bfee40385979923599d6b7`. All 288 canonical tests, original-art verification, full production build and real-app title checks passed on that source. Nine screenshots from artifact `10868806755` are inspected and saved in `docs/visual-review-title-screen/`. The final check also confirms that the newly accepted replacement campaign has no stale Resume battle button. The complete workflow 36143622201 subsequently passed, including all three jobs and every broader combat and field/supply regression stage. This final result was verified while closing the v72 materials handoff.

## Review captures

| Screen | Capture |
| --- | --- |
| Desktop | [Desktop menu](visual-review-title-screen/desktop.webp) |
| Tablet | [Tablet menu](visual-review-title-screen/tablet.webp) |
| Phone | [Phone menu](visual-review-title-screen/phone.webp) |
| Small phone | [Small phone menu](visual-review-title-screen/small-phone.webp) |
| Landscape phone | [Landscape menu](visual-review-title-screen/landscape.webp) |
| Selection | [New Game highlighted](visual-review-title-screen/hover-new-game.webp) |
| Current save | [Load Game](visual-review-title-screen/load-game.webp) |
| Preferences | [Settings](visual-review-title-screen/settings.webp) |
| Replacement confirmation | [New Game confirmation](visual-review-title-screen/new-game-confirmation.webp) |

The reviewed screenshot archive is also saved in [Google Drive](https://drive.google.com/file/d/1K_TNatHAinbBLL2Mt_NKOLHDYDuRfq1F/view). Original art links above remain unchanged.

## Next

The title-screen implementation and visual/save review are complete. The broader workflow passed. Continue the separate gameplay roadmap from the current materials-batch handoff; this title-screen work does not supersede it. Optional later work includes real save slots, broader settings and scene animation.
