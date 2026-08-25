# Dawn Village — Genin Record UI Asset Pack

Audited production pack for the **Genin Record / Character Details** screen.

## Locked production rules

- Every PNG is a standalone asset; no sprite sheets, atlases, collages, or contact sheets are used as production UI.
- Structural shells contain **no baked text**.
- Bars are **empty**; fills should be rendered in-engine.
- Portrait areas contain **no silhouettes or characters**.
- Structural panels do **not** bake in stat, role, trait, affinity, or navigation icons.
- Icons live in `02_Icon_Library/` and should be stacked into empty sockets in-engine.
- Any prior candidate containing the **Leaf Village symbol** was rejected. Where a village crest remains, the intended Dawn Village mark is the simple horizon line with three rays.

## 01_Structural_UI

- `genin_roster_row_shell.png` — reusable Genin roster entry. Populate portrait, name, level, and right-side status/emblem dynamically.
- `genin_record_tab_strip.png` — empty multi-tab navigation strip. Add tab labels/icons in-engine.
- `genin_portrait_profile_frame.png` — large empty character portrait frame with blank lower/header areas.
- `genin_condition_status_panel.png` — three-row condition/status shell with empty icon sockets and text areas.
- `genin_affinity_role_traits_panel.png` — broad modular summary panel; use for affinity, role, and trait information with dynamic separators/content.
- `genin_featured_jutsu_card_shell.png` — empty jutsu card with image window, title area, two long metadata lines, and two empty sockets.
- `genin_development_summary_shell.png` — wide modular development-summary shell; add rank/progress/checklist content dynamically.
- `genin_mentor_notes_parchment.png` — blank parchment for mentor notes/signature content.

## 02_Icon_Library

These are intentionally separate from the panel art:

- `icon_vitality.png`
- `icon_strength.png`
- `icon_agility.png`
- `icon_chakra.png`
- `icon_control.png`
- `icon_perception.png`
- `icon_resolve.png`
- `icon_elemental_affinity.png`
- `icon_role.png`
- `icon_trait_personality.png`

Recommended implementation: render the icon as its own `<img>`/layer inside an empty socket, so the same shell can represent different data without new art.

## 03_Shared_Reused

Reused from the audited Home / Squad Hub library rather than regenerated:

- `resource_cluster_three_slot_shell.png`
- `empty_progress_bar_track.png`
- `empty_status_bar_track.png`

## Audit decisions

Rejected from production:

- all generated asset sheets / collages;
- all near-duplicate attempts;
- any version with a Leaf Village mark or spiral Leaf-style emblem;
- panels with baked silhouettes;
- panels with pre-filled progress/status bars;
- panels with baked-in attribute or navigation icons.

## Implementation note

The concept art is a layout target, not a flattened production image. The intended implementation is modular: structural PNG shell + live React/CSS text + live fill bars + separate icon layers + actual Genin portrait art.
