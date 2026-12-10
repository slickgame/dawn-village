# Equipment art

New equipment uses transparent item sprites, not illustrations with a colored tile or a painted background. The cache and armory apply their own framing behind the item. Trail Boots is the first previously flattened item converted to this treatment.

- Export under `public/images/equipment/` as WebP with real alpha. PNG with alpha is also supported. Use the Trail Boots square 360 × 360 composition as a reference: keep a narrow, clear margin and let the item fill the frame.
- Check the silhouette against dark and light UI surfaces at about 38 pixels as well as full size. The four corners should be fully transparent. Preserve opaque material inside the silhouette, even very dark details such as the inside of a boot.
- Keep reward icons free of baked borders, squares, checkerboards, or lighting effects that belong to the reveal screen.

Run `node --test scripts/test-equipment-art.mjs` before shipping. This checks encoded alpha for new raster assets in the equipment folder. It does not replace the visual check for real background removal. Untouched opaque asset bytes from the earlier set are grandfathered. When one is replaced, export the new version with alpha.
