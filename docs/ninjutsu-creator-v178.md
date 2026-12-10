# General and elemental Ninjutsu creator batch — v178

The final 20 rows have an exact source identity, their listed rank and Technique Point cost, and a legal Jōnin starting build that survives serialization and hands off to Fight. That brings the full ledger to **193 of 193** eligible rows. The workbook has 30 exclusions, including duplicate Ember Shot and Water Bullet entries. [Full creator audit](./canonical-creator-audit-v178.md) · [Workbook snapshot](./source-ninjutsu-v178.json)

## General and elemental techniques

| Source | Creator purchase | Fight behavior |
| --- | --- | --- |
| NIN-010 | Chakra Suppression: Signature Control | Maintain a dampened signature with Chakra upkeep. High-output moves briefly weaken concealment. |
| NIN-011 | Chakra Pulse: Scan | Sweep for nearby signatures and record tiered findings for the scanning side. Confirmed contacts become Detected. The scan briefly exposes the caster's signature. |
| NIN-017 | Chakra Burst: Shockwave | Hit enemies in close formation with a Chakra shockwave. A separate contest determines a one-band Push or Delay for an obstructed target. |
| NIN-019 | Concealment Veil: Squad | Cover yourself or nearby allies in your band after learning Chakra Suppression. Formation separation and actions can break an individual ally's cover. |
| NIN-102 | Phoenix Ember Volley | Focus three separately resolved embers on one target or spread the same packet budget across up to three selected enemies in one band. |
| NIN-110 | Ember Shot | Keep the existing learned ID and use the source's 6 Chakra, Power 14, and Accuracy 82 profile. Positive damage enables the Burn check. |
| NIN-202 | Flowing Guard: Current | Reduce direct ranged and Fire damage to one nearby ally and rinse minor Burn. |
| NIN-210 | Water Bullet | Keep the existing learned ID and use the source's 6 Chakra, Power 14, and Accuracy 82 profile. Positive hits apply Wet and can rinse minor Burn. Existing Water Wall and Slick Ground study paths still use Water Bullet. |
| NIN-211 | Water Whip | Choose a damaging Strike with Wet or a zero-damage Tether that contests a one-band Pull with Delay as the blocked-movement fallback. |
| NIN-214 | Water Prison | Contest a nearby enemy and pay upkeep to maintain restraint. The captive can attempt escape and the caster can release the link. |
| NIN-215 | Surging Current | Select up to two enemies in one band. Resolve individual damage, Wet, and one-band Push with Delay when displacement fails. |
| NIN-301 | Stone Rampart | Place short-range cover in a friendly band. Direct ranged attacks hit a shared integrity pool. |
| NIN-302 | Ground Snare | Contest a grounded enemy and briefly prevent voluntary movement. |
| NIN-310 | Stone Shot | Launch a ranged Earth projectile where suitable material is available. |
| NIN-312 | Mud Bind | Contest grounded enemies in one band. A strong success briefly prevents voluntary movement in addition to Slow. |
| NIN-313 | Stone Armor | Wear a stone shell that absorbs pressure from physical hits at the cost of Agility and movement recovery. Piercing and Lightning have specific interactions. |
| NIN-315 | Anchored Ground | Apply the shared, one-use protection against forced movement to current grounded allies in one selected band. |
| NIN-510 | Spark Needle: Precision | Use the D-rank precision profile with Numb and one Light Interrupt contest against a pending cast. |
| NIN-511 | Lightning Step | Cross up to two legal bands without ordinary formation recovery. Recent use, distance, Control, and conditioning affect the post-move strain check. |
| NIN-512 | Static Field | Electrify one band on both sides. Grounded fighters can be exposed on placement, entry, or turn start. Wet and conductive surfaces strengthen the pressure. |

## Creator and progression decisions

Flowing Guard: Current and Lightning Step have their own ranks and prerequisites. The older Flowing Guard, Flash Step, Spark Needle, Chakra Burst, and three Sensory techniques retain distinct learned IDs, so saved builds can still resolve them. Ember Shot and Water Bullet use their canonical working tuning on the existing IDs.

The creator supports the workbook's Sensory or Perception path for the scan and its Ninjutsu or Sensory path for suppression. Perception 85 for Chakra Pulse and Chakra 75 for Shockwave are working thresholds. The new elemental choices require the corresponding natural affinity, and rank and prerequisite gates run through the normal creator and instruction paths. Rare Academy choices use a matching affinity and include their prerequisite within the existing starter choices. Squad generation and older Genin saves now apply the established age 18 minimum.

The catalogue verifies starting access. Use the campaign playthrough to check working caps, chances, and environment coverage.

## Next pass

Integrate Distant Voice patrol cues and Looping Corridor route effects into authored mission branches. Carry diagnosed and persistent injury states through mission reports and the hospital. Check campaign recovery, progression, and save reloads alongside the remaining behavior comparisons from the earlier weapon batch.

Then run a fresh desktop and mobile playthrough from Title through all five creator steps, finalization, squad assignment, mission entry, combat, and save reload. Keep draft PR #38 open for that verification.
