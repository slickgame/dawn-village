# Dawn Village — Training Plan UI Asset Pack
Audited: 2026-08-24

## Status
Training Plan art pass is ready for implementation. This pack keeps the strongest distinct assets from the generation pass and excludes failed bundled sheets, duplicate variants, text-baked generations, and Leaf-symbol mistakes.

## Production assets
- `training_main_shell.png` — approved main Training Plan shell; large live-content area plus dedicated side panel.
- `training_day_week_selector.png` — seven-slot day/week selector. Add day labels in React/CSS.
- `training_student_card.png` — reusable student/Genin training status card.
- `training_focus_option_card.png` — reusable training-focus option shell.
- `training_method_option_card.png` — reusable technique/training-method option shell.
- `training_squad_drill_selector.png` — Squad Drill option/selector shell.
- `training_insights_panel.png` — Training Insights / readiness / fatigue summary panel.
- `training_technique_learning_panel.png` — Technique Learning outer panel.
- `training_intensity_control.png` — training-intensity selector/slider treatment.
- `training_confirm_cta_shell.png` — blank Confirm Plan / Apply Training CTA shell.
- `training_selector_socket.png` — small reusable selector/icon socket.

## Shared assets reused from existing UI
- `mentor_profile_panel.png` — reuse for Jonin Mentor.
- `empty_progress_bar_track.png` — reuse for readiness, fatigue, proficiency, and technique progression.
- `three_slot_resource_bar.png` — reuse for the top resource HUD when needed.
- `primary_action_button.png` — shared generic primary action treatment if a simpler CTA is preferred.

## Implementation rules
- Do not bake labels or numbers into art. Add all text in-engine.
- Keep icons/data dynamic when practical.
- Use the Dawn crest only: one horizontal horizon line with three upward ray lines.
- Do not substitute the Leaf Village symbol.
- The seven day slots are intentionally unlabeled so the UI can support different calendar lengths later.
- Reuse one option-card shell for multiple training focuses/methods instead of generating one image per label.
- Preserve aspect ratio; use CSS/React overlays for text, icons, meters, selection states, and highlights.

## Transparency audit
All files in `01_Production` are RGBA PNGs with a transparent exterior. The main shell is slightly antialiased/translucent at its most opaque edge (max alpha 254) but remains usable as a transparent UI asset.

## Excluded material
Not included:
- multi-asset sheets/contact-sheet generations
- near-duplicate variants
- generations with baked-in text
- generations containing Leaf Village imagery
- off-style experiments

## Reference
`03_Reference/training_plan_concept.png` is the visual/layout target.
`03_Reference/training_plan_production_contact_sheet.jpg` is review-only and should not ship in-game.
