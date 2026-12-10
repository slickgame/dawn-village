# War Fan defense and conduit — v144

Live source: Ninja Tools Simple Pool A44:T50, read October9,2026 America/New_York. Snapshot war-fan-defense-source-v144.json. Maps PLN-TOOL-071/073/074; War Fan7/7,49 Ninja Tools rows mapped. NOT full creator content or integration completion.

## Source behavior

- Deflecting Fan:D1,0 Chakra/0 signs,CD2. One eligible incoming physical projectile attack suffers−15 Accuracy. Learned automatic reaction; no separate main action/payment. Cooldown starts on the attempt,including a miss or decoy diversion. Multiple physical attempts within that attack share the modifier. Two defender own-turn completions restore readiness; saved cooldown prevents repeat use. An occupied/incapacitated,unequipped or Disarmed defender cannot react.
- Wind Screen:C2,8 Chakra/3 signs,CD3. Directed defended area for2 subsequent caster own turns. Hostile physical projectile attacks crossing it suffer−15 Accuracy. Select a conscious ally/self to choose the friendly band. This is a fixed area,not a recipient status or an alias for Crosswind Screen. Moving the selected ally or caster does not move the screen. The band/direction commit at activation and survive delayed casting/save reload. One Chakra cost; repeated incoming attacks remain affected during the lifetime. No damage absorption or large-ninjutsu negation.
- Wind Conduit:B3,passive. While a usable War Fan is equipped,damaging Wind Release techniques gain10% final damage. Strongest named Wind amplification replaces rather than adds to Conduit. Applied after mitigation/absorption and reflected in previews; zero absorbed damage stays zero. Not active for physical Fan Strike,other elements or nondamaging effects. No main action/cooldown/payment.

All require Priority War Fan and Wind affinity. Conduit uses a learned damaging Wind move as the current proficiency bridge. Repelling Gust plus these three choices costs8TP/four purchases. All7 Fan rows cost17TP/seven and intentionally do not fit14TP; no free purchases or budget increase. No automatic grants to existing characters.

## Working rules versus locked source

The source fixes ranks,costs,signs,cooldowns,−15 Accuracy,2 own turns and+10% final damage. The following are explicit WORKING bridges:

Deflecting Fan eligibility uses single-target non-elemental ranged weapon attacks,Power per packet≤30,excluding Heavy/AoE/Point Blank/oversized/automatic and mixed physical-copy sequences. Ordinary multi-hit physical attacks qualify as one attack. These conservative boundaries operationalize “eligible/meaningfully deflectable”; broader projectile geometry and mixed sequences remain tracked integration work. The shared conscious/unoccupied reaction gate and global reaction ordering remain subject to the retained cross-system reconciliation.

Wind Screen geometry models opposing-side projectiles entering the chosen friendly band or crossing it toward bands behind it. Friendly-origin shots and shots to bands in front bypass it. Physical projectile areas can be screened; elemental/ninjutsu/contact attacks bypass. This is the current formation-band proxy for a directed defended area; fine direction/obstacles/authored trajectories remain OPEN. It refreshes one screen per owner and uses the current owner-bound field lifecycle:owner KO disables it. Lifetime is activation completion plus2 subsequent own-turn completions. Post-KO persistent field policy remains OPEN with the prior field work. A completed screen does not require the fan to remain equipped; this is a placed technique,not Conduit. A cast still needs an eligible support target at resolution under existing cast rules.

Repeated screen/reaction/Crosswind −15 modifiers use the strongest same-family Accuracy penalty rather than stacking. Existing Accuracy floor/cap and global defense order remain working calibration. Deflecting Fan is spent even if a screen already provides the same penalty; reserving reactions by player preference is not introduced.

Conduit training is represented by a learned damaging Wind technique,not invented usage counters. Alternate mastery/mentor routes remain OPEN. Runtime named amplification records use keyed windAmplifications entries with fractional bonus and optional owner-turn expiry; only the strongest active entry applies. There are no newly invented named amplification techniques. Future named effects must use this adapter. Global mixed damage,critical/rounding and other amplification reconciliation remain OPEN.

## Verification

16 focused tests pass;949 selected/946 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover creator budget/training,passive/reaction action suppression,preview purity,attempt consumption,cooldown,multihit/exclusions,disarm/control/equipment,area geometry/own-turn lifetime/KO,saved fixed-band cast with one payment,highest-only amplification and final damage after Barrier. No JSX edits/local full build/fresh live campaign. Exact-commit Vercel checked after publication. Prior automatic rejection of Create new assignment due to possible save overwrite remains binding.

## Next and retained scope

Chakra Blades and Arsenal Scroll,then eligible B/A Summoning and remaining canonical moves. Preserve ALL unfinished integrations:Fire Wall/Cinder Mine,alternative prerequisites,environment/combos,Thread/Sensory/storage/gear/ammo,post-KO fields/smoke,Ricochet/payloads,Seal Break/Reserve/walls,Dampening/upkeep/preparation strain,Senbon training,mixed damage/global defense/reaction ordering,blade/Genin/custom movement adapters and blast-zone authoring. Adult Genin18+/intro-age and unrelated GitHub Actions startup issues remain. Nunchaku,Tonfa,Dagger,Claws,Bow,Crossbow remain unconfirmed. After full content:five-step desktop/mobile creator verification,then multiple UI concept examples for approval BEFORE redesign.
