# Kunai foundations — v133

Source:live planning workbook1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0,Ninja Tools Simple Pool A20:T25,read2026-10-09 UTC. Exact six-row snapshot:kunai-source-v133.json. This batch maps PLN-TOOL-030/031/033;032/034/035 remain OPEN.

| Move | Rank/TP | Chakra/signs/CD | Power/Accuracy | Source effect |
|---|---|---|---|---|
| Kunai Rush | D/1 | 0/0/0 | 11/88 | Physical contact attack;no thrown ammo |
| Deflecting Kunai | D/1 | 0/0/2 | Weapon contest | One eligible light physical attack;success halves physical damage |
| Wire-Anchored Throw | C/2 | 0/0/2 | 12/84 | Spend1 kunai+1wire;landed Pull one band toward Front,Slow−20% one target turn;blocked Pull becomes Delay10 |

All require equipped Priority Kunai;creator access requires Ninja Tools. Three purchases4TP. Rush obeys contact approach and enemy screening. Wire uses personally ready wire from carried/retrieved stock,not another member's inventory;personal Kunai counter is paid once including miss/Clone/Substitution. Missing either resource rejects before either is spent. Barrier absorbs HP damage but landed Wire still attempts displacement/applies Slow. Anchoring Seal blocks movement and is consumed;Delay fallback still applies. Boundary/field hazards run on movement,stop on KO;stronger existing Slow is preserved. Coating remains one application maximum. Saves retain paid supplies,conditions and cooldowns. No automatic grants to existing characters.

## Working values and limits

Deflecting Kunai uses the existing prepared-reaction interaction:spend a main action to prepare one reaction lasting2 own turns or until the next eligible landed packet. It consumes its opportunity on success or failure. The source specifies one reaction but not preparation timing or duration;these are working policies. Missed attacks do not consume it. An eligible packet is weapon/Taijutsu physical damage,Power per packet<=20,not elemental/area/Heavy/automatic/noReactions,and requires Kunai still equipped. The20 light cutoff is working,not locked. A multi-hit technique consumes the reaction on one eligible packet only. Existing Wind deflection resolves first;Guard/barriers still apply afterward. Counter Throw/Adaptive events are NOT claimed integrated yet.

Contest working bridge:60+.35×(defender mean effective Agility/Perception/Kunai proficiency − attacker mean effective Agility/Perception/weapon proficiency),rounded and clamped10–90. Source fixes a weapon contest but no coefficient. Success multiplies one physical packet by.5;it does not automatically cancel status riders. Accuracy/damage scaling otherwise reuse physical projectile formulas with Kunai proficiency,even for contact Rush. Coefficients,caps,variance,global defense order and training/economy policies remain working. Accuracy previews disclose prepared defense and a conservative range.

Wire leaves no persistent reusable tether:one paid charge per use. Longer-lived Thread objects/links,wire recovery,item quality/ammo packing/acquisition/weight,Genin and later-training adapters remain OPEN. Old Kunai Throw/Feint and other aliases are not silently replaced. Source-required friendly-fire/explosive rules belong to the still-open Explosive Tag Kunai batch.

## Verification

20 new tests pass;cumulative766 selected/763 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover creator gates,contact targeting,deflection contest/exclusions/expiry/actual mitigation,wire ownership/payment,Pull/Delay/anchors/barriers/diversions,hazards,coating and reload. No JSX edits or fresh local full build. Verify exact-commit Vercel after publication. No fresh live campaign/final visual review;earlier automatic approval rejected Create new assignment due to save overwrite;NEVER bypass. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next and full retained scope

21 Ninja Tools rows mapped,3/6 Kunai rows mapped,NOT full creator completion. Next:Explosive Tag Kunai,Counter Throw and Adaptive Kunai Form with exact blast/friendly-fire/material and nonrecursive reaction lifecycle. Then remaining confirmed contact weapons/Arsenal Scroll,eligible B/A Summoning kits and canonical aliases/rows.

Keep ALL integrations:Fire Wall/Cinder Mine;alternative prerequisites/environment/combos;Thread links/objects/ammo;Sensory mission/range/confidence/clones;storage media/economy/other mission/gear/ammo;post-KO fields/special smoke contests;Ricochet geometry and attached payloads;Seal Break/Reserve/walls;prepared Dampening/upkeep/prep strain;ongoing mixed damage/older global defenses;Senbon alternate training/mastery acquisition. No source extension dropped.

Core30/30,Sensory21/21,Sealing23/23 are separate counts. Finish ALL content and five-step desktop/mobile verification before multiple UI concepts for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs/scrolling,no Leadership,approved anime art/full remoteLFS. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED;no merge/force-push. Update GitHub and Drive after each batch.
