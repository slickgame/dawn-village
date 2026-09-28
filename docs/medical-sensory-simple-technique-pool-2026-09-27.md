# Simplified Medical & Sensory Technique Framework

Project: Village in the Dawn / Dawn Village  
Status: Planning baseline for clear, readable techniques and expanded Jōnin creation options.  
Date: 2026-09-27  
Branch: `feature/mission-routes-v33`  
PR #38 remains draft and unmerged.

Drive review surface: [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit), tabs `Medical Simple Pool` and `Sensory Simple Pool`.

This pass deliberately simplifies technique design. Early and creation-eligible techniques should be understandable from one short rules line. Exceptional, secret, forbidden, derived, bloodline, contract and highly specialized techniques are campaign rewards rather than ordinary creator choices.

The existing Jutsu & Moves database remains intact. A separate Drive planning tab holds the simplified Medical/Sensory pool until the pool is approved for canonical database replacement.

## 1. Simple move-design rules

Most D/C techniques should fit one of these templates:

1. **Reliable damage:** medium damage, high accuracy, no special effect.
2. **Power attack:** high damage, lower accuracy and/or recoil/cooldown, no special effect.
3. **Control attack:** low damage, normal/high accuracy, one meaningful status/debuff.
4. **Buff/debuff:** no damage, one clearly stated numerical modifier.
5. **Turn control:** no/low damage, immediate turn-gauge advance or delay.
6. **Setup:** no/low damage, improves one later action for the user or an ally.
7. **Area effect:** lower per-target strength in exchange for multiple targets.

D-rank should usually contain **one mechanic**. C-rank usually contains one stronger mechanic or, occasionally, two light linked effects. B-rank can combine two moderate effects or affect more targets. A-rank may be team-wide or very strong, but should still be readable without a paragraph of exceptions.

Technique rank still represents difficulty/utility as well as power. A non-damaging A-rank team technique is valid.

## 2. Chakra cost and hand-sign / cast-time tradeoffs

Chakra cost and hand signs are first-class balance levers.

The current combat engine already converts a move's **hand-sign count** into an actual cast burden using the actor's Hand Sign Speed and that specific technique's mastery. More signs can create one or more interruptible cast steps; skilled Jōnin and highly mastered techniques compress that burden.

Use one system only. Do not add a separate arbitrary cast-time stat.

Recommended authoring bands:

| Hand signs | Intended feel |
| ---: | --- |
| 0 | Physical/tactical action; no casting |
| 1–2 | Very quick/simple chakra technique |
| 3 | Typical simple D-rank jutsu |
| 4–5 | Typical C-rank jutsu |
| 6–7 | Typical B-rank jutsu |
| 8–10 | Typical A-rank jutsu with a meaningful cast window |
| 11–14 | S-rank / exceptional long-form technique |

These are defaults, not rank laws. A high-damage B-rank can be balanced by 7 signs; a fast B-rank can use 3 signs but should pay elsewhere through higher chakra cost, lower accuracy, melee range, cooldown, recoil, or fewer effects.

When two moves provide similar value:
- **lower chakra + fewer signs** must give up power, accuracy, targets, duration or utility;
- **higher chakra** can buy more damage, more targets or a stronger effect;
- **more hand signs** can buy more power/utility because the caster risks interruption and delayed resolution;
- **0-sign and reaction techniques** should generally be restrained by cooldown, targeting restrictions or weaker effects;
- area/team effects should normally cost more chakra and/or take longer to cast than equivalent single-target effects.

The creator and Move Details UI should show:
**Chakra Cost | Hand Signs | projected current Cast Burden**.

### Proposed Medical creation cast costs

| Technique | Rank | Chakra | Hand signs |
| --- | --- | ---: | ---: |
| Healing Palm | D | 10 | 3 |
| Emergency Stabilization | D | 5 | 2 |
| Burn Treatment | D | 5 | 1 |
| Nerve Release | D | 5 | 1 |
| Clear Sight | D | 5 | 1 |
| Chakra Stimulus | D | 6 | 0 |
| Restorative Palm | C | 12 | 5 |
| Pain Suppression | C | 8 | 4 |
| Adrenal Push | C | 8 | 3 |
| Nerve Tap | C | 6 | 1 |
| Precision Palm | C | 7 | 1 |
| Cellular Mend | B | 16 | 7 |
| Chakra Scalpel | B | 10 | 3 |
| Combat Stimulant | B | 12 | 5 |
| Trauma Guard | B | 12 | 5 |
| Purifying Pulse | B | 12 | 6 |
| Regenerative Surge | A | 20 | 9 |
| Recovery Wave | A | 22 | 10 |
| Battle Stimulant | A | 22 | 8 |

### Proposed Sensory creation cast costs

Some Sensory moves are trained **tactical abilities**, not chakra jutsu. Those appropriately use 0 chakra / 0 hand signs but still consume the actor's action unless explicitly written as a reaction.

| Technique | Rank | Chakra | Hand signs |
| --- | --- | ---: | ---: |
| Basic Chakra Sense | D | 2 | 1 |
| Analyze | D | 0 | 0 |
| Chakra Pulse | D | 7 | 3 |
| Target Callout | D | 0 | 0 |
| Threat Read | D | 0 | 0 |
| Chakra Suppression | D | 4 + 2/turn | 2 |
| Signature Focus | D | 4 | 1 |
| Opening Call | C | 0 | 0 |
| Threat Relay | C | 6 | 2 |
| Blindspot Entry | C | 8 | 2 |
| Signature Pursuit | C | 8 | 3 |
| Concealment Veil | C | 10 | 5 |
| Combat Relay | B | 12 | 5 |
| Cast Read | B | 8 | 2 |
| Predicted Counter | B | 8 | 0 |
| Tactical Advance | B | 14 | 5 |
| Hunter's Lock | B | 12 | 5 |
| Battlefield Sense | A | 18 | 8 |
| Coordinated Opening | A | 20 | 6 |
| Wide Signature Sweep | A | 18 | 10 |

## 2. Damage/healing scaling

Standard damaging jutsu continue to use the approved combat model:

`Damage = Power × attribute multiplier × proficiency multiplier × situational modifiers × mitigation`

For ordinary Ninjutsu, the main offensive attribute is **Control** and the relevant broad proficiency is **Ninjutsu**.

For **physical-contact Medical attacks**, use the approved contact rule: base damage scales from **Strength + Taijutsu** (or the relevant weapon proficiency when a weapon is delivering the hit). Medical Arts governs medical-effect application, specialist prerequisites, and move-specific secondary effects unless an individual technique explicitly defines a different non-contact chakra formula.

Do not let Medical Arts silently replace the normal physical-damage proficiency simply because the move is medical. Medical weapon-delivery moves use their own weapon damage formula; Medical Arts governs the toxin/treatment effect.

Healing keeps the approved planning formula:

`Medical Potency = 0.35 × E(Control) + 0.65 × E(Medical Arts)`

`Healing = Base Heal × [1 + Medical Potency / 100]`

Sensory support techniques usually deal **0 damage**. When a Sensory technique improves a later attack, that later attack uses its normal damage formula and the Sensory technique adds only the stated fixed modifier.

## 3. Standard combat-effect vocabulary

Use a small shared vocabulary instead of inventing a bespoke effect for every move.

| Effect | Default gameplay meaning |
| --- | --- |
| Accuracy Up | +10 accuracy points. Strong version: +15. |
| Accuracy Down | -10 accuracy points. Strong version: -15. |
| Damage Up | +10% final outgoing damage. Strong version: +15%. |
| Damage Down | -10% final outgoing damage. Strong version: -15%. |
| Damage Taken Down | -15% final incoming damage. Strong one-hit protection may be -30%. |
| Defense Down | +15% physical damage taken. |
| Speed Up | +20% turn-meter speed. Does not raise raw Agility. |
| Slow | -20% turn-meter speed. |
| Turn Gauge Advance | Move the target's next action forward by the listed % of one normal action interval. |
| Turn Gauge Delay | Move the target's next action backward by the listed % of one normal action interval. |
| Off-Balance | Next landed damaging physical hit deals +15% damage, then consumes Off-Balance. |
| Hidden | Ordinary single-target attacks cannot select the unit unless the attacker can detect them; area attacks still work. Ends on a damaging attack or other specified reveal action. |
| Revealed | Cannot gain or benefit from ordinary Hidden for the duration. |
| Ambush Opening | Next eligible attack gets +10 accuracy and +10% final damage; consumed on that attack. |
| Paralysis | Existing rule: 25% eligible-action skip chance for up to four target turns, never consecutive skips. |
| Wet | Existing rule: next Lightning hit +20% damage and consumes Wet; Fire is reduced while Wet applies under the existing interaction rules. |

Same-family buffs/debuffs do not add together unless a technique explicitly says otherwise. The strongest magnitude applies; reapplication normally refreshes duration.

A **+20% Turn Gauge Advance** can cause a character to become ready immediately if it crosses the ready threshold. Multiple gauge effects should not create infinite chained turns; the eventual resolver needs a per-action anti-loop guard.

## 4. Jōnin creation economy

Keep the current working creation economy until actual build testing says otherwise:

| Rank | Technique Point cost |
| --- | ---: |
| D | 1 |
| C | 2 |
| B | 3 |
| A | 5 |
| S | Unavailable |

Working budget: **14 Technique Points**, maximum **7 purchased techniques**, plus universal fundamentals and Primary-Specialty foundation techniques.

Primary Medical foundation:
- Healing Palm
- Emergency Stabilization

Primary Sensory foundation:
- Basic Chakra Sense
- Analyze

These foundation techniques cost 0 TP and do not consume one of the seven purchased-technique slots. Other specialties should eventually receive equivalent foundation packages so creator value stays fair.

Creation-eligible D/C/B/A moves should be relatively straightforward. Exceptional techniques are earned during play.

## 5. Medical Arts — simple creation pool

### Foundation

| Technique | Rank | Chakra | Heal/Power | Accuracy | Exact gameplay effect | Scaling |
| --- | --- | ---: | ---: | ---: | --- | --- |
| Healing Palm | D | 10 | Base Heal 20 | Automatic | Restore HP. In-combat self-targeting heals at 80% of the final amount. | Medical healing |
| Emergency Stabilization | D | 5 | 0 | Automatic | Ally at 0 HP remains incapacitated, but worsening/death checks are paused for 3 target turns. Once per critical episode. | Medical Arts + Control for difficult injury checks |

### D-rank creation choices — 1 TP

| Technique | Chakra | Exact gameplay effect |
| --- | ---: | --- |
| Burn Treatment | 5 | Remove **Burn** from one ally. |
| Nerve Release | 5 | Remove **Paralysis** from one ally. |
| Clear Sight | 5 | Remove **Accuracy Down** from one ally. |
| Chakra Stimulus | 6 | Advance one ally's turn gauge by **15%** immediately. |

These are intentionally simple one-purpose tools.

### C-rank creation choices — 2 TP

| Technique | Chakra | Power/Heal | Accuracy | Exact gameplay effect | Prerequisite |
| --- | ---: | ---: | ---: | --- | --- |
| Restorative Palm | 12 | Base Heal 28 | Automatic | Restore HP. No extra effect. | Healing Palm |
| Pain Suppression | 8 | 0 | Automatic | One ally takes **15% less damage from the next 2 hits**; expires after 2 own turns. | Medical Arts |
| Adrenal Push | 8 | 0 | Automatic | Advance one ally's turn gauge by **25%** immediately. | Medical Arts |
| Nerve Tap | 6 | Power 8 | 94 | Strength + Taijutsu damage; **55% base chance to Slow** target (-20% turn-meter speed) for 2 target turns. Medical Arts improves Slow application. | Medical Arts + Taijutsu 35 |
| Precision Palm | 7 | Power 16 | 96 | Strength + Taijutsu damage; **45% base chance of Damage Down -10%** for 2 target turns. Medical Arts improves debuff application. | Medical Arts + Taijutsu 35 |

Nerve Tap is the early **low-damage + Slow** option. Precision Palm is the **medium-damage + Damage Down** option.

### B-rank creation choices — 3 TP

| Technique | Chakra | Power/Heal | Accuracy | Exact gameplay effect | Prerequisite |
| --- | ---: | ---: | ---: | --- | --- |
| Cellular Mend | 16 | Base Heal 40 | Automatic | Strong single-target heal; also removes one physical **Damage Down, Defense Down, or Slow** effect. | Restorative Palm |
| Chakra Scalpel | 10 | Power 28 | 84 | Strength + Taijutsu damage; **40% base chance to inflict Bleed**. Bleed deals **20% of the triggering attack's final damage** at the start of each of the target's next 3 turns. Bleed does not stack; a stronger reapplication replaces the value and refreshes duration. Medical Arts improves Bleed application. | Medical Arts + Taijutsu 45 |
| Combat Stimulant | 12 | 0 | Automatic | One ally gains **Damage Up +15%** and **Speed Up +20%** for 2 own turns. | Medical Arts |
| Trauma Guard | 12 | 0 | Automatic | One ally takes **30% less damage from the next hit**. | Medical Arts |
| Purifying Pulse | 12 | 0 | Automatic | Remove **Poison and Burn** from one ally. | Medical Arts |

Chakra Scalpel is the **high-damage / lower-accuracy + Bleed** combat-medic option.

### A-rank creation choices — 5 TP

| Technique | Chakra | Heal | Exact gameplay effect |
| --- | ---: | ---: | --- |
| Regenerative Surge | 20 | Base Heal 32 | Heal immediately, then apply **Regeneration**: at the start of the target's next 3 turns, heal for **20% of the initial final healing amount**. |
| Recovery Wave | 22 | Base Heal 22 to each ally | Heal all conscious allies. No extra effect. |
| Battle Stimulant | 22 | 0 | All conscious allies gain **Damage Up +10%** and **Speed Up +15%** for 2 own turns. |

These are intentionally powerful but uncomplicated. They are expensive creator signatures, not secret or legendary techniques.

## 6. Medical Arts — campaign-only examples

The following should **not** be ordinary Jōnin-creation purchases even when their rank would otherwise fit:

| Technique | Rank | Acquisition | Clear gameplay role |
| --- | --- | --- | --- |
| Antidote Infusion | C | Toxicology mentor + prepared antidote | **0 Chakra / 0 hand signs**; consume one prepared antidote to remove Poison from one ally. |
| Critical Trauma Stabilization | B | Derived from Emergency Stabilization + crisis/mentor | **28 Chakra, 8 hand signs; once per target per encounter.** Suspend the 0-HP target's critical deterioration for the rest of the encounter; target remains incapacitated. Does not heal, revive, remove existing injuries, cancel permanent-consequence checks, or make the target mission-ready. An interrupted cast still spends **14 Chakra (50%)**. |
| Disruptive Scalpel | B | Derived from Chakra Scalpel | Power 18, Accuracy 88, Strength + Taijutsu damage; **60% base chance of Chakra Disruption**. The target's next chakra-costing technique costs **25% more Chakra**; consumed on use or expires after 2 target turns. Medical Arts improves application. |
| Restoration Field | A | Medical + Sealing | All allies Base Heal 18 and **Damage Taken Down -10%** for 2 own turns. |
| Life-Sustaining Network | S | Rare endgame mentor/quest | Stabilize up to 3 incapacitated allies for the encounter; no resurrection. |
| Cellular Renewal | S | Rare endgame research | Exceptional severe-injury treatment during downtime; cannot regrow missing limbs. |

**Surgical Restoration is removed from the technique list.** Its useful campaign role belongs to the hospital system instead: Expert Medical Arts can unlock **Personally Assist Treatment**, a downtime hospital action that spends one downtime/training block to provide working benefits such as about **25% lower treatment cost**, about **10–15% lower remaining recovery time**, improved appropriate complication/permanent-consequence outcomes, a small Trust/relationship benefit with the patient, and Medical Arts/procedure experience. Exact repeatability and stacking remain balance-tuning decisions. This hospital action consumes no technique slot or Technique Points and does not replace hospital staff, supplies, required procedures, injury-specific recovery floors, or unavoidable consequences.

Forbidden, bloodline, contract or unique medical techniques remain outside the ordinary pool.

## 7. Sensory Arts role

Sensory Arts has three broad branches:

1. **Detection & Tracking**
2. **Hunter & Stealth**
3. **Tactical Relay**

Sensory ninja should contribute directly in battle through exact accuracy changes, damage setup, turn-gauge manipulation, concealment, anti-concealment and cast-interrupt support — not only through narrative warnings.

Broad Sensory creation guardrail remains approximately **55 starting floor / 70 creation cap / 85–100 potential** for a Primary Sensory Jōnin, with exact values still tunable.

## 8. Sensory Arts — simple creation pool

### Foundation

| Technique | Rank | Chakra | Exact gameplay effect |
| --- | --- | ---: | --- |
| Basic Chakra Sense | D | 2 | Active Nearby scan. Unsuppressed chakra contacts are detected automatically; Hidden/Suppressed contacts use the normal Sensory vs concealment check. Successful combat detection removes Hidden from that contact until the end of its next turn. |
| Analyze | D | 0 | Spend the action to read one visible/detected enemy. Reveal exact HP %, chakra band, visible buffs/debuffs and current hit chances against that target. |

### D-rank creation choices — 1 TP

| Technique | Chakra | Exact gameplay effect |
| --- | ---: | --- |
| Chakra Pulse | 7 | Area scan. Unsuppressed enemies are detected automatically; successful checks against concealed enemies remove **Hidden for 2 target turns**. |
| Target Callout | 4 | The **next allied attack** against one chosen enemy gains **+10 Accuracy**. Consumed on that attack; expires after 2 target turns. |
| Threat Read | 4 | One enemy's **next attack gets -10 Accuracy**. Consumed on that attack; expires after 2 target turns. |
| Chakra Suppression | 4 + 2/turn | Gain **Hidden** against chakra sensing while maintained. A damaging attack or non-Sensory high-output jutsu ends the effect. |
| Signature Focus | 4 | One detected enemy cannot benefit from ordinary **Hidden against the sensor** for 2 target turns. |

### C-rank creation choices — 2 TP

| Technique | Chakra | Exact gameplay effect | Prerequisite |
| --- | ---: | --- | --- |
| Opening Call | 6 | The **next allied hit** on one chosen enemy deals **+15% final damage**. Consumed on hit; expires after 2 target turns. | Analyze |
| Threat Relay | 8 | One enemy suffers **-10 Accuracy on its next 2 attacks against the squad**; expires after 2 target turns. | Threat Read |
| Blindspot Entry | 8 | Gain **Hidden + Ambush Opening**. Next eligible attack gets **+10 Accuracy and +10% damage**, then Hidden ends. | Chakra Suppression |
| Signature Pursuit | 8 | Target becomes **Revealed for 2 target turns** and cannot enter ordinary Hidden. | Signature Focus |
| Concealment Veil | 10 | User and one ally gain **Hidden** until each makes a damaging attack or for 2 own turns. | Chakra Suppression |

### B-rank creation choices — 3 TP

| Technique | Chakra | Exact gameplay effect | Prerequisite |
| --- | ---: | --- | --- |
| Combat Relay | 12 | All allies gain **+10 Accuracy against one chosen target** for 2 target turns. | Target Callout |
| Cast Read | 10 | For 2 target turns, allied attempts to interrupt the chosen enemy's jutsu gain **+20 percentage points**. | Analyze |
| Predicted Counter | 10 | Reaction: one incoming direct attack against the user gets **-15 Accuracy**. If it misses, advance the user's turn gauge by **20%**. Cooldown 2. | Threat Read |
| Tactical Advance | 14 | Advance **all conscious allies' turn gauges by 10%** immediately. Cooldown 3. | Tactical Relay training |
| Hunter's Lock | 12 | Target is **Revealed for 2 turns** and the **next 2 allied hits deal +10% damage**. | Signature Pursuit |

### A-rank creation choices — 5 TP

| Technique | Chakra | Exact gameplay effect |
| --- | ---: | --- |
| Battlefield Sense | 18 | For 2 turns, all allies gain **+10 Accuracy** and enemy direct attacks against them suffer **-10 Accuracy**. |
| Coordinated Opening | 20 | Advance all conscious allies' turn gauges by **20% immediately**. Once per encounter. |
| Wide Signature Sweep | 18 | Remove **Hidden** from all enemies that fail the detection check and apply **Revealed for 2 target turns**. |

These are strong but straightforward Jōnin signature options. They are not the exceptional end of Sensory Arts.

## 9. Sensory Arts — campaign-only examples

| Technique | Rank | Acquisition | Clear gameplay role |
| --- | --- | --- | --- |
| Shadow Clone Relay | C | Derived from Shadow Clone + Sensory training | Clone observation points extend scan coverage; no direct combat buff beyond the increased scan area. |
| Silent Hunt | B | Derived from Blindspot Entry + Concealment Veil | Up to 3 allies gain Hidden and Ambush Opening; major setup tool. |
| Weakpoint Network | A | Derived from Analyze + Combat Relay mastery | One target takes **+15% damage from all allies** for 2 target turns. |
| Long-Range Signature Sweep | A | Elite sensor mentor/mission | Strategic long-range scan on mission map; not just a combat-area reveal. |
| Ghost Hunt | A | Hunter specialist mentor | User's first missed Ambush attack does not break Hidden; one use per encounter. |
| All-Field Perception | S | Rare endgame training | All enemies become Revealed for 3 turns and allies gain +15 Accuracy during the effect. |
| Living Battlefield Network | S | Rare endgame branch | For 2 turns, all allies gain +10 Accuracy and +15% turn-meter speed while detected enemy casts are visible to the squad. |

Bloodline-specific sensing, secret clan arts and forbidden techniques remain separately gated.

## 10. Fresh Genin starting pools

Academy fundamentals remain separate. Identity techniques are additional.

Normal Fresh Genin:
- usually **1 identity technique**;
- normally D-rank;
- starting technique mastery roughly 20–35.

Strong Fresh Genin:
- 1 identity technique with a higher chance at a second;
- D-rank normally;
- a C-rank requires strong supporting evidence;
- mastery roughly 30–45.

Prodigy Fresh Genin:
- usually **2 identity techniques**;
- at most **one C-rank** in the normal procedural generator;
- **no B-rank** normal starting techniques;
- mastery roughly 40–55.

Replacement Genin use the same current-cohort generation rules rather than automatically scaling to the surviving squad.

### Medical Genin identity options

Standard D examples:
- Healing Palm
- Emergency Stabilization
- Burn Treatment
- Nerve Release

Rare C prodigy examples:
- Restorative Palm
- Pain Suppression
- Adrenal Push
- Nerve Tap when Taijutsu/Control evidence supports it

### Sensory Genin identity options

Standard D examples:
- Basic Chakra Sense
- Chakra Pulse
- Target Callout
- Threat Read
- Chakra Suppression when covert/background evidence supports it
- Signature Focus

Rare C prodigy examples:
- Opening Call
- Threat Relay
- Signature Pursuit
- Concealment Veil when covert training supports it

No normal Fresh Genin starts with B-rank Medical/Sensory techniques.

## 11. Acquisition classes

Technique rank does **not** determine whether a move is available at character creation.

| Acquisition class | Normal Jōnin creation? |
| --- | --- |
| Primary-Specialty Foundation | Free when that Specialty is selected |
| Creation Standard | Yes |
| Creation Conditional | Yes if prerequisites are satisfied |
| Derived | No; learned from parent-technique mastery/use |
| Mentor | No; qualified NPC/relationship/training route |
| Mission | No; authored mission/quest |
| Hiden / Clan Secret | Only with explicit family/origin access |
| Bloodline | Requires the relevant Signature Trait/awakening |
| Summon Contract | Requires the relevant contract/tree |
| Forbidden | No |
| S-rank | No |

This ensures the creator offers many choices without giving away the game's most interesting progression rewards.

## 12. Jōnin creation variety target

For each Primary Specialty, aim for at least:

- **4–5 D-rank** purchasable options;
- **4–5 C-rank** purchasable options;
- **4–5 B-rank** purchasable options;
- **2–3 A-rank** purchasable options;
- plus **2 free foundation abilities**.

Not every build can afford all of them. The goal is to make two Jōnin with the same Specialty play differently from the opening mission.

The same clarity rules should be used when Sealing, Summoning, Weapon & Tool Arts and Puppetry receive their creation pools.

## 13. Database migration rule

Do not immediately delete or overwrite the current canonical Medical/Sensory move rows.

First compare this simplified pool against:

- current runtime techniques;
- existing Starting Eligibility Matrix entries;
- saved known-move IDs;
- learning routes and prerequisites.

Then consolidate overlapping names/roles, map old IDs safely, and preserve old saves before changing canonical rows.

The Drive tabs **Medical Simple Pool** and **Sensory Simple Pool** are the working review surfaces for this simplified design.
