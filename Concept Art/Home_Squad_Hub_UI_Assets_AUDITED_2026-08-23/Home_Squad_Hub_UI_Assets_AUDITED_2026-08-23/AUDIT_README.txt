HOME / SQUAD HUB — AUDITED ASSET PACK
====================================

STATUS: Nearly complete; one structural asset still needs regeneration before this should be called FINAL.

LOCKED STYLE
------------
- Home / Squad Hub concept is the overall visual master.
- Dark charcoal / indigo UI surfaces.
- Muted antique-gold / bronze trim, not bright yellow gold.
- Restrained purple cloth accents.
- Painterly wear, subtle cloud/landscape motifs, thin ornamental linework.
- Dawn crest = exactly one horizontal line with three upward rays.
- Live text, numbers, values and fills remain HTML/React-driven.
- One asset per image.
- Reusable overlays must use true alpha transparency.

AUDIT RESULTS
-------------
KEEP / PRODUCTION-READY:
- home_squad_hub_background_environment.png
- home_squad_header_outer_shell.png
- resource_cluster_three_slot_shell.png
- mentor_profile_panel.png
- genin_character_card_shell.png
- home_genin_status_nameplate_overlay.png
- squad_status_panel.png
- right_side_menu_panel.png
- menu_button_shell.png
- plaque_button_or_label.png
- squad_overview_mini_meter_track.png
- current_directive_outer_shell.png
- current_directive_mission_image_frame.png
- go_to_village_map_cta_shell.png
- empty progress/status tracks, dividers, and individual icons

TOP-RIGHT RESOURCE CLUSTER:
No new art is required. The existing three-slot resource shell plus individual resource/plus/gear icons can reproduce the concept while keeping live values dynamic.

DO NOT PROMOTE:
- Needs_Transparency_Fix candidates from the review ZIP. They are RGB/no-alpha reference pieces.
- Old squad_overview_panel.png: its internal row structure does not match the locked five-column Squad Overview concept.
- Old current_directive_panel.png: keep only as historical/reference; the newer modular outer shell + separate mission-image frame is preferred.
- Old squad title panel / superseded header compositions: replaced by home_squad_header_outer_shell.png.
- ornate_dawn_village_emblem_frame.png: visually good but unnecessary for Squad Overview; the concept uses direct icons rather than large ornate sockets.

ONE REMAINING BLOCKER
---------------------
Regenerate one clean SQUAD OVERVIEW OUTER SHELL in the approved style with:
- wide landscape proportions matching the concept;
- NO baked vertical dividers;
- NO fixed number of columns;
- dark charcoal/indigo interior;
- thin antique-gold border;
- restrained ornamentation;
- optional small title-tab area only;
- true transparent exterior;
- no text, icons, values, meters, or fills.

React/CSS should create the five live overview columns and separators so the layout remains adaptive.
