# Explosive Tag Kunai — v135

Source:live planning workbook1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0,Ninja Tools Simple Pool A22:T22,read2026-10-09. Exact snapshot:tag-kunai-source-v135.json. Maps PLN-TOOL-032.

Locked row:C rank/2TP,0 Chakra,0 signs,2-turn cooldown,78 base placement Accuracy. Consume1 Kunai and1 Explosive Tag. Power24 primary,Power14 up to2 additional eligible same-band enemies. Blast uses Explosive Tag Item Force plus Ninja Tools proficiency;placement uses Agility,Perception and Kunai proficiency. Requires equipped Priority Kunai and personally packed ready tag/ammunition. All six Kunai choices now fit14TP/six purchases.

## Runtime

Choose a living visible enemy in any legal band. Commitment snapshots its ID/band and up to2 additional visible same-side/same-band recipients in stable encounter order. One placement check against the primary;failure spends both supplies but deals no blast damage. Successful placement detonates once;each committed recipient receives its own damage/defense resolution,without another accuracy roll or target substitution. Dead/moved recipients are omitted without replacements. Area clears Clone;Substitution cancels only that recipient's blast. Guard,band walls,barriers and existing applicable damage reductions remain active. No critical hits,light deflection or recursive counters. Ordinary prepared weapon coating remains on the weapon;blast does not copy/deliver it.

Materials are paid atomically before damage:one personally ready tag from carried/retrieved stock and one personal Kunai. Another member's packed tag cannot pay. Missing either denies both entry points without fallback or partial payment. Saved timeline retains spent supplies and cooldown. No automatic grants to existing characters.

Friendly-fire working geometry:opposing sides have separate zones by default,so ally Front and enemy Front are not assumed co-located. Encounter authors can map side/band keys through activeMission.environment.blastZones,for example ally:Front→enemy:Front. That mapping is copied into combat and saved. An explicit actor.blastZone can override it. All living allies in the primary blast zone receive Power14;friendly recipients are disclosed in the preview. The user is not asked to confirm a separate hidden rule. The caster,if exposed,is processed last so self-KO cannot suppress the already-detonated other packets. Existing missions receive no invented shared zones automatically.

## Working choices and limits

The workbook specifies friendly-fire applicability but not its geometry or friendly target cap;the explicit shared-zone mapping and Power14/all exposed allies policy are working interpretations. Stable encounter-order secondary selection,one placement check,no scatter damage on miss,and primary24/secondary14 detonation semantics are working details. Future visual spatial geometry/mission authoring remains OPEN;this is not a full collision map or dynamic terrain system.

Blast damage bridge:authored Item Force24/14 × (1+.004×effective Ninja Tools),then existing variance/defenses. Strength,Control and Ninjutsu do not inflate it. Placement bridge:78+.15×(mean effective Agility/Perception/Kunai − effective target Agility),then existing accuracy modifiers/caps. Adaptive Kunai bonus applies to placement. These coefficients and defense order are working values,not locked workbook math. Current item qualities,material prices,ammo packing/acquisition/weight and Genin/later training remain OPEN.

## Verification

16 new tests pass;cumulative800 selected/797 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover legal14TP build,Item Force scaling,target cap/bands,atomic ownership/payment,misses,shared-zone friendly fire/preview/encounter reload,committed IDs,Clone/Substitution/barriers,coatings,reactions,KO and saved cooldown. No JSX edits/no fresh local full build. Verify exact-commit Vercel after publishing. No fresh live campaign/final visual review:prior automatic approval rejected Create new assignment due to save overwrite;NEVER bypass. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next and retained scope

24 Ninja Tools rows mapped,all six Kunai rows mapped,NOT all creator content/integrations. Next:source-check confirmed contact weapon chains (Staff/Sword/Chain & Sickle/War Fan/Chakra Blades) and Arsenal Scroll,then eligible B/A Summoning kits and canonical aliases/rows. Choose meaningful compatible batches after inspecting exact source requirements.

Keep ALL integrations:Fire Wall/Cinder Mine;alternative prerequisites/environment/combos;Thread links/objects/ammo;Sensory mission/range/confidence/clones;storage media/economy/other mission/gear/ammo;post-KO fields/special smoke contests;Ricochet geometry/attached payloads;Seal Break/Reserve/walls;prepared Dampening/upkeep/prep strain;ongoing mixed damage/older global defenses;Senbon alternate training/mastery acquisition;cross-system reaction precedence;authored shared blast-zone mission coverage. Nothing dropped.

Core30/30,Sensory21/21,Sealing23/23 remain separate counts. Finish ALL content and five-step desktop/mobile verification before multiple UI concepts for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs/scrolling,no Leadership,approved anime art/full remoteLFS. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED;no merge/force-push. Update GitHub and Drive each batch.
