# Chakra Blades full chain — v145

Live source: Ninja Tools Simple Pool A51:T57,read October9,2026 America/New_York. Snapshot chakra-blades-source-v145.json. Implements PLN-TOOL-080–084:Chakra Blades5/5,54 Ninja Tools source rows mapped. NOT full creator content/integration completion. Adjacent Arsenal Scroll rows in the snapshot remain unimplemented.

## Source moves

| Move | Rank/TP | Chakra/signs/CD | Attack |
|---|---|---|---|
| Chakra Edge | D/1 | 4/0/0 | Contact Power14,Accuracy88 |
| Extended Edge | C/2 | 7/0/1 | Reach Power20,Accuracy86,ignore10% ordinary physical mitigation;requires Edge |
| Twin Chakra Rush | C/2 | 8/0/1 | Contact Power10×2,Accuracy84 each;requires Edge |
| Piercing Chakra Slash | B/3 | 12/0/2 | Contact Power28,Accuracy82,ignore20%;requires Extended Edge |
| Resonant Sever | A/5 | 18/0/4 | Heavy Contact Power36,Accuracy80,ignore30%;requires Piercing Slash;no extra status |

All require equipped Priority Chakra Blades; no Wind affinity requirement. Full set13TP/five purchases. Capstone path excluding Twin Rush11TP/four. Existing14TP/seven limits remain. No free predecessors or automatic grants to existing characters.

Source damage weights:70% Strength/30% Control plus Chakra Blades proficiency. Uses the working effective-attribute multiplicative bridge:Power×(1+(.7E(Strength)+.3E(Control))/100)×(1+.004E(Chakra Blades)). Weapon-specific familiarity is stored without rewriting the source base Power/Accuracy. Ninjutsu and Chakra reserves do not independently scale these strikes. All five have0 signs; Chakra is paid once per action,including misses/diversions. No ammunition consumed. Twin Rush rolls two independent attacks and shares one payment/cooldown; ordinary defenses are processed per packet. Clone/Substitution and KO retain shared sequence rules.

Extended Edge uses the existing Reach formation rules:Mid can attack the opposing frontmost occupied band without shifting;Back approaches Mid. It does not bypass screening. Other four attacks use Contact and normal approach requirements. Resonant Sever is Heavy as explicitly described by the source.

## Ordinary mitigation and working interpretation

“Ignore10/20/30%” is implemented as a relative reduction of eligible mitigation,not flat percentage-point removal. Example:50% ordinary Guard becomes45/40/35% mitigation,so100 incoming damage becomes55/60/65. Unguarded raw damage is unchanged. Preview and execution share this behavior.

Current eligible ordinary channels are unassisted ordinary Guard (including its guard-training reduction) and an explicitly physical-source,unrestricted Defense Up buff. Protect,relationship cover,contact/projectile cover,sealing/chakra defenses,puppet defenses,band walls and Barrier retain their existing protection. Multiple defense layers still use the shared strongest-layer rules. Only ordinary layers are penetrated; full chakra absorption remains zero HP damage.

The source fixes the penetration amounts and protected categories. Relative interpretation and source-tag classification are WORKING mappings to the current runtime; future armor/equipment instances and global mitigation/source classification remain OPEN. Physical buff magnitude,shared effective-stat coefficients/Accuracy bridge,defense ordering and rounding remain working calibration. Alternative mentor/usage mastery routes remain OPEN; learned predecessors represent current creator mastery.

These explicitly chakra-enhanced weapon actions participate in current Chakra Lock,Chakra strain and suppression integration. Suppression currently reduces the whole derived attack output by10%,following the shared chakra-derived action bridge; a component-wise70/30 suppression model remains part of the retained mixed-damage reconciliation rather than a locked new rule. No elemental conversion or extra Bleed/status is invented.

## Verification

15 focused tests pass;964 selected/961 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Coverage:legal full/capstone builds,source values/gates,hybrid weighting and familiarity,Reach/screening,relative penetration versus protected layers,preview/runtime agreement,Barrier,no extra status,one payment/two attacks,miss/Clone/Substitution,Chakra Lock/strain/suppression,saved cooldowns and no auto grants. No JSX edits/local full build/fresh live campaign. Exact-commit Vercel checked after publication. Prior automatic rejection of Create new assignment due to possible save overwrite remains binding.

## Next and retained work

Arsenal Scrolls:live-source Storage Draw with genuinely prepacked stored weapons and equip lifecycle,then paid stored-projectile attacks and remaining scroll chain. Do not create free weapons/ammunition or equate general Fuinjutsu storage with prepared weapon-scroll requirements. Then eligible B/A Summoning,remaining canonical rows and ALL retained integrations.

Keep Fire Wall/Cinder Mine,alternative prerequisites,environments/combos,Thread/Sensory/storage/gear/ammo,post-KO fields/smoke,Ricochet/payloads,Seal Break/Reserve/walls,Dampening/upkeep/preparation strain,Senbon training,mixed damage/global defenses/reaction ordering,blade/Genin/custom movement adapters,blast-zone authoring and War Fan directed-area/reaction/amplification adapters. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. Full content first,then five-step desktop/mobile verification,then multiple UI concepts for approval BEFORE redesign.
