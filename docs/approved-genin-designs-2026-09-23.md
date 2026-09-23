# Five newly approved Dawn Village Genin designs

Approved 2026-09-23. These are the exact five transparent cutouts selected by the user, not earlier glow-background variants. Names are stable art-production labels assigned at the user's request.

**Status: designs locked; original PNGs and the complete reference package saved in Drive. GitHub contains design records and a production manifest only. PNG/LFS import is pending because the transfer tool blocked the image-import step. No new pose sets have been generated. These five sets are NOT in the playable roster.**

## Names in attachment order

| Order | Name / ID | Approved design | Protector placement |
|---|---|---|---|
| 1 | Azami / `azami` | Muscular, dark-brown-skinned woman; asymmetric black twists and shaved side; burnt-orange hooded cloak, charcoal top, olive cropped trousers, plated shin guards | Left upper arm |
| 2 | Suzume / `suzume` | Lean athletic woman; high spiky black ponytail, amber eyes; maroon cropped jacket and pointed split waist panels over black shorts; asymmetric arm coverings | Forehead |
| 3 | Hiyori / `hiyori` | Shorter, stockier woman; blonde twin buns, blue eyes; olive hooded poncho, black shorts, utility and medical pouches; cheerful expression | Neck |
| 4 | Chisato / `chisato` | Slim woman; brown low ponytail, round glasses, freckles; cream botanical wrap robe, sage utility vest, cropped dark leggings and medical satchels | Left upper arm |
| 5 | Arata / `arata` | Lean man; messy auburn tied-back hair, narrow eyes; olive layered tunic, long weathered beige scarf, dark trousers, forearm guards and travel equipment | Forehead |

## Saved masters and records

Drive: [Dawn Village - Game Planning / Genin - Production Assets](https://drive.google.com/drive/folders/1-3MGlBG8RTjKSjzAFyiJ3stYV0ctwMlV). This folder sits alongside the existing Reika/Zuri production folders; a shared Genin folder was not found in accessible Drive search. Existing assets were not moved. Each new design has a named folder, unchanged PNG and individual design/pose checklist.

- [Azami source](https://drive.google.com/file/d/1RZTtgU7bRdPLT6brk6RVgUwLsVdyQwzo/view) / [design record](../public/assets/genin/Azami/README.md)
- [Suzume source](https://drive.google.com/file/d/1oObJdcd2QefwQdDxqucmCALNulSlABle/view) / [design record](../public/assets/genin/Suzume/README.md)
- [Hiyori source](https://drive.google.com/file/d/1ICfQtJcVOs6S8xoxOBPt6GB9qfFIZeEm/view) / [design record](../public/assets/genin/Hiyori/README.md)
- [Chisato source](https://drive.google.com/file/d/1OM8hEnV7RNjGcqYSHDnsnEuVRlGxbZgG/view) / [design record](../public/assets/genin/Chisato/README.md)
- [Arata source](https://drive.google.com/file/d/12OP1WKgdHgZ2KsDK_nBOt1LIVN9_txGl/view) / [design record](../public/assets/genin/Arata/README.md)

[Complete Drive reference ZIP](https://drive.google.com/file/d/1LqB1mUUdUVG7lE38t28G4giCryMcbGoM/view). The ZIP includes the actual PNGs in their intended repository layout, plus individual manifests and detailed checklists. Those PNG paths are not yet present in GitHub. [Central production manifest](approved-genin-asset-manifest-2026-09-23.json).

## Visual lock

Preserve the exact faces, builds, proportions, skin tones, hairstyles, clothing colors and layers, equipment and anatomical sides in the selected images. Do not homogenize these into the earlier repeated templates. Maintain clean early-Naruto linework, crisp hard-edged cel shading, restrained highlights, expressive faces, and clearly defined hair and clothing.

All five are adult (18+) Genin. Their saving names label art sets, not fixed procedural recruit identities, clans, techniques or statistics. Medical equipment is not an automatic gameplay class or jutsu grant.

One Dawn protector at the approved placement per character. The emblem is one straight horizontal horizon line and exactly three straight rays above it, separated by clear gaps. Match the approved visible ray arrangement; no semicircle, extra line/ray, Leaf symbol or duplicate protector. Center the emblem on the plate. Plain metal gloves and fasteners are not extra headbands.

Raw masters are 1024 x 1536 RGBA and remain byte-for-byte unchanged. Hashes are in the manifest. Source alpha ranges from 0 to 254 and some edge fringe remains visible. Clean only separate production exports, never overwrite the raw masters. Export one transparent PNG per pose/expression, without baked black/white backgrounds, checkerboards, halos, shadows, labels or sprite sheets.

## Production plan per character

1. Four clean turnarounds: front neutral, true left profile, true right profile, rear neutral. Unseen design details need review before becoming canonical. Flipping a front/profile image is not a new view.
2. Ten portraits: neutral, confident, happy, focused, angry, injured, exhausted, surprised, concerned, determined.
3. Eleven front combat images and eleven rear combat images: idle, taijutsu attack, dodge, guard, hand sign, light hit, heavy hit, exhausted/low HP, knocked down, final KO, victory.

This is **36 new images per design, 180 for all five**, in addition to the five archived references. The currently inspected runtime maps seven portraits plus eleven states in each combat perspective, **29 slots per design**. The three additional portraits and four turnarounds are tracked production additions, not already-supported runtime slots. Optional camping/mission utilities can follow later.

Every new production image is currently not generated. Do not count reference copies, crops or mirrored images as completed new poses. Front battle images must match the game's established front/side-facing composition; rear combat faces away from the viewer, without turning to look at the camera.

## Integration gate and next task

Inspected PR #38 head: `8a448aa94eeaadbc71991dc7260e543a57b4f3fd`, branch `feature/mission-routes-v33`. The active nine-set mapping is in `src/geninAssetsCurated.js`, `src/geninAssets.js` and `src/geninRoster.js`. This save changes none of those files.

After the PNG/LFS import and pose production, validate all mapped states and update the curated registry, metadata, art pool, reserved art names and relevant tests together. Keep prior saved visual assignments and all nine earlier art sets intact. Check anatomy, hands, glasses, headband count and placement, emblem, proportions, hair, equipment sides, alpha edges and common ground/scale. Review actual roster, dialogue and front/rear combat at desktop and phone widths. Do not fill missing states using the reference or another character's art.

Next art task: Azami's clean turnaround set, then portraits and front/rear combat; repeat for Suzume, Hiyori, Chisato and Arata. PNG/LFS import is explicitly still pending.

**Keep draft PR #38 draft and unmerged.** No gameplay, recruitment, saved names, statistics or techniques are changed by this design-record save.
