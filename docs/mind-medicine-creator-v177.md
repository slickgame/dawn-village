# Genjutsu and Medical Ninjutsu creator batch — v177

The batch adds the 14 open Genjutsu and Medical Ninjutsu techniques to Jōnin creation. All 14 have an exact source ID, the authored rank and TP, and a legal starting build that hands off to combat. The full ledger verifies **173 of 193** eligible rows, up from 159. The workbook excludes 30 other rows. [Creator audit](./canonical-creator-audit-v177.md) · [Workbook snapshot](./source-mind-medicine-v177.json)

## Genjutsu

| Move | Runtime behavior |
| --- | --- |
| Shattered Focus | Uses a strong interruption contest against a pending cast or supported maintained/primed preparation. Success ends the preparation and adds a focus penalty. It uses a normal Genjutsu contest against a target with no eligible preparation. Purchase requires Primary or Secondary Genjutsu and Sensory Static or Binding Image. |
| False Footing | Distorts contact and Reach accuracy, physical evasion and voluntary movement recovery. The existing Swaying Floor retains its one-shot illusion-sourced Off-Balance. |
| Phantom Double | Places a false image for a single observer. Only that observer can be diverted on an eligible direct attack against the caster. The effect uses no clone combatant and never intercepts area attacks. |
| Distant Voice | Projects a false voice into a selected combat band and contests up to two opposing targets. It reduces Perception and preserves visibility rules. |
| Looping Corridor | Contests up to two enemies in a selected band and delays actions and movement. Damage or a real band change can shorten the illusion. The battlefield geometry stays unchanged. |
| Fear Echo | Uses Resolve resistance, a bounded offense penalty, and stronger hesitation on a high margin. Fear immunity and repeat exposure remain relevant. |
| Ally Release | Lets a trained Jōnin ground a nearby conscious teammate. It spends the main action and targets releasable illusion effects. Genjutsu, Medical Arts and Generalist builds can purchase it with the existing Genjutsu Release foundation. |

The current Distant Voice and Looping Corridor mechanics use combat formation bands. Authored patrol lures, route-choice events and mission-specific environment modifiers remain outside this combat batch.

## Medical Ninjutsu

| Move | Runtime behavior |
| --- | --- |
| Field Stabilization | Reduces or briefly suppresses ongoing Bleed on another same-band ally. It restores no HP. |
| Chakra Diagnostic | Records side-owned confirmed, probable or unknown findings about a same-band patient. It prepares a treatment decision without changing the underlying conditions. |
| Wound Closure | Uses Chakra Diagnostic as a prerequisite, restores limited HP and can close a minor bleed. More severe bleeding remains eligible for other treatment. |
| Hemorrhage Control | Requires Wound Closure and temporarily reduces severe ongoing loss. The underlying wound can resume after the window. |
| Mystical Palm Technique | A purchased C-rank Medical heal with Control 80 and Field Stabilization prerequisites. It improves eligible smaller wounds subject to a treatment cap. The free D-rank Healing Palm retains its identity. |
| Chakra Scalpel: Precision | A separate B-rank contact technique. Requires Medical Arts, Taijutsu access, Control 90, Mystical Palm and the anatomy taught by Chakra Diagnostic. Normal defenses apply and a clean hit may temporarily impair execution. The existing Chakra Scalpel keeps its attack profile and saved ID. |
| Pain Suppression (Combat Medicine) | A new C-rank support technique that masks pain-derived penalties while the wound or Bleed remains. The existing Pain Suppression keeps its two-hit mitigation. |

The Hospital First Aid option grants basic training for Chakra Diagnostic at Control 75 and Field Stabilization at Control 85. Characters who meet the background requirements start with Medical proficiency 40. Medical Arts retains its Healing Palm and Emergency Stabilization foundations. Treatment caps, working thresholds and contest values are initial balance values. These treatments use the combat injury and Bleed substrate. Persistent mission trauma, hospital treatment and authored deterioration cases remain separate integration work.

The Academy generator can assign the authored D-rank starters and exceptionally eligible Fear Echo and Mystical Palm. Generated combinations carry their prerequisites and stay within the existing starter count. Recorded use, instruction and grant paths check the new lessons’ prerequisites without spending creator TP again.

## Remaining creator work

The next grouped pass covers **all 20 remaining elemental and general Ninjutsu rows**. Earth has six, Water five, general Ninjutsu four, Lightning three and Fire two. Compare overlapping legacy variants such as Flowing Guard and Lightning Step before granting source identity.

After the catalogue pass, finish outstanding combat-to-mission and injury care integration, review existing behavior differences, and complete a fresh desktop and mobile playthrough from character creation through squad assignment, mission entry and save reload.
