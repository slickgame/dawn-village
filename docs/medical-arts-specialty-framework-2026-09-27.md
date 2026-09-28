# Medical Arts Specialty Framework

Project: Village in the Dawn / Dawn Village  
Planning status: Approved structural direction with provisional numeric tuning where explicitly noted.  
Date: 2026-09-27  
Repository: `slickgame/dawn-village`  
Branch: `feature/mission-routes-v33`  
PR #38 must remain draft and unmerged.

Drive planning copy: https://docs.google.com/document/d/1bVlWiNKJgqkbOI9tZD3CDCqFbGKn2IVyPoC0VLfQFfI/edit

This document defines Medical Arts as a broad specialty proficiency. It complements the approved attribute/proficiency framework and the existing per-technique proficiency/mastery system. It does not claim that these rules are implemented in production combat.

## 1. System separation

Medical Arts is a broad trained specialty.

- **Control** = precision and efficiency of chakra manipulation.
- **Medical Arts** = trained medical knowledge and medical-jutsu capability.
- **Technique mastery/proficiency** = experience with one specific technique such as Healing Palm, Nerve Release or a chakra-scalpel technique.

Do not merge these layers.

A character can have high Medical Arts and still be inexperienced with a newly learned technique. Conversely, a character can become very practiced with one medical technique without automatically becoming a master surgeon.

## 2. Medical potency

Recommended broad scaling baseline:

`Medical Potency = 0.35 × E(Control) + 0.65 × E(Medical Arts)`

`Healing = Base Healing × [1 + Medical Potency / 100]`

Medical Arts intentionally carries more weight than Control. Control supplies precision; Medical Arts supplies the trained knowledge of what to do with that precision.

The shared 60/80 diminishing-return curve applies to both inputs.

This scaling should make higher Medical Arts useful without making an entry technique such as Healing Palm scale into the strongest heal in the game. Higher-level progression should come primarily from unlocking better techniques, stronger base values, cures, stabilization, injury care, passives and cross-specialty branches.

## 3. Capability bands

| Raw Medical Arts | Capability direction |
| ---: | --- |
| 0–19 | Untrained. Ordinary supplies, bandaging and basic first aid only. |
| 20–39 | Field Medicine. Better stabilization, basic poison/antidote knowledge, improved medical-item use and common-condition treatment. |
| 40–59 | Medical-Nin. Entry chakra healing, Healing Palm tier, specific cures, simple chakra-assisted treatment and entry poison techniques. |
| 60–79 | Combat Medic. Strong field healing, KO stabilization, broader cures, combat self-treatment, serious poison/antidote work and Medical + Taijutsu offense. |
| 80–89 | Expert Medic. Advanced surgery, severe-injury treatment, difficult toxins and high-grade restorative techniques. |
| 90–99 | Master Medic. Critical organ/nerve treatment, very difficult injury recovery, advanced research, elite poison/antidote work and strongest conventional medical techniques. |
| 100 | Pinnacle normal Medical Arts. Endgame conventional medical capability, but still not ordinary resurrection or limb regeneration. |

The bands define capability direction rather than automatically granting every technique below a threshold.

## 4. Character-creation guardrail

A Medical-specialist Jōnin must not begin at 100/100 Medical Arts. Character creation needs meaningful room for in-campaign development.

Use three separate concepts:

- **Starting floor**: what selecting Medical Arts as the primary specialty grants automatically.
- **Creation cap**: the highest Medical Arts value the player may buy during character creation.
- **Potential ceiling**: how far that character may eventually develop through campaign play.

Recommended first calibration, still subject to later balance testing:

| Medical investment | Starting floor | Creation cap | Typical long-term potential |
| --- | ---: | ---: | ---: |
| Primary Specialty | about 55 | about 70 | about 85–100 |
| Invested secondary | about 20 | about 50–55 | about 75–90 |
| Little/no investment | 0 | about 30–40 | character-specific |

The important locked rule is that **creation cap < long-term ceiling**. Exact starting numbers remain tunable.

## 5. Starting Medical Jōnin package

Selecting Medical Arts as the primary specialty should automatically provide:

- **Healing Palm**
- **Emergency Stabilization**

The player then chooses approximately **two additional medical techniques** from the eligible starting pool, subject to prerequisites.

This allows two Medical Jōnin with similar Medical Arts scores to begin with different practical kits.

Existing specific cures remain separate techniques rather than one universal Cleanse command.

## 6. Medical branches

Medical Arts should have three explicit branches:

1. **Healing**
2. **Combat Medicine**
3. **Toxins**

The branches are not permanent mutually exclusive classes. A character can eventually learn from all three.

Specialization should instead improve access, training speed, costs, prerequisites, starting technique choices or branch-specific passives.

This creates build identity without permanently locking the player out of the rest of Medical Arts.

## 7. Self-healing

Most ordinary healing techniques may target the caster when the technique logically permits it.

Self-treatment in combat should be less effective or otherwise constrained because the medic is treating themselves while injured and under pressure. A provisional first-pass target is approximately **80% of normal healing**, but the exact self-treatment modifier remains subject to balance testing.

Complex surgery, delicate nerve treatment and other procedures may explicitly prohibit self-targeting.

Outside combat, ordinary self-treatment may use full effect when the procedure reasonably allows it.

## 8. Zero HP and stabilization

**0 HP means incapacitated.**

Ordinary Medical Arts does not restore an incapacitated character to active combat.

A qualified medic may use Emergency Stabilization on an incapacitated ally to:

- prevent or reduce deterioration;
- improve extraction safety;
- improve post-battle injury outcomes;
- reduce the chance that a survivable injury becomes fatal;
- potentially reduce lasting consequences.

Stabilization does not restore the target's turn, HP-based combat participation or ordinary action access during that fight.

This preserves the game's permadeath and injury stakes while making skilled medics strategically important.

## 9. HP healing versus injuries

HP and lasting injuries are separate systems.

- **HP** represents immediate combat condition.
- **Injuries** represent lasting physical consequences.

Healing Palm and similar HP-restoration techniques do not automatically repair broken bones, destroyed organs, severe burns, torn tendons, nerve damage, missing limbs or comparable lasting injuries.

High Medical Arts can materially improve long-term injury treatment over time, especially in the hospital.

Examples of appropriate outcomes include turning a permanent impairment into a lengthy recovery, or reducing hospitalization/recovery time when treatment, resources and injury type support it.

## 10. Catastrophic injury limits

Ordinary Medical Arts cannot regenerate missing limbs or replace destroyed anatomy.

Those outcomes require exceptional systems such as:

- rare bloodline techniques;
- specialized summon abilities;
- unique research;
- advanced prosthetics;
- forbidden or exceptional techniques;
- rare transplants;
- quest-specific solutions.

Puppetry may later intersect with prosthetic development without becoming a substitute for Medical Arts.

## 11. Medical resources

Keep three separate medical constraints:

- **Chakra** pays for medical jutsu.
- **Medical supplies** are required for procedures, surgery, antidotes and selected field treatments.
- **Time** is required for serious treatment and recovery.

High Medical Arts does not make the hospital inventory irrelevant.

Ordinary first aid remains possible without Medical Arts.

## 12. Medical consumable scaling

Medical Arts may improve the effectiveness of medical consumables, but this bonus should remain modest.

Approved direction:

- cap the generic raw-effectiveness improvement at approximately **+25%**;
- make the larger benefit of Medical Arts access to specialized uses, treatments and passives rather than doubling ordinary item healing.

The exact scaling curve remains provisional until item and healing balance testing.

## 13. Passives

Specialties, professions and related progression trees may contain unlockable passives.

Passives should **not** all be granted automatically just because a proficiency crosses a raw numerical threshold. They may be unlocked through combinations of:

- proficiency thresholds;
- branch investment;
- technique use/mastery;
- training;
- mentors;
- traits;
- missions/quests;
- discoveries;
- breakthroughs;
- rare events.

Examples for Medical Arts could include improved stabilization, better field-supply use, reduced treatment time, safer poison handling or branch-specific efficiencies.

This is a general proficiency-design rule that can also apply to Sensory, Sealing, Summoning, Weapon & Tool Arts, Puppetry and other systems.

## 14. Poisons

Do not add a separate Poison proficiency.

Poison-related abilities can live inside the Medical Arts Toxins branch.

Medical Arts may govern:

- poison preparation;
- antidote production;
- toxin knowledge;
- stronger formulations;
- poison resistance knowledge;
- selected poison techniques.

Delivery is handled by the appropriate attack/tool system.

Examples:

- Medical Arts + Senbon
- Medical Arts + Puppetry
- Medical Arts + Weapon/Tool techniques

The attack still needs to hit through its ordinary weapon/technique rules.

A useful future pressure model is:

`Poison Pressure = 0.55 × E(Medical Arts) + 0.45 × E(Control)`

compared against the target's Vitality through the general physiological-status framework. This coefficient remains provisional until the shared non-Genjutsu status formula is finalized.

## 15. Combat Medicine

Offensive Medical Arts is a legitimate build.

The strongest techniques should require the additional disciplines or proficiencies that make sense rather than allowing Medical Arts to replace them.

Common synergy:

**Medical Arts + Taijutsu**

Potential technique identities include:

- chakra-enhanced surgical contact attacks;
- nerve strikes;
- tendon disruption;
- chakra scalpels;
- anatomical counters;
- high-end precision disruption.

When two proficiencies contribute to one move, use a defined weighted split rather than stacking two complete proficiency multipliers.

Example only:

`Relevant proficiency contribution = 70% Medical Arts + 30% Taijutsu`

Exact splits belong to individual move definitions.

## 16. Medical cures

Keep condition treatment specific.

Medical Arts unlocks access to techniques such as poison treatment, burn treatment, nerve release, mobility recovery and other defined cures.

Do not replace the cure library with one universal cleanse.

Once a routine cure is known and appropriately mastered, ordinary use should not add an unnecessary second failure roll. Difficulty should come from prerequisites, chakra, technique knowledge, action economy, target state and the medical problem itself.

## 17. Diagnosis scope

Keep diagnosis simple in the first implementation.

A lightweight severity read such as **Minor / Serious / Critical** is sufficient initially.

Higher Medical Arts may later expose more precise injury information, treatment requirements, recovery time or risk, but do not block the Medical Arts system on a full diagnosis minigame.

## 18. Hospital integration

Both the village hospital and a Medical-specialist player Jōnin remain valuable.

Shiori/the hospital remains the primary institutional treatment location. **Surgical Restoration is not a standalone learnable technique.** Its campaign value belongs to the hospital system.

A Medical-specialist player Jōnin with Expert Medical Arts can unlock **Personally Assist Treatment** as a hospital/downtime action. Working benefits when personally assisting a hospitalized squad member are:

- spend one downtime/training block;
- reduce treatment cost by about **25%**;
- reduce remaining recovery time by about **10–15%**;
- improve appropriate complication/permanent-consequence outcomes;
- gain a small **Trust/relationship** benefit with the patient;
- gain Medical Arts/procedure experience.

Exact repeatability and stacking remain balance-tuning decisions.

Personally Assist Treatment does **not** consume a technique slot or Technique Points and does not replace Shiori, hospital staff, supplies, required procedures, injury-specific recovery floors, or consequences that the injury system says cannot be medically avoided.

## 19. Cross-specialty branches

Medical Arts should deliberately unlock hybrid technique branches when paired with other investments.

| Combination | Example branch direction |
| --- | --- |
| Medical + Taijutsu | chakra scalpels, nerve strikes, anatomical combat |
| Medical + Summoning | slug medical branch, remote healing, support summons |
| Medical + Sealing | wound suppression, poison containment, emergency seals |
| Medical + Sensory | chakra-path assessment, remote condition sensing |
| Medical + Senbon | precision treatment and toxin delivery |
| Medical + Puppetry | prosthetics, surgical mechanisms, toxin systems |
| Medical + Ninjutsu | advanced chakra reconstruction/restorative techniques |

Cross-specialty investment should primarily unlock **new techniques, passives and branches**, not merely another percentage multiplier.

## 20. Relationship to existing implementation

The current game already contains:

- Healing Palm as a defined D-rank heal;
- specific medical cures;
- ordinary first-aid and carried medical supplies;
- per-technique 0–100 proficiency/mastery;
- Medical Arts as an existing specialty concept.

Preserve those systems and saves.

This planning document does not silently grant new techniques, rewrite old saves, replace existing technique proficiency or claim the new Medical Arts equations are already wired into the combat resolver.

## Simplified technique-pool companion

The follow-up [simplified Medical & Sensory technique pool](medical-sensory-simple-technique-pool-2026-09-27.md) gives the creation-facing and campaign-only Medical techniques concrete power/heal values, accuracy, chakra costs, hand-sign counts, cooldowns, exact buffs/debuffs and acquisition classes. Use that document for move-level tuning while this file remains the specialty-level framework.

Drive review surface: [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit), tab `Medical Simple Pool` for Medical techniques; Sensory uses the separate `Sensory Simple Pool` tab.

## 21. Next design pass

Medical Arts is structurally defined well enough to move to **Sensory Arts**.

The Sensory pass should define:

- active versus passive sensing;
- sensing range and information quality;
- chakra-signature recognition;
- ambush/threat detection;
- Analyze/Bingo Book support;
- clone/disguise/concealment detection;
- tracking;
- anti-suppression difficulty;
- passive unlocks;
- Sensory cross-specialty branches;
- creation floor/cap/potential and starting Jōnin kit.
