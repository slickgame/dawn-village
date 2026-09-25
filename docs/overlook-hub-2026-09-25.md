# Village overlook home hub

The user selected the third Home Screen concept (village overlook) and authorized recreating it in the game. They requested an adjustable Your Squad window that can accommodate more ninja and more information. This implementation follows the existing title screen into the live squad hub. Keep PR #38 draft and unmerged. The separate gameplay roadmap is unchanged.

## Presentation and artwork

- A clean village-overlook background is separate from all characters, labels, panels and buttons.
- `src/OverlookHub.jsx` renders the saved Jonin and roster with the existing approved portraits and rear-idle assets. The four illustrative people in the concept are not baked into the background and are not new canonical character designs.
- Original character art is unchanged. Rear idle battle assets are reused for the terrace; bespoke relaxed overlook poses can be substituted later through the existing asset system.
- The new background is `public/images/hub/village-overlook.webp`, encoded at WebP quality 92. Its generated PNG remains preserved separately. Existing original-art and LFS rules are retained; only the hub derivative and its review captures have new ordinary-Git exceptions.
- Exact generation instruction: edit the selected village-overlook concept into a clean production background plate; preserve its scenic composition, perspective, traditional roofscape, wooded hills, distant castle, river, bridge, dawn light, foliage, foreground terrace and railing; remove every UI element and all four foreground ninja; reconstruct the environment in those areas; retain the lantern; no text, symbols or overlays. Built-in image generation was used, followed only by format conversion.

## Adaptable squad window

- The panel derives its rows from the Jonin plus every entry in `run.squad`; it has no fixed three-Genin display limit.
- Portraits, names, visible affinities, fatigue and observed insights are taken from the save. Missing portraits fall back to initials, never another character's identity. Hidden aptitude values are not exposed.
- More detail expands public information and up to three observed insights per ninja. Full-record buttons open the selected member's existing development record.
- Desktop supports width/height sliders, a pointer resize handle and arrow-key resizing. Width is bounded to 280–520 px and height to 260–900 px, with responsive screen limits. The list scrolls when its rows exceed the available area, so names and controls are not shrunk to fit.
- Panel size and detail preferences use the separate `dawn-village-overlook-panel-v1` key. Hide/Show is a temporary scene-view control. No campaign or combat-checkpoint data is written by panel controls.
- On phones the panel uses the available width, the scenery and squad panel stack, and navigation wraps into reachable buttons. Long names wrap. The page can scroll vertically.
- Terrace groups display up to four characters at a time, with previous/next controls for larger rosters. This is a display-capacity feature only; no squad-size, recruitment, promotion or deployment rules change.

## Existing actions

Mission Board, Training, Squad Records, Equipment, Relationships, Bingo Book and Travel retain their current callbacks. Title returns to the title screen. The current directive uses the active assignment when present. Resume battle sits inside the right-hand hub area rather than floating over the header. Existing save and checkpoint identity handling remains intact.

## Validation

All 299 canonical gameplay checks passed locally. The four changed/new JSX modules parsed successfully. On initial source `625e11178070ac1f0ba40c50df0f344f51b7e666`, the original-art full production build and complete overlook browser check passed in workflow `36164688904`. All 20 check groups passed, including five viewports, settings persistence, pointer/keyboard/range resizing, collapse controls, selected-member records, all seven destinations, pending battle resume, unchanged campaign data and a 13-member long-name fixture. No JavaScript or resource-load errors occurred. Ten screenshots from artifact `10877350639` were inspected.

Screenshot review prompted two presentation corrections: two-column navigation on very narrow phones to prevent the Relationships label overflowing its button, and a lower foreground crop for the original rear sprites. A label-overflow assertion was added to every viewport. Final source is `ffe6282cd192852cf2392ffb24e38353baa5820c`; the original-art full build and all 20 hub browser-check groups passed again in [workflow 36165186129](https://github.com/slickgame/dawn-village/actions/runs/36165186129). All ten final captures from artifact `10877236408` were visually inspected and saved below. The final source also passes all 299 canonical gameplay checks in CI. Broader combat and field/supply jobs are still running; no full-workflow success is claimed. Existing workflow checks remain present, and the overlook review runs independently so the full-art hub build and browser evidence are available without waiting for unrelated comparisons.

## Implementation

- `src/OverlookHub.jsx` and `src/overlook-hub.css`: new live hub and scoped styles.
- `src/AppM2.jsx`: uses the new home hub.
- `src/AppM3.jsx`: passes pending combat into the hub and remembers the selected development-record member.
- `src/NinjaDevelopment.jsx`: accepts an optional initial member ID; normal Squad Records behavior is preserved.
- `scripts/visual-review/check-overlook-hub.mjs`: full-app browser review using real saved fixtures and original art.
- `scripts/check-integration-ui.mjs`: targets the new hub in the existing combined render check.

## Background checksums

- Selected concept PNG SHA-256: `7b2ffdf1dd25f99c008778a7259df881a90ce91f9ba04270e8bfe4ac06eaa055`.
- Generated clean background PNG SHA-256: `30107261a59e439de22d8af75d070b0ce439de61351046a9424c2bd2fb950b4c`.
- Repository WebP SHA-256: `66cb5b0fde12bbd85f5eab9b284f825410a26cbf9e0cc9250024775589f2dd6b`.

## Reviewed captures

| Screen | Capture |
| --- | --- |
| Desktop | [desktop.webp](visual-review-overlook-hub/desktop.webp) |
| Expanded Details | [expanded-details.webp](visual-review-overlook-hub/expanded-details.webp) |
| Landscape | [landscape.webp](visual-review-overlook-hub/landscape.webp) |
| Large Roster Phone | [large-roster-phone.webp](visual-review-overlook-hub/large-roster-phone.webp) |
| Large Roster | [large-roster.webp](visual-review-overlook-hub/large-roster.webp) |
| Pending Battle | [pending-battle.webp](visual-review-overlook-hub/pending-battle.webp) |
| Phone | [phone.webp](visual-review-overlook-hub/phone.webp) |
| Resized Panel | [resized-panel.webp](visual-review-overlook-hub/resized-panel.webp) |
| Small Phone | [small-phone.webp](visual-review-overlook-hub/small-phone.webp) |
| Tablet | [tablet.webp](visual-review-overlook-hub/tablet.webp) |
