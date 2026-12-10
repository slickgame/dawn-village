# War Fan attack chain — v143

Live source: planning workbook `Ninja Tools Simple Pool!A44:T50`, read October 9, 2026 (America/New_York). Preserved in war-fan-source-v143.json. Four source rows mapped: PLN-TOOL-070/072/075/076. War Fan 4/7; Ninja Tools 46 mapped rows. This is NOT full creator completion.

## Implemented source rules

| Move | Rank/TP | Chakra/signs/CD | Attack and effect |
|---|---|---|---|
| Fan Strike | D/1 | 0/0/0 | Physical Contact Power12, Accuracy88; Strength + War Fan proficiency |
| Repelling Gust | C/2 | 8/3/2 | Up to2 selected enemies in one band; Wind Power16, Accuracy88; landed push one band Back, or Delay10 if unable |
| Cutting Gale Fan | B/3 | 12/5/2 | Requires Repelling Gust; up to3 enemies, Wind Power20, Accuracy82; landed Delay10 |
| Tempest Fan | A/5 | 20/9/4 | Requires Cutting Gale Fan; up to4 enemies across any bands; Wind Power24, Accuracy80; landed push one band Back and Delay15; blocked push adds nothing |

All require Wind affinity, Priority War Fan and an equipped usable War Fan. Creation and runtime gates apply. The Wind chain is10TP/three purchases; adding Fan Strike is11TP/four. Existing14TP/seven purchase limits remain. No auto grants or ammunition consumption. No free prerequisites.

Wind damage uses Control and equally weighted Ninjutsu/War Fan proficiency. Physical Fan Strike uses Strength/War Fan. Each selected target rolls independently; one Chakra payment/cooldown per action. Committed target IDs survive delayed casts and save/reload; departed one-band targets are skipped without replacement. Hidden targets remain invalid. Area attacks disperse ordinary Clone decoys under the shared rules; Substitution prevents the affected target's damage and riders.

Push is a landed rider, not an extra probability roll or positive-HP-damage gate. Guard/Barrier absorption does not cancel it. Anchoring, forced-movement immunity, blocked boundaries and Back positioning prevent movement. A ready Anchoring Seal is consumed only when it actually blocks otherwise legal movement. Gust then falls back to Delay10; Tempest retains Delay15 only. Traversed boundary hazards/fields run normally and may cause KO; no subsequent rider is applied to a knocked-out recipient. Shared external Delay cap35 remains.

## Working implementation choices and retained scope

The source locks attributes, proficiency weights, bases, targets, costs and riders. The multiplicative Control/proficiency coefficients reuse the current canonical weapon/copy bridge: Power × (1+E(Control)/100) × (1+.004×mean(E(Ninjutsu),E(War Fan))). Effective-value curves, normal technique accuracy, affinity output bonus, mitigation/rounding and economy remain shared WORKING calibration, not newly locked source rules. Existing B/A nature access gates remain (B requires Primary/Secondary Ninjutsu; A Primary Ninjutsu). Learned predecessors are the current mastery bridge; alternate mentor/usage routes stay open.

Cutting Gale Fan says up to3 enemies without a specific band restriction: current broad attack selection permits any bands, explicitly a working geometry choice. Tempest any-band geometry and Gust one-band geometry are source-explicit. No environmental destruction, new Wind combo, projectile interception, automatic coating delivery or named amplification is implied.

Deflecting Fan (PLN-TOOL-071), Wind Screen (073) and Wind Conduit (074) remain OPEN next. Wind Screen must use directed defended-area/own-turn rules, not merely alias the existing Crosswind Screen recipient buff. Conduit needs strongest-only named amplification and equipment lifecycle checks. Deflecting Fan needs one eligible physical-projectile attack and exclusion/consumption checks. All seven War Fan moves total17TP, deliberately exceeding14TP; no budget increase is planned.

## Verification

19 focused tests pass. Cumulative selected suite:933 tests,930 pass,3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Four older v89/v10 failures remain separately tracked. Tests cover source gates/budget/scaling, independent targets, push/blocked fallbacks, anchoring, defenses, hazards/KO, Delay cap, saved delayed casts with one payment, preview purity and no auto grants. No JSX edits or local full build; exact-commit Vercel checked after publication. No fresh live campaign test: prior automatic rejection of Create new assignment due to possible save overwrite remains binding.

## Next

Complete the three War Fan defense/passive rows, then Chakra Blades/Arsenal Scroll, eligible B/A Summoning, remaining canonical rows and ALL retained integrations. Prior Fire Wall/Cinder Mine, alternative prerequisites, environments/combos, Thread/Sensory/storage/gear/ammo, post-KO fields/smoke, Ricochet/payloads, Seal Break/Reserve/walls, Dampening/upkeep/preparation strain, Senbon training, mixed damage/global defenses/reactions, blade/Genin/custom movement adapters and blast-zone authoring remain tracked. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. Full content completion precedes five-step desktop/mobile creator verification, then multiple UI concepts for approval before redesign.
