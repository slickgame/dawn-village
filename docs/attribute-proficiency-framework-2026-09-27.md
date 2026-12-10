# Approved Attribute and Proficiency Framework

Approved: 2026-09-27  
Project: Village in the Dawn / Dawn Village  
Status: Approved planning baseline for implementation and balance testing. This record does not claim that these formulas are already implemented.

## Approval and scope

The user approved the mathematical framework discussed in this conversation, adding an explicit requirement that physical contact moves use Strength plus Taijutsu or relevant weapon proficiency, while ranged chakra attacks use Control plus Ninjutsu proficiency.

This is the current planning baseline for attributes and their derived values. It supersedes older planning language that left the normal attribute hard cap unspecified. Exact unprovided coefficients and implementation details remain open; example values remain examples. The older proposed character-creation allocation budget (baseline 60, 140 allocation points, escalating costs, creation cap 90) is a separate decision and is not approved by this record.

Planning only: preserve existing gameplay, saves, growth data, artwork, and current implementations until an implementation task explicitly applies the approved design. Keep PR #38 draft and unmerged.

## 1. Shared diminishing returns

Retain seven raw attributes: Vitality, Strength, Agility, Chakra, Control, Perception, Resolve. Apply the same effective-value curve to attributes and proficiency.

For raw value A, first let a = min(100, max(0, A)):

E(A) = min(a, 60) + 0.5 × min(max(a − 60, 0), 20) + 0.25 × min(max(a − 80, 0), 20).

| Raw interval | Benefit per additional raw point |
| --- | --- |
| 0–60 | 1 effective point |
| 61–80 | 0.5 effective points |
| 81–100 | 0.25 effective points |
| Above 100 | No additional normal benefit |

First soft cap: 60. Second soft cap: 80. Normal hard cap: 100. Maximum effective value: 75.

| Raw value | Effective value |
| --- | --- |
| 20 | 20 |
| 40 | 40 |
| 60 | 60 |
| 80 | 70 |
| 100 | 75 |

Individual growth ceilings remain separate from this curve. For example, a character can currently have a Strength ceiling of 57; promotion or a rare event can raise that ceiling. Growth ceilings determine how far a character can develop, while the effective-value curve determines the benefit of that development. This approval does not define above-100 exceptional scaling or authorize a destructive migration of existing values.

Preserve the approved rank gap: starting Jonin are substantially stronger overall than fresh Genin; a gifted Genin can occasionally exceed a Jonin's weakest attribute.

## 2. Core attribute formulas

| Attribute | Primary formula | Additional role |
| --- | --- | --- |
| Vitality | Maximum HP = 40 + 2 × E(Vitality) | Physical condition resistance and injury resilience |
| Strength | Contact damage multiplier = 1 + E(Strength)/100 | Grapples, pushes, physical restraint |
| Agility | Turn-meter speed = 100 + 0.4 × E(Agility) | Evasion contribution = 0.15 × E(Agility) percentage points |
| Chakra | Maximum chakra = 20 + E(Chakra) | Primarily reserves |
| Control | Non-contact chakra damage multiplier = 1 + E(Control)/100 | Casting reliability, reduced chakra waste, delicate chakra work |
| Perception | Contribution to defined detection, analysis, and mission checks; exact coefficients remain open | Explicitly tagged sensory/ocular techniques |
| Resolve | Contribution to genjutsu potency and mental resistance | Maintaining concentration under disruption |

Agility's meter bonus is intentionally restrained because it improves both action frequency and evasion. Evasion contribution is an input to the hit calculation, not a second independent dodge roll.

| Raw attribute | Vitality: maximum HP | Chakra: maximum reserves | Strength/Control damage multiplier | Agility meter speed | Agility evasion contribution |
| --- | --- | --- | --- | --- | --- |
| 20 | 80 | 40 | ×1.20 | 108 | 3% |
| 40 | 120 | 60 | ×1.40 | 116 | 6% |
| 60 | 160 | 80 | ×1.60 | 124 | 9% |
| 80 | 180 | 90 | ×1.70 | 128 | 10.5% |
| 100 | 190 | 95 | ×1.75 | 130 | 11.25% |

Perception mission uses include avoiding/detecting traps and finding treasure chests. Combat uses include analyzing enemies for the bingo book, identifying the real enemy among clones, and scaling specified sensory/ocular abilities (the design references include Byakugan/Sharingan-like functions). Analysis and detection must create tangible tactical benefits such as exposing weaknesses.

## 3. Move scaling — explicit user correction incorporated

| Move type | Main attribute | Relevant proficiency |
| --- | --- | --- |
| Punches, kicks, unarmed grapples | Strength | Taijutsu |
| Sword strikes and other weapon contact attacks | Strength | Relevant weapon proficiency |
| Fire projectiles, water jets, ranged chakra attacks | Control | Ninjutsu |
| Thrown weapons | Strength for damage | Relevant weapon/tool proficiency for handling, accuracy, and the applicable move multiplier |
| Genjutsu | Resolve | Genjutsu |
| Sensory/ocular techniques | Perception when the technique specifies it | The proficiency explicitly assigned to that technique |
| Chakra-enhanced contact attacks | Defined Strength/Control split | One relevant proficiency or an explicitly defined split |

Physical contact moves therefore use Strength AND Taijutsu/weapon proficiency, as appropriate. Ranged chakra attacks use Control AND Ninjutsu proficiency. Proficiency is not omitted from either damage calculation.

Non-contact does not automatically mean chakra damage: a thrown kunai does not scale with Control merely because it is ranged.

For a hybrid move, use weighted attribute contributions rather than two full multipliers. Example only: a chakra-enhanced contact move can use 70% effective Strength + 30% effective Control. The exact split belongs to the move definition.

Use one relevant proficiency per move unless the move explicitly defines a split. Never stack full Taijutsu, weapon, and Ninjutsu proficiency bonuses by default.

## 4. Damage and proficiency

Damage = move power × attribute multiplier × proficiency multiplier × mitigation.

Proficiency multiplier = 1 + 0.004 × E(relevant proficiency).

The proficiency damage contribution reaches +30% at raw proficiency 100 (effective value 75). The attribute damage contribution reaches +75% at raw attribute 100. Attributes establish capability; proficiency adds trained effectiveness.

Example: a 20-power punch with effective Strength 60 and proficiency multiplier 1.20 deals 20 × 1.60 × 1.20 = 38.4 damage before mitigation. Final damage rounding remains to be specified.

| Proficiency | Main contributions |
| --- | --- |
| Taijutsu | Physical technique accuracy, damage, and physical disruption success |
| Relevant weapon/tool proficiency | Weapon handling, accuracy, damage, and applicable weapon disruption success |
| Ninjutsu | Ninjutsu execution, damage, and applicable secondary-effect success |
| Genjutsu | Illusion application, resistance, and advanced illusion execution |
| Relevant specialty proficiency | Medical effectiveness, sensing, sealing, and other explicitly assigned specialist functions |

## 5. Control and chakra efficiency

Each jutsu has a minimum/base chakra cost. Lower Control adds waste; higher Control approaches that minimum.

Actual chakra cost = base cost × [1 + 0.5 × (1 − E(Control)/75)].

| Raw Control | Cost for a base-cost-10 jutsu, before rounding |
| --- | --- |
| 20 | 13.67 |
| 40 | 12.33 |
| 60 | 11.00 |
| 80 | 10.33 |
| 100 | 10.00 |

Round only the final cost and show the payable amount before confirmation. The rounding convention remains to be specified. This formula never reduces a jutsu below its base cost.

Control and relevant proficiency both influence casting reliability. Reserve casting-failure rolls for difficult or incompletely mastered techniques. Routine, mastered techniques should cast reliably. Casting success and whether the attack hits are distinct concepts; avoid gratuitous failure layers on ordinary actions. The exact difficult-technique success formula and failure costs remain open.

Balance concern: Control affects damage, efficiency, reliability, and healing. Keep its individual benefits modest and let proficiency carry much of execution reliability so Chakra reserves remain valuable.

## 6. Resolve and genjutsu

Retain Resolve provisionally as mental power and stability, with Genjutsu proficiency representing learned illusion skill. A physically focused ninja can resist illusions without being an accomplished illusionist.

Genjutsu application chance, in percentage points:

Technique base chance
+ 0.15 × [E(attacker Resolve) − E(defender Resolve)]
+ 0.10 × [E(attacker Genjutsu proficiency) − E(defender Genjutsu proficiency)].

Clamp the final chance to 10–95%, except explicit immunities or guaranteed effects. With equal attributes and proficiency, a technique with 65% base chance stays at 65%. Exact genjutsu potency and concentration-interruption coefficients beyond this application formula remain open.

Resolve also supports maintaining concentration under disruption, giving it a role outside a Genjutsu-focused build.

Do not make surviving KO Resolve's primary purpose or add a generic survival roll from this record. Zero HP remains incapacitation rather than automatic death. Injury severity, treatment, and extraction govern the subsequent outcome; Vitality can contribute to resilience. Confirmed player Jonin death remains Game Over.

## 7. Other derived combat values

| Derived value | Approved baseline/direction |
| --- | --- |
| Accuracy | Move base accuracy + relevant proficiency contribution − target evasion + situational modifiers |
| Critical chance | Start at 5%; increase through appropriate moves, traits, equipment, and openings |
| Critical damage | Start at ×1.5; increases should be uncommon |
| Debuff application | Move base chance + relevant proficiency contribution − appropriate resistance |
| Physical mitigation | Armor, Guard, cover, and defensive techniques |
| Chakra mitigation | Barriers, elemental interactions, and defensive techniques |
| Healing strength | Control plus Medical Arts proficiency |
| Casting time | Technique-defined, with limited proficiency improvements |
| Condition duration | Mostly fixed by the technique rather than continuously inflated by attributes |

Use the appropriate debuff defense: Resolve against illusions, Strength against grapples, and Vitality against physiological effects, with move-specific exceptions. Exact general debuff coefficients, non-genjutsu probability caps, and resistance formulas remain to be specified.

Ordinary critical hits do not automatically multiply debuff strength or duration. A critical punch can deal more damage without causing a much longer stun.

These are derived values rather than new core attributes. Use the shared diminishing-return curve for proficiency contributions. Additional caps for derived values other than those explicitly supplied above remain open, rather than silently invented.

## 8. Implementation and balance follow-up

This approved planning baseline is ready for a separate implementation pass. Before claiming it is implemented or balanced:
- Reconcile it with existing combat, turn-meter, growth, resource, and save behavior.
- Define remaining coefficients, rounding, technique mastery thresholds, failure costs, and move-specific hybrid/proficiency tags.
- Check comparable physical, chakra, illusion, weapon, and sensory builds.
- Check that Agility does not dominate action economy, Control does not replace Chakra investment, and Perception produces useful combat outcomes.
- Preserve individual growth ceilings, rank-gap design, and the separate character-creation budget decision.

## HP and damage calibration companion

The follow-up [HP and damage calibration baseline](attribute-hp-damage-calibration-2026-09-27.md) keeps the approved HP and offensive formulas, checks them against the current E/D/C move powers, supplies rounding and variance recommendations, defines reference hits-to-KO gates, and specifies the automated balance tests required before implementation can be called balanced.

Its main planning conclusion is that the current early move catalogue already falls into a usable damage range under the approved formulas, so a wholesale base-power rewrite is not required before proficiency design. The calibration remains a test baseline rather than a claim that the production resolver has been migrated or fully balanced.

## Medical Arts specialty companion

The follow-up [Medical Arts specialty framework](medical-arts-specialty-framework-2026-09-27.md) defines Medical Arts as a broad specialty distinct from per-technique mastery. It records the approved Healing / Combat Medicine / Toxins branch structure, starting Medical-Jōnin package, creation-cap guardrail, self-healing direction, 0-HP stabilization rule, injury/hospital role, modest medical-item scaling, poison ownership, cross-specialty branches and the rule that passives can be unlocked through proficiency, branches, mastery, training, mentors, traits, quests and breakthroughs rather than being automatic at every score threshold.

Its numeric tuning that has not been explicitly balance-tested remains provisional. The structural decisions are planning direction only and do not claim production implementation. [Drive planning copy](https://docs.google.com/document/d/1bVlWiNKJgqkbOI9tZD3CDCqFbGKn2IVyPoC0VLfQFfI/edit).

## Source references

- User approval and proficiency correction in the attribute planning conversation, 2026-09-27.
- [Systems, Mechanics & Balance Notes](https://docs.google.com/document/d/1aeJOShuerVGOREaZTCluOxrZbn0B44w_a9rqNuivpBY/edit).
- [Jonin Creation & Starting Technique Framework](https://docs.google.com/document/d/1ae__YkRl-uY_3BdOfOWYHoOuFXB1lkyfAIngN8M0rzc/edit).
- [Current attribute definitions](https://github.com/slickgame/dawn-village/blob/feature/mission-routes-v33/src/gameData.js), for implementation context only; not evidence that the new formulas are already live.
