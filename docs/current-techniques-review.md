# Current moves and learning-path review

Reviewed GitHub head b32cffaad79c171ae0b256a3130310368315939e. Core audited files matched Git blob hashes. PR #38 stays draft and unmerged. This is a review and proposal, not a gameplay rebalance.

40 named technique/basic-attack entries, 5 distinct tactics (Guard/Wait plus 3 outside the technique library), and 4 additional enemy-specific attacks. Transformation is primarily mission utility; registry presence does not guarantee access for every character. Items, narrative choices and conceptual combo unlock labels are not additional learned moves.

## How to read the numbers

Costs, power and accuracy below are definition values, not final HP damage or guaranteed execution. Damage adds raw attributes and discipline/tool skill, then variation and other modifiers. Equipped weapon attacks also receive flat playtest power bonuses: basic Kunai +6, Shuriken +5, Senbon +3, Blade +10, Staff +7; their D-rank techniques receive 2 more. Weapon familiarity adjusts power/accuracy; Jonin attacks receive another +2 base power. Jutsu proficiency changes accuracy, cost, execution failure and hand signs. Affinity gives matching elemental attacks +10% attack value and about 10% cost reduction. Current elemental damage versus the target's innate affinity is 1.25 advantage / 0.8 resistance, even without a defending elemental technique.

Off-Balance, Disrupted and Intimidated are labels for the same weakened state: next landed ordinary attack deals 30% less damage. They do not inherently stun, delay a turn or cancel casting. Damaging a casting enemy can separately trigger the timeline interruption system. Guard, veil and Substitution share the same defensive flag; training can improve the baseline approximately 50% reduction. Veil text promises evasion without an actual evasion effect.

## Current catalogue

### Taijutsu

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Straight Punch | E | 0 | 7 / 96% | Single-target damage. | Keep the reliable basic attack. Make timing/setup matter without making it obsolete. |
| Sweeping Kick | D | 6 | 9 / 92% | Single-target damage. 55% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Give a footing effect that creates a follow-up opening; do not silently equate it with every other debuff. |
| Driving Strike | D | 4 | 12 / 90% | Single-target damage. | Keep as a committed power strike; reward attacking an exposed target. |
| Guard Break | D | 5 | 8 / 93% | Single-target damage. 45% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Make it specifically counter a prepared guard. It currently does not break guard. |

### Ninjutsu

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Water Jet | D | 8 | 9 / 96% | Single-target damage. | Keep precision identity; connect it to Water Bullet through study or differentiation, not a second parallel starter. |
| Focused Gust | D | 8 | 8 / 94% | Single-target damage. 25% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Make it a low-force setup/footing move, distinct from a cutting attack. |
| Static Touch | D | 7 | 7 / 94% | Single-target damage. 30% base chance on a hit to apply Disrupted; currently reduces next landed ordinary attack damage by 30%. | Contact disruption with a clear cast-interruption role; avoid free long paralysis. |
| Earthen Brace | D | 6 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Low personal barrier; differentiate it from stronger Earthen Guard. |
| Mutant Cat Form: Swipe | C | 18 | 24 / 88% | Single-target damage. | Retain temporary transformation identity only with demonstrated skill; mutation observation should not grant unexplained biological powers. |
| Mutant Cat Form: Intimidate | C | 14 | 3 / 92% | Single-target damage. 85% base chance on a hit to apply Intimidated; currently reduces next landed ordinary attack damage by 30%. | Treat as a threatening imitation with a resistance check, not mutation inheritance. |
| Chakra Focus | E | 0 | Support | Restore up to 12 chakra. | Distinguish trained chakra circulation from universal Charge Chakra; review in-combat regeneration economy. |
| Projected Strike | D | 9 | 11 / 90% | Single-target damage. | Rework its generic ranged chakra-blast identity; favor a specific, visibly justified chakra application. |
| Chakra Burst | D | 12 | 14 / 88% | Single-target damage. | Differentiate from Projected Strike or consolidate with a save-safe migration after approval. |
| Ember Shot | D | 10 | 13 / 90% | Single-target damage. | Keep compact fire attack; consider a modest burn or terrain interaction after status rules are defined. |
| Cinder Veil | D | 8 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Make obscuring cinders affect targeting or accuracy, rather than behave as an earth wall. |
| Water Bullet | D | 9 | 10 / 95% | Single-target damage. | Distinguish impact from precision Water Jet; review whether both deserve separate slots. |
| Flowing Guard | D | 8 | Support | Set Guard: next clean ordinary hit reduced by about 50% plus guard training; restore up to 8 chakra after paying cost. | Give a clear deflection role and remove accidental generic Guard chakra recovery. |
| Wind Cutter | D | 10 | 11 / 92% | Single-target damage. 34% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Emphasize cutting pressure; avoid making it only a larger Focused Gust. |
| Gale Step | D | 7 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Use repositioning/evasion with explicit limits; it currently gives no speed or dodge bonus. |
| Stone Spear | D | 10 | 12 / 89% | Single-target damage. | Keep grounded piercing attack; terrain/cover interaction can justify its lower accuracy. |
| Earthen Guard | D | 9 | Support | Set Guard: next clean ordinary hit reduced by about 50% plus guard training; restore up to 8 chakra after paying cost. | Stronger deliberate cover, perhaps for an ally; remove incidental chakra refund. |
| Spark Needle | D | 9 | 10 / 93% | Single-target damage. 34% base chance on a hit to apply Disrupted; currently reduces next landed ordinary attack damage by 30%. | Keep ranged precision with weaker disruption than risky contact; current label does not itself interrupt. |
| Flash Step | D | 8 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Give a restrained movement benefit; avoid implying teleportation or elite lightning armor. |

### Genjutsu

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| False Sound | D | 8 | 3 / 90% | Single-target damage. 52% base chance on a hit to apply Disrupted; currently reduces next landed ordinary attack damage by 30%. | A brief auditory misdirection with target-reading effects rather than routine HP damage. |
| Distracting Image | D | 9 | 4 / 88% | Single-target damage. 60% base chance on a hit to apply Disrupted; currently reduces next landed ordinary attack damage by 30%. | A distinct visual feint creating a teammate opening; should not simply be False Sound with larger numbers. |
| Minor Veil | D | 7 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Perception-based concealment with a countercheck, not universal physical damage reduction. |

### Medical

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Healing Palm | D | 10 | 20 / 92% | Restore up to 20 HP to a conscious ally; no revival, lasting-injury cure or chakra restoration. | Retain basic wound-care scope. Clarify it is an introductory original technique, not a claim of advanced medical mastery. |

### Special

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Clone Technique | E | 5 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Use a nonphysical decoy that can waste or misdirect an attack. Reuse the existing mission-decoy logic as inspiration. |
| Transformation | E | 4 | Support | Noncombat for Genin; disguise options exist in supply missions. Explicit Jonin known-technique lists are not filtered by combatUsable in buildJoninCombatProfile, an audit risk. | Keep practical disguise use; add contextual deception opportunities before generic combat buffs. |
| Substitution | E | 8 | Support | Set the same Guard flag: next clean ordinary hit reduced by about 50% plus guard training; no inherent accuracy/speed change or chakra restoration. | Prepared escape response with explicit trigger, resource cost and limits; distinguish it from Guard. |

### Weapon Arts

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Kunai Throw | E | 0 | 8 / 92% | Single-target damage. | Keep dependable single-tool utility and real ammunition. |
| Shuriken Toss | E | 0 | 7 / 94% | Single-target damage. | Differentiate coverage/accuracy from kunai impact. |
| Senbon Throw | E | 0 | 6 / 96% | Single-target damage. | Precision harassment rather than arbitrary high damage or guaranteed pressure-point shutdown. |
| Basic Slash | E | 0 | 10 / 93% | Single-target damage. | Keep equipment identity; review the unusually large flat weapon-power bonus. |
| Staff Strike | E | 0 | 9 / 93% | Single-target damage. | Emphasize reach and control with existing combat constraints. |
| Kunai Feint | D | 0 | 9 / 94% | Single-target damage. 42% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Make the feint create a targeting/opening benefit. |
| Shuriken Fan | D | 2 | 11 / 90% | Single-target damage. | Keep three-projectile commitment and one-target escape-angle coverage; it is not currently area damage. |
| Senbon Pin | D | 0 | 7 / 96% | Single-target damage. 48% base chance on a hit to apply Disrupted; currently reduces next landed ordinary attack damage by 30%. | Give limited disruption with anatomical/skill constraints; avoid implying universal paralysis. |
| Crosscut | D | 4 | 15 / 90% | Single-target damage. | Differentiate through commitment and follow-up sequencing; currently one damage roll. |
| Staff Sweep | D | 2 | 10 / 92% | Single-target damage. 58% base chance on a hit to apply Off-Balance; currently reduces next landed ordinary attack damage by 30%. | Footing/space-control role; do not copy every other weakening effect. |

### Tactics

| Move | Rank | Base chakra | Base power / accuracy | Actual effect | Proposed improvement |
| --- | --- | ---: | --- | --- | --- |
| Guard | — | 0 | Support | Set Guard: next clean ordinary hit reduced by about 50% plus guard training; restore up to 8 chakra after paying cost. | Keep baseline defense; rebalance against paid defensive techniques. |
| Wait | — | 0 | Support | Restore up to 5 chakra. | Give it a reason to exist relative to Guard and Charge Chakra, or simplify the choice. |

### Additional tactics and enemy moves

| Move | Current behavior |
| --- | --- |
| Charge Chakra | Universal tactic; recover up to 10 chakra for the turn. |
| Protect | Give another conscious ally Guard; relationships can improve cover. No self-target. |
| Analyze | Reveal enemy combat profile/affinity and record in the Bingo Book. |
| Diagonal Claw Swipe | Mutant cat; cost 0, power 10, accuracy 93; single-target Taijutsu. |
| Chakra Pounce | Mutant cat; cost 6, power 32, accuracy 78; announces target one cat turn ahead; miss costs following action. Existing mission clone can lure it. |
| Disrupting Palm | Nao; cost 6, power 12, accuracy 92; base 60% Disrupted, using the shared weakening effect. |
| Low Sweep | Nao; cost 0, power 8, accuracy 92; base 40% Off-Balance. |

All projectile throws spend one corresponding tool except Shuriken Fan, which spends three shuriken. Field throwing study retrieves its tools; combat does spend them. Crosscut is one damage roll, not two separately resolved hits.

## Current learning access

Generated Genin start with Clone Technique, Transformation and Substitution plus one or two moves from their strongest discipline's package. Straight Punch and equipped basic weapon attacks are supplied separately. They do not currently get a randomly selected elemental or medical starter from this generator.

| Move | Existing learning paths |
| --- | --- |
| Water Jet | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); elemental field lesson +25. |
| Focused Gust | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); elemental field lesson +25. |
| Static Touch | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); elemental field lesson +25. |
| Earthen Brace | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); elemental field lesson +25. |
| Healing Palm | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); medical field study +25. |
| Mutant Cat Form: Swipe | Village instruction if the Jonin knows it and student meets restrictions; rare mutant-cat insight can currently directly unlock both form moves. |
| Mutant Cat Form: Intimidate | Village instruction if the Jonin knows it and student meets restrictions; rare mutant-cat insight can currently directly unlock both form moves. |
| Straight Punch | Universal basic action. |
| Sweeping Kick | Village instruction if the Jonin knows it and student meets restrictions. |
| Driving Strike | Village instruction if the Jonin knows it and student meets restrictions; 5% eligible sparring breakthrough starts learning; related-use discovery from Straight Punch after 20 uses, then 8% per eligible use for +28 learning. |
| Guard Break | Village instruction if the Jonin knows it and student meets restrictions; 5% eligible sparring breakthrough starts learning; related-use discovery from Sweeping Kick after 14 uses, then 9% per eligible use for +30 learning. |
| Chakra Focus | Village instruction if the Jonin knows it and student meets restrictions. |
| Projected Strike | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Chakra Burst | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Projected Strike after 16 uses, then 8% per eligible use for +30 learning. |
| Ember Shot | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); elemental field lesson +25. |
| Cinder Veil | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Ember Shot after 12 uses, then 9% per eligible use for +32 learning. |
| Water Bullet | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Flowing Guard | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Water Bullet after 12 uses, then 9% per eligible use for +32 learning. |
| Wind Cutter | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Gale Step | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Wind Cutter after 12 uses, then 9% per eligible use for +32 learning. |
| Stone Spear | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Earthen Guard | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Stone Spear after 12 uses, then 9% per eligible use for +32 learning. |
| Spark Needle | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Flash Step | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from Spark Needle after 12 uses, then 9% per eligible use for +32 learning. |
| False Sound | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank). |
| Distracting Image | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); related-use discovery from False Sound after 15 uses, then 8% per eligible use for +30 learning. |
| Minor Veil | Village instruction if the Jonin knows it and student meets restrictions. |
| Clone Technique | All generated Genin start with it; Academy techniques excluded from village instruction. Clone/Transformation also have mission reward paths. |
| Transformation | All generated Genin start with it; Academy techniques excluded from village instruction. Clone/Transformation also have mission reward paths. |
| Substitution | All generated Genin start with it; Academy techniques excluded from village instruction. Clone/Transformation also have mission reward paths. |
| Kunai Throw | Provided by compatible equipped gear; projectile stock required where applicable. |
| Shuriken Toss | Provided by compatible equipped gear; projectile stock required where applicable. |
| Senbon Throw | Provided by compatible equipped gear; projectile stock required where applicable. |
| Basic Slash | Provided by compatible equipped gear; projectile stock required where applicable. |
| Staff Strike | Provided by compatible equipped gear; projectile stock required where applicable. |
| Kunai Feint | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); throwing field study +25; related-use discovery from Kunai Throw after 18 uses, then 8% per eligible use for +25 learning. |
| Shuriken Fan | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); throwing field study +25; related-use discovery from Shuriken Toss after 16 uses, then 8% per eligible use for +25 learning. |
| Senbon Pin | Village instruction if the Jonin knows it and student meets restrictions; qualified field instruction (+25 for D-rank); throwing field study +25; related-use discovery from Senbon Throw after 14 uses, then 9% per eligible use for +28 learning. |
| Crosscut | Village instruction if the Jonin knows it and student meets restrictions; related-use discovery from Basic Slash after 18 uses, then 7.000000000000001% per eligible use for +25 learning. |
| Staff Sweep | Village instruction if the Jonin knows it and student meets restrictions; related-use discovery from Staff Strike after 16 uses, then 8% per eligible use for +27 learning. |

## Curriculum gaps and recommended implementation order

1. Define distinct defensive and debuff effects first. Paid defensive techniques currently compete with free Guard, which also restores chakra. Flowing Guard and Earthen Guard inherit that refund. Illusions and physical footing disruption need different outcomes.
2. Expand the existing qualified field instruction pool to the missing useful moves after their effects are approved: Taijutsu techniques, Minor Veil, Crosscut and Staff Sweep. Apply discipline-appropriate foundations rather than a blanket chakra-Control requirement to physical lessons. Preserve prerequisites, teacher knowledge/proficiency, once-only gains and existing saves.
3. Connect the newly added elemental starters to a coherent progression. Water Jet, Focused Gust, Static Touch and Earthen Brace have no related-use discovery branches, while older Water Bullet/Wind Cutter/Stone Spear/Spark Needle do. Choose distinct roles before introducing automatic unlock links.
4. Review inconsistent weapon thresholds and stock validation: Senbon Pin related discovery uses familiarity 58 while field study uses 55; generic paired Shuriken Fan teaching requires some shuriken, whereas dedicated throwing study requires three. Make any intended differences explicit.
5. Keep medical care narrow and qualified. Add ordinary Genjutsu instruction opportunities through the existing field event, and consider a future release/counterplay option once illusions have real distinct effects. Do not add a new training menu.
6. Revisit affinity-versus-body resistance. Proposal: element advantages should primarily emerge from interacting elemental attacks/barriers or explicit defenses, rather than treating a Water-affinity person's body as Water armor. This is a proposed design direction, not an implemented rule.
7. Review direct mission reward unlocks: mutant-cat insight currently grants both C-rank form techniques immediately, bypassing the 100-point learning path. Keep as a visible audit finding until an approved save-safe learning conversion is defined.

Lore-oriented proposals here are design recommendations for Dawn Village, not claims that original names, exact costs or assigned ranks are canon. Prioritize deception, preparation, readable counterplay and squad follow-ups over generic blast upgrades. No redesign is applied by this report.

## Source files

techniques.js; combatBase.js; combatFixes.js; combatTimeline.js; tacticsCombat.js; jutsuProficiency.js; techniqueLearning.js; pairedFieldPractice.js; fieldTechniqueLessons.js; fieldBreakthroughs.js; generator.js; missionRewards.js; fieldInventory.js; mutantCat.js; herbThreat.js; catClone.js; catFieldChoices.js; supplyMission.js.
