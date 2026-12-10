# Elemental Development — Sentry Ledger v246

The real mission activity now uses the approved Elemental A layout and Sentry Ink B materials: the selected shinobi practices beside the stream or trail, while the framed ledger shows the available exercises and their actual development and costs. The 12-stage field route distinguishes completed, current and upcoming stops. Five illustrated nature icons and three larger illustration-led practice cards replace the earlier controls.

The known-jutsu card uses `practice-refine-v3.webp`, the approved intertwined hand seal. Its original and separated-fist predecessors remain historical review assets. The eight approved delivery icons are promoted byte-for-byte to `public/images/element-development/sentry-v246/`; original source artwork and prompts remain in the existing review archive and icon manifest.

## Gameplay and saved results

Selections read the deployed actors, primary affinity, known techniques, Control, current chakra, fatigue, injury and progression caps. The participant dropdown can switch to another deployed affinity. Each mode is enabled only for the selected shinobi. Known-jutsu practice with multiple compatible choices requires a technique selection before confirmation.

The existing resolver and mission save schema are unchanged. Nature practice shows its actual capped permanent increase. Known-jutsu practice shows +3 technique XP separately from the derived proficiency change; the reviewed Wind Cutter example goes from 8% to 21%. New learning shows learning points, and only a completed 100-point unlock is described as available in combat. Historical research stays distinct. The forecast and saved receipt use the same original resource snapshot, so returning to a result never subtracts its costs again.

Continue onward records a skip without costs or progress. Continue mission dismisses the saved receipt and returns to the next stage. Pause, Bingo Book and withdrawal remain available in Mission menu. Artwork resolves from canonical appearance keys, with a neutral portrait fallback if the selected sign sprite cannot load.

## Interactive preview

[Open the actual Elemental activity](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=elemental&v=246).

This disposable route sample legally enters its authored Stage 4 activity through the existing route APIs. Akira has prior Wind Cutter study granted through the real progression API so all three Wind exercises can be tried. Choose Wind to match the reviewed screen. The sample does not load or write campaign saves and resets when reloaded; actual campaign persistence is tested separately. The ordinary route and Recovery preview retain their existing behavior.

## Validation

- Production build and original-asset/LFS pointer integrity check pass.
- The mission-route suite includes five grounded presentation tests covering saved resource snapshots, XP versus proficiency, capped nature growth, incomplete versus completed learning, historical research and skipped practice.
- Actual engine checks cover nature, known practice, partial learning, an earned unlock and skipping; invalid/ineligible exercises are rejected without mutation.
- Actual desktop browser checks cover those five decisions at 1440×900 and 1280×800, matching forecasts to saved JSON receipts, pause/resume, reload, repeated Enter, and continuation to Stage 5. An unrelated campaign sentinel remains byte-identical.
- All nine curated Genin sign sprites plus the player Jōnin decode. A deliberately blocked sign sprite falls back to its correct canonical portrait. The isolated deep link confirms, continues, and preserves its save sentinel.
- No new balance values, automatic campaign grants, repeatable training menu or save migration are introduced.

Before/after and result captures are in [visual-review-v246](visual-review-v246). Desktop review is complete; no physical-device check is claimed.

## Continue

Keep PR #38 draft and unmerged. Next, show three inline desktop concepts for the Hand-sign Practice activity before changing its visual direction. Preserve its existing drill eligibility, forecasts, saved outcomes and once-per-stop commitment.
