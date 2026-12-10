# Taijutsu and Bukijutsu creator batch — v176

v176 reconciles all 29 open Taijutsu and Bukijutsu starting rows. It adds 19 creator purchases, updates the existing Low Sweep, and links nine workbook IDs to existing weapon arts. Source identity, listed rank and TP, and a legal starting build are verified for all 29. The full audit records **159 of 193** eligible rows with verified starting builds, up from 130. The workbook lists 30 additional rows as outside creation. [Full audit](./canonical-creator-audit-v176.md) · [Physical source snapshot](./source-physical-v176.json)

## New or updated combat techniques

| Rows | Implementation |
| --- | --- |
| TAI-002, TAI-004, TAI-005, TAI-016 | Low Sweep uses the saved Sweeping Kick ID and adds a damaging-hit Trip contest with Delay. C-rank Guard Breaker pressures ordinary Guard while the existing D-rank Guard Break retains its own purchase and behavior. Counterstep prepares one defensive contest and reply. Guard Counter is a learned passive reply to eligible Guard or parry resolution. |
| TAI-007, TAI-008, TAI-010, TAI-011, TAI-012 | Whirlwind Kick distributes a single damage budget across up to three frontmost enemies and contests Push. Chakra-Driven Palm requires Primary Taijutsu, Guard Breaker and Control 80. Hook Strike rewards timing against Guard or evasion. Rising Knee exploits a destabilized target or a recent low strike. Spinning Heel risks extra damage on a miss. |
| TAI-013, TAI-014, TAI-015, TAI-017 | Shoulder Throw contests leverage and displacement. Leg Reap chips and contests Trip. Clinch Break contests a physical hold and can retreat. Rush Combo shares a budget across three increasingly difficult hits. |
| TAI-018, TAI-020, TAI-021 | Burst Step spends the main action at zero Chakra. One band adds zero base recovery and two add ten, with normal boundaries, hazards and distortion. Retreating Kick has an opt-in retreat. Driving Shoulder waives the first band’s base approach recovery. |
| BUK-003, BUK-011, BUK-013, BUK-014 | Wire Snare has direct and placed modes using a ready Wire Charge. Ricochet Throw needs usable hard-surface geometry. Explosive Tag Volley commits two projectiles and two ready Tags to one enemy band. Senbon Nerve Strike uses equipped Senbon and the creator’s Senbon anatomy training checkbox. |

Creator thresholds such as Agility 70, Perception 85 and moderate Taijutsu 75 are working values for qualitative workbook gates. Fast recovery discounts and contest weights are working combat tuning. Low Sweep preserves the previously shipped Sweeping Kick power, accuracy and cooldown so existing builds keep their tuning. BUK-012 is implemented as the alternate Trip Line command for the learned D-rank Wire Snare, with no separate creator purchase. BUK-111 and BUK-202 remain excluded duplicate rows.

## Existing weapon identities and remaining combat differences

| Source | Shipped identity | Combat comparison still open |
| --- | --- | --- |
| BUK-002 | Shuriken Volley | Focused attack instead of the workbook’s cluster or split modes. |
| BUK-004 | Explosive Tag Kunai | Existing placement accuracy and splash geometry differ from the workbook. |
| BUK-005 | Senbon Barrage | Existing grouped target selection differs from the authored repeated or clustered targeting. |
| BUK-101 | Sword Quickdraw | A readied sword supplies a bonus in the existing action. The workbook requires ready state. |
| BUK-102 | Crosscut | Existing two-hit Bleed attack. The workbook emphasizes Guard and exposed targets. |
| BUK-103 | Deflecting Guard | Existing cooldown is two turns and acquisition does not require Sword Quickdraw. |
| BUK-110 | Quickdraw Counter | Existing power 22, accuracy 86, cooldown three and Bleed. The source lists 18, 82 and two. |
| BUK-112 | Guard Break Cleave | Existing power 32, accuracy 68, cooldown two, Guard bypass and Defense Down. Source accuracy and suggested gates differ. |
| BUK-210 | Staff Sweep | Existing Reach attack hits the frontmost band and applies Delay. The source describes a Front attack with Trip or Push. |

## Remaining creator work

- Next grouped batch covers the **14 open Genjutsu and Medical Ninjutsu rows**. Compare likely aliases, separate overlapping ranks, verify purchase chains, and test effects and persistence through combat.
- Follow with the **20 remaining elemental and general Ninjutsu rows** across Earth 6, Water 5, general Ninjutsu 4, Lightning 3 and Fire 2.
- Review the retained combat parity decisions, environmental and campaign integrations, and the five-step creator on desktop and mobile. Verify a fresh save through squad assignment, mission entry and reload before calling character creation complete.
