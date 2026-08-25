TOMA ASSET REVIEW

Renaming only: image pixels were not modified.

Runtime battle set is the 10 side-facing battle states used for coding:
idle, ninjutsu_handsign, taijutsu_attack, ranged_throw, hit_light, hit_heavy, dodge, exhausted, knocked_down, ko_final.

Checks / notes:
- Master sheet is RGB with a white background; it is reference art, not a runtime transparent asset.
- Runtime battle files are all 1254x1254 RGBA and face to the right.
- Several earlier 1024x1536 pose files have alpha max 254 instead of 255, so they are microscopically translucent. This is not usually visible, but can be normalized later if desired.
- Several assets touch a canvas edge. They are not obviously unusable, but avoid automatic tight-cropping without anchor metadata.
- The action side poses are not always mathematically strict 90-degree profiles; some use a slight 3/4 angle for readability.
- No dedicated Guard/Block side asset is included; this matches the current canonical 10-state battle set. Add one only if the combat system gains a distinct guard/block animation/state.
- Ranged throw intentionally contains no kunai/projectile so the projectile can be spawned separately in code.
