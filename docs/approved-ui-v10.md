# Dawn Village approved UI direction — v10

Approved by the user on 2026-09-13: illustrated combat, training planner, daily training report, and Edit Assignment popup. The four generated concepts are visual references, not flattened playable screens.

Reference images: exec-5ee3d117-6918-4c81-9292-081970becd73 (combat), exec-70f41f32-98fd-4808-a3ef-8ec5e17800e6 (planner), exec-db1ea26b-3d33-4f6d-bb39-5160ed39566f (report), exec-439cf497-cb93-4eb8-aa6a-65bf411fedc6 (assignment).

## Locked presentation

- Warm illustrated environment; opaque navy panels; restrained gold frames. White/cream text, readable icons and portraits. Existing character identities and gear remain authoritative.
- Combat keeps Fight, Items, Tactics and the actor's available fighting disciplines. Rear player squad and front enemies; Jonin behind the middle formation, with Genin B layered in front. Timeline is vertical, next action at bottom. Target and turn indicators attach to their actor. Compact choices, broad command inspector, explicit confirmation.
- Training improves the pre-existing five-day planner rather than adding a duplicate overview. Three student rows, Jonin supervision and squad drill controls, readable footer. Existing advanced training remains reachable.
- Assignment uses focus-category tabs, illustrated choices, permanent selected-focus explanation, known-technique selector when required, method/intensity, separate fatigue and condition summaries.
- Report displays one day's results with arrows/day buttons. Preserve actual numeric gains, discoveries, injuries, and squad outcomes. Keep the return action visible.
- No new gameplay rules, balance changes, save migrations, or character replacements. No new standardized character uniforms. Dawn crest is one horizon line and three rays, not a flower or Leaf emblem.

## Implementation and verification limits

The courtyard is a separate background asset, generated with the built-in image tool using the approved planner as reference. The prompt requested the same warm dawn training courtyard with all UI, people, symbols and writing removed. Scalable decorative borders are code-native SVG. Text, buttons, icon assignments and values are live components.

The v10 package includes only new background/frame assets, source changes, and tests. It uses the character portraits, training icons and battle artwork already present in the user's integrated checkout. Local artwork includes test fixtures and unavailable character images, so local screenshots verify layout and interaction, not a complete art comparison. Check the final result with the full installed artwork on Windows.

Browser checks cover 1915×955, 1366×768 and 390×844 layouts; assignment changes and focus categories; fatigue accumulated across planned days; invalid multiple Jonin supervision; tooltip overlays; keyboard day navigation; Fight/Items/Tactics; target confirmation; log/terrain exclusivity. Small screens retain readable content through contained scrolling. The report can scroll for unusually long narratives or numerous discoveries.

Timeline regression tests cover pending casts at zero through three remaining actions, a proposed cast, simultaneous existing/proposed casts, defeated actors, and live jutsu execution.
