# Jōnin creator content completion checklist — v178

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

See [the current canonical audit](./canonical-creator-audit-v178.md) for the full 223-row ledger. It supersedes duplicate and historical status entries below.

## Retained checklist and release history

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

See [the current canonical audit](./canonical-creator-audit-v177.md) for the full 223-row ledger. It supersedes duplicate and historical status entries below.

## Retained checklist and release history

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

See [the current canonical audit](./canonical-creator-audit-v176.md) for the full 223-row ledger. It supersedes duplicate and historical status entries below.

## Retained checklist and release history

This release connects the workbook’s six foundational rows and all three Body Flicker rows to their stable runtime IDs and verifies a legal starting build for each. The foundation entries are free. Kunai Throw is granted by the equipped kit, including in the starting creator preview, and does not become a permanently learned move when the kit is removed.

| Source | Choice | Creator access |
| --- | --- | --- |
| NIN-001/002/003 | Transformation, Clone Technique and Substitution | Free foundation |
| TAI-001 | Straight Strike, the existing Straight Punch command | Free foundation |
| BUK-001 | Kunai Throw | Free while a compatible kit is equipped |
| GEN-016 | Genjutsu Release | Free foundation |
| NIN-004 | Body Flicker Technique | 1 TP and Substitution. Ninjutsu training or Agility 85 and Control 75. |
| NIN-013 | Body Flicker: Feint Step | 2 TP, learned Body Flicker and Ninjutsu training |
| NIN-014 | Body Flicker: Rescue Dash | 2 TP, learned Body Flicker and Strength 70 |

Body Flicker spends one action to reposition and briefly improves evasion and initiative. Feint Step shifts one band with a short evasion and next-attack aim benefit. Rescue Dash extracts a nearby ally, including an eligible downed ally, through legal formation paths. Ally load can reduce range or raise the Chakra cost. Rescue does not restore HP or clear statuses. The Fight controls preview valid destinations and the actual extraction cost. Blocked routes reject before payment. All branches use the existing turn, cooldown and movement hazard rules.

Newly generated, mobile Ninjutsu Genin can receive Body Flicker as one of their normal Academy selections. Existing characters can earn it through recorded Substitution practice, then learn the branches through Body Flicker use. These progression gates and the numerical mobility, carry and evasion rules are working gameplay values. Existing learned labels and IDs are preserved.

Clone Technique now supports placing a decoy on the caster, screening a teammate, or spreading the decoys between both. Substitution can now wait for a Critical or Heavy hit. Genjutsu Release now has a partial-success result against the first detected illusion and retains the existing ally support. The full outside-combat disguise editor, Substitution’s manual prompt and reposition, explicit selection among multiple detected illusions, and later Shadow Clone branches remain separately tracked. Working foundation numbers outside the new behavior remain at their prior game tuning.

## Verification

21 new tests pass. The selected regression suite has 1,516 passes and the same three baseline failures. The Fight movement controls compile and render with engine data. A fresh browser campaign remains unverified.

## Canonical audit and next batch

The live Starting Eligibility Matrix contains 223 source rows and 193 eligible starting rows. Of those eligible rows, 130 have exact source IDs and legal build witnesses. Another 23 have possible aliases and 40 have no direct match. A source identity and legal build establish availability. Effect parity, mission and save behavior, and device checks have separate evidence requirements.

Next, reconcile the **29 open Taijutsu and Bukijutsu rows** together. Check likely aliases such as Low Sweep and existing weapon actions before adding a duplicate. Implement genuinely missing moves in verified prerequisite groups. Then work through the remaining element, Genjutsu, Medical and general Ninjutsu rows, close retained integrations, and verify the creator on desktop and mobile before visual redesign.

See [the current canonical audit](./canonical-creator-audit-v175.md) for the full 223-row ledger. It supersedes duplicate and historical status entries below.

## Retained checklist and release history

Both combinations are available in Fight when the exact pair has learned the recipe and meets its Chemistry and Drill thresholds. Pick a shared formation band and targets, prime with either component, and complete on the partner’s turn. The first ninja commits their Chakra and cooldown on priming. The second pays on release. Cancellation before release keeps the unspent resources, including held kunai, and preserves the active ninja’s turn. The queue cancels if the primer’s next turn comes first. Combat checkpoints retain both the queue and its rolls.

| Combination | Requirements | Effect | Failed synchronization |
| --- | --- | --- | --- |
| Shrapnel Cyclone | Kunai Fan + Cutting Gale. Chemistry 30, Drill 20. | Three kunai release into the shared lane. The power budget is shared across committed targets and potential ally splash. Damaging enemy hits apply Defense Down I for one turn. | Released components resolve at about 65% where legal. The combo’s Defense Down does not apply. Released kunai are spent. |
| Scalding Veil | Flame Arc + Water Wall. Chemistry 35, Drill 25. | Steam lasts two nominal turns. Scald and Precision Down II apply to enemies inside. The first positive scald can apply Burn I if normal defenses and statuses allow it. Both sides can lose accuracy on distant visual targeting. Proximity, detection and area attacks bypass the visibility penalty. | A near miss creates weaker steam for one turn without scald or Burn. A larger miss or collapsed lane releases the reduced dominant component where legal. |

Water Wall supplies the water. A confirmed environmental source or an optional live allied Slick Ground in the committed band reduces the normal Water Wall cost from 16 to 10 Chakra before affinity or sealing adjustments. If a selected Slick Ground expires, the Fire component can still release at reduced strength. The partner never pays an unquoted dry surcharge.

The Fight preview shows the committed band, resource costs, synchronization odds and ally risk. Enemy AI uses the same queue and prefers clustered targets for Shrapnel or useful sight disruption for Scalding. Ordinary encounters retain their authored rosters. The working balance values for splash, steam accuracy penalties, duration and the partial-failure cutoff are recorded in the implementation.

A Wind Jōnin can pair with a Genin who earns Kunai Fan through equipped Kunai Throw practice. A Fire Jōnin can pair with a Water Genin who studies Water Wall from Water Bullet. The training planner has dedicated paid pair drills. Observed use of both components in a coordinated lane or Water Wall coverage during rescue pressure can also produce a rare battlefield discovery. Learned recipes still need Drill and Chemistry to become usable.

## Verification

34 new tests pass. The selected regression suite has 1,495 passes and the same three baseline failures. Both Fight panels compile and render with real engine states. A fresh browser campaign remains unverified.

## Character creator readiness

The five steps are implemented and playable. The current catalogue contains 276 nonrestricted entries, and the build audit found a legal starting path for each within 14 TP and seven paid choices. This release removes duplicate Crosscut and Staff Sweep entries and refreshes descriptions of the implemented specialties. All five planned combination recipes are playable in combat under their respective prerequisites.

Plan on roughly three more grouped passes before mechanical and device signoff.

1. Reconcile the canonical workbook catalogue. Distinguish aliases from genuinely missing starting moves and verify their requirements and effects.
2. Close the remaining gameplay and persistence integrations, including environment, damage and defense, and mission/save behavior.
3. Verify the full five-step flow on desktop and mobile with a safe fresh campaign, including legal build choices and the transition into play.

The retained 116-row canonical matrix includes already shipped entries and possible aliases. The exact missing move count depends on the first pass. Visual redesign is a separate phase after the content check, with concepts presented for approval first.

## Retained checklist and release history

Thunder Current and Mudslide Shift are playable. This milestone supersedes their earlier staged entries.

This release groups both Slick Ground follow-ups into one playable milestone. A Water teammate must create an active field. The acting pair must know its component moves and meet the recipe's Chemistry and Drill requirements. Existing saves receive no automatic unlock.

| Combo | Success | Failed synchronization |
| --- | --- | --- |
| Thunder Current | An ordered chain of up to four enemies gains enhanced retention, Slow I and up to 15 points of Delay on damaging hits. Normal chain defenses still apply. Grounded allies in the field can take conductive damage. Slick Ground remains. | Ordinary Chain Arc, with at most three targets and its usual defenses and retention. Slick Ground and conductive risk remain. |
| Mudslide Shift | The selected field becomes a mudslide. Enemies can be displaced one or two bands and receive Slow II or, on a strong margin, Bind. Grounded allies can slide one band. Anchors, blocked paths and existing hazards still matter. | Ordinary Ground Shift in the selected enemy band. The touched wet field is consumed while unrelated fields remain. |

The Fight menu shows the remaining field, the participating Water teammate, ally exposure and the committed target order or direction. The cast uses the regular hand-sign timeline and spends only the acting ninja's component cost. Damage interruption uses the standard cast refund. Voluntary cancellation spends the committed Chakra and keeps the current ally's action. If the field is gone when the signs finish, ordinary component fallback is available where legal. A saved cast keeps the committed geometry and outcome rolls and resolves once.

The combat AI uses the same preview, payment, casting and settlement paths. It checks the field's remaining lifetime, likely value compared with ordinary actions, and the risk to allies. Mudslide changes fighter positions relative to existing cover and hazards. Rebuilding or moving cover objects is still tracked separately.

Water Genin can earn Slick Ground through the Water Jet → Water Bullet → Slick Ground progression. Every four recorded uses of the known prerequisite gives 25 learning progress. Slick Ground requires Water affinity and Ninjutsu 35. This gives a Lightning or Earth Jōnin a campaign path to the required Water teammate.

Land ordinary Chain Arc through a teammate’s active Slick Ground to discover Thunder Current on the completed combat report. Discover Mudslide Shift after three qualifying field reports or paid drills and Chemistry 30. A qualifying combat report gives the pair 2 Chemistry. Each paid drill day gives 3 Chemistry and, once learned, 5 Drill. These are working progression values. The recipe can be used once both thresholds are met.

The AI flow was verified with recipe-ready enemy fixtures. Standard encounters still use their existing authored rosters.

## Verification

31 new tests pass. The selected regression suite has 1,461 passes and the same three baseline failures. The combat controls compile and render with engine data. A fresh browser campaign was not run.

## Next grouped milestone

Implement both queued fusions, Shrapnel Cyclone and Scalding Veil, together. Cover lane overlap and ammunition for Shrapnel, wet-field overlap and steam for Scalding, then connect component fallback, interruption, saved state, discovery, paid drills, AI and player controls. Preserve the remaining creator content and environmental audit. Finish the five-step creator verification before presenting UI redesign concepts for approval.

## Retained source checklist and release history

Content work precedes the visual UI overhaul. Do not remove, silently defer, or label an unfinished move complete to close this checklist. Later-only/S-rank rows are deliberately outside creation; the six disputed weapon families remain unconfirmed.

Runtime mappings below use source IDs where available. A name match is only a candidate mapping and still requires effect/prerequisite verification. A selectable source-ID entry must also pass its combat tests.

## Puppetry Simple Pool

11 planned paid choices; 2 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| PLN-PUP-001 | Puppet Deployment | D | 0 | Runtime mapped; selectable when eligible |
| PLN-PUP-002 | Puppet Strike | E | 0 | Runtime mapped; selectable when eligible |
| PLN-PUP-010 | Threaded Step | D | 1 | Runtime mapped; selectable when eligible |
| PLN-PUP-011 | Puppet Brace | D | 1 | Runtime mapped; selectable when eligible |
| PLN-PUP-012 | Hooking Arm | D | 1 | Runtime mapped; selectable when eligible |
| PLN-PUP-020 | Needle Chamber | C | 2 | Runtime mapped; selectable when eligible |
| PLN-PUP-021 | Pincer Assault | C | 2 | Runtime mapped; selectable when eligible |
| PLN-PUP-022 | Field Rigging | C | 2 | Runtime mapped; selectable when eligible |
| PLN-PUP-030 | Binding Frame | B | 3 | Runtime mapped; selectable when eligible |
| PLN-PUP-031 | Shelter Frame | B | 3 | Runtime mapped; selectable when eligible |
| PLN-PUP-032 | Spiral Combination | B | 3 | Runtime mapped; selectable when eligible |
| PLN-PUP-040 | Grand Needle Array | A | 5 | Runtime mapped; selectable when eligible |
| PLN-PUP-041 | Fortress Frame | A | 5 | Runtime mapped; selectable when eligible |

## Medical Simple Pool

27 planned paid choices; 2 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| PLN-MED-001 | Healing Palm | D | 0 | Runtime mapped; selectable when eligible |
| PLN-MED-002 | Emergency Stabilization | D | 0 | Runtime mapped; selectable when eligible |
| PLN-MED-010 | Burn Treatment | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-011 | Nerve Release | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-012 | Clear Sight | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-013 | Chakra Stimulus | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-020 | Restorative Palm | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-021 | Pain Suppression | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-022 | Adrenal Push | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-023 | Nerve Tap | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-024 | Precision Palm | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-025 | Field Extraction | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-030 | Cellular Mend | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-031 | Chakra Scalpel | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-032 | Combat Stimulant | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-033 | Trauma Guard | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-034 | Purifying Pulse | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-035 | Triage Pulse | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-040 | Regenerative Surge | A | 5 | Runtime mapped; selectable when eligible |
| PLN-MED-041 | Recovery Wave | A | 5 | Runtime mapped; selectable when eligible |
| PLN-MED-042 | Battle Stimulant | A | 5 | Runtime mapped; selectable when eligible |
| PLN-MED-070 | Venom Coating | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-071 | Toxin Assessment | D | 1 | Runtime mapped; selectable when eligible |
| PLN-MED-072 | Numbing Coating | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-073 | Irritant Coating | C | 2 | Runtime mapped; selectable when eligible |
| PLN-MED-074 | Debilitating Coating | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-075 | Toxin Suppression | B | 3 | Runtime mapped; selectable when eligible |
| PLN-MED-076 | Concentrated Venom | A | 5 | Runtime mapped; selectable when eligible |
| PLN-MED-077 | Broad Antitoxin Treatment | A | 5 | Runtime mapped; selectable when eligible |

## Sensory Simple Pool

19 planned paid choices; 2 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| PLN-SEN-001 | Basic Chakra Sense | D | 0 | Foundation implemented; see v110/v112 tests |
| PLN-SEN-002 | Analyze | D | 0 | Foundation implemented; see v110/v112 tests |
| PLN-SEN-010 | Chakra Pulse | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-011 | Target Callout | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-012 | Threat Read | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-013 | Chakra Suppression | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-014 | Signature Focus | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-015 | Route Callout | D | 1 | Runtime mapped; selectable when eligible |
| PLN-SEN-020 | Opening Call | C | 2 | Runtime mapped; selectable when eligible |
| PLN-SEN-021 | Threat Relay | C | 2 | Runtime mapped; selectable when eligible |
| PLN-SEN-022 | Blindspot Entry | C | 2 | Runtime mapped; selectable when eligible |
| PLN-SEN-023 | Signature Pursuit | C | 2 | Runtime mapped; selectable when eligible |
| PLN-SEN-024 | Concealment Veil | C | 2 | Runtime mapped; selectable when eligible |
| PLN-SEN-030 | Combat Relay | B | 3 | Runtime mapped; selectable when eligible |
| PLN-SEN-031 | Cast Read | B | 3 | Runtime mapped; selectable when eligible |
| PLN-SEN-032 | Predicted Counter | B | 3 | Runtime mapped; selectable when eligible |
| PLN-SEN-033 | Tactical Advance | B | 3 | Runtime mapped; selectable when eligible |
| PLN-SEN-034 | Hunter's Lock | B | 3 | Runtime mapped; selectable when eligible |
| PLN-SEN-040 | Battlefield Sense | A | 5 | Runtime mapped; selectable when eligible |
| PLN-SEN-041 | Coordinated Opening | A | 5 | Runtime mapped; selectable when eligible |
| PLN-SEN-042 | Wide Signature Sweep | A | 5 | Runtime mapped; selectable when eligible |

## Fuinjutsu Simple Pool

23 planned paid choices; 0 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| FUU-001 | Storage Seal | D | 1 | Mission Supplies mapped; verify retained adapters |
| FUU-002 | Minor Barrier Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-003 | Hindering Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-004 | Disrupting Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-005 | Dulling Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-006 | Fortifying Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-007 | Chakra Drag Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-008 | Repulsion Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-009 | Chakra Reserve Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-010 | Expanded Storage Seal | C | 2 | Mission Supplies mapped; verify retained adapters |
| FUU-011 | Barrier Seal | C | 2 | Runtime mapped; selectable when eligible |
| FUU-012 | Binding Seal | C | 2 | Runtime mapped; selectable when eligible |
| FUU-013 | Chakra Friction Seal | C | 2 | Runtime mapped; selectable when eligible |
| FUU-014 | Weakening Seal | C | 2 | Runtime mapped; selectable when eligible |
| FUU-015 | Chakra Suppression Seal | B | 3 | Runtime mapped; selectable when eligible |
| FUU-016 | Element Dampening Seal | B | 3 | Runtime mapped; selectable when eligible |
| FUU-017 | Seal Break | B | 3 | Runtime mapped; selectable when eligible |
| FUU-018 | Grand Storage Seal | A | 5 | Mission Supplies mapped; verify retained adapters |
| FUU-019 | Barrier Array | A | 5 | Runtime mapped; selectable when eligible |
| FUU-020 | Lockdown Array | A | 5 | Runtime mapped; selectable when eligible |
| FUU-021 | Chakra Lock Seal | A | 5 | Runtime mapped; selectable when eligible |
| FUU-023 | Attraction Seal | D | 1 | Runtime mapped; selectable when eligible |
| FUU-024 | Anchoring Seal | D | 1 | Runtime mapped; selectable when eligible |

## Ninja Tools Simple Pool

60 planned paid choices; 0 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| PLN-TOOL-001 | Weapon Feint | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-002 | Smoke Screen | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-003 | Caltrop Scatter | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-004 | Quick Swap | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-005 | Flash Bomb Burst | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-006 | Layered Trapline | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-007 | Kill Zone | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-010 | Shuriken Volley | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-011 | Shuriken Fan | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-012 | Ricochet Shuriken | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-013 | Crossfire Pattern | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-014 | Shuriken Storm | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-015 | Projectile Multiplication Technique | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-020 | Precision Needle | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-021 | Senbon Barrage | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-022 | Nerve Strike | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-023 | Precision Point Cascade | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-024 | Eight-Point Suppression | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-030 | Kunai Rush | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-031 | Deflecting Kunai | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-032 | Explosive Tag Kunai | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-033 | Wire-Anchored Throw | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-034 | Counter Throw | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-035 | Adaptive Kunai Form | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-040 | Staff Jab | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-041 | Staff Sweep | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-042 | Levering Disarm | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-043 | Vaulting Counter | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-044 | Iron Circle | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-050 | Sword Quickdraw | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-051 | Crosscut | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-052 | Deflecting Guard | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-053 | Quickdraw Counter | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-054 | Guard Break Cleave | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-055 | Iaido Finisher | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-060 | Chain Lash | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-061 | Reaping Cut | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-062 | Ankle Snare | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-063 | Hooking Reap | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-064 | Weapon Catch | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-065 | Drag and Reap | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-066 | Reaping Lock | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-070 | Fan Strike | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-071 | Deflecting Fan | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-072 | Repelling Gust | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-073 | Wind Screen | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-074 | Wind Conduit | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-075 | Cutting Gale Fan | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-076 | Tempest Fan | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-080 | Chakra Edge | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-081 | Extended Edge | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-082 | Twin Chakra Rush | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-083 | Piercing Chakra Slash | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-084 | Resonant Sever | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-090 | Storage Draw | D | 1 | Runtime mapped; selectable when eligible |
| PLN-TOOL-091 | Scatter Release | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-092 | Weapon Rain | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TOOL-093 | Twin Scroll Arsenal | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TOOL-008 | Smoke Withdrawal | C | 2 | Runtime mapped; selectable when eligible |
| PLN-TOOL-045 | Interception Thrust | B | 3 | Runtime mapped; selectable when eligible |

## Discipline Expansion

30 planned paid choices; 0 foundations.

| Source | Technique | Rank | TP | Implementation state |
|---|---|---|---:|---|
| PLN-NIN-701 | Focused Chakra Lance | B | 3 | Runtime mapped; selectable when eligible |
| PLN-NIN-702 | Layered Chakra Guard | B | 3 | Runtime mapped; selectable when eligible |
| PLN-NIN-703 | Chakra Tether Rescue | B | 3 | Runtime mapped; selectable when eligible |
| PLN-NIN-710 | Concentrated Chakra Cannon | A | 5 | Runtime mapped; selectable when eligible |
| PLN-NIN-711 | Chakra Shelter | A | 5 | Runtime mapped; selectable when eligible |
| PLN-FIR-701 | Searing Bolt | B | 3 | Runtime mapped; selectable when eligible |
| PLN-FIR-710 | Flamebreak Wave | A | 5 | Runtime mapped; selectable when eligible |
| PLN-FIR-711 | White Ember Spear | A | 5 | Runtime mapped; selectable when eligible |
| PLN-WAT-701 | Pressure Jet | B | 3 | Runtime mapped; selectable when eligible |
| PLN-WAT-702 | Flowing Bulwark | B | 3 | Runtime mapped; selectable when eligible |
| PLN-WAT-710 | Crashing Current | A | 5 | Runtime mapped; selectable when eligible |
| PLN-WAT-711 | Deepwater Lance | A | 5 | Runtime mapped; selectable when eligible |
| PLN-EAR-701 | Stone Hammer | B | 3 | Runtime mapped; selectable when eligible |
| PLN-EAR-702 | Bastion Shell | B | 3 | Runtime mapped; selectable when eligible |
| PLN-EAR-710 | Faultline Break | A | 5 | Runtime mapped; selectable when eligible |
| PLN-EAR-711 | Rampart Enclosure | A | 5 | Runtime mapped; selectable when eligible |
| PLN-WIN-701 | Crosswind Screen | B | 3 | Runtime mapped; selectable when eligible |
| PLN-WIN-710 | Vacuum Spear | A | 5 | Runtime mapped; selectable when eligible |
| PLN-WIN-711 | Gale Front | A | 5 | Runtime mapped; selectable when eligible |
| PLN-LIT-701 | Thunderbolt Dart | B | 3 | Runtime mapped; selectable when eligible |
| PLN-LIT-702 | Disrupting Current | B | 3 | Runtime mapped; selectable when eligible |
| PLN-LIT-710 | Thunderline Lance | A | 5 | Runtime mapped; selectable when eligible |
| PLN-LIT-711 | Storm Circuit | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TAI-701 | Driving Elbow | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TAI-702 | Breaker Combination | B | 3 | Runtime mapped; selectable when eligible |
| PLN-TAI-710 | Crushing Advance | A | 5 | Runtime mapped; selectable when eligible |
| PLN-TAI-711 | Relentless Combination | A | 5 | Runtime mapped; selectable when eligible |
| PLN-GEN-701 | False Pursuit | B | 3 | Runtime mapped; selectable when eligible |
| PLN-GEN-710 | Fractured Battlefield | A | 5 | Runtime mapped; selectable when eligible |
| PLN-GEN-711 | Hollow Victory | A | 5 | Runtime mapped; selectable when eligible |

v136 maps Staff Jab/Staff Sweep (PLN-TOOL-040/041):26 Tools rows,Staff2/5,NOT full completion. Reach and selected front-band hits/Delay10 are tested. Levering Disarm and both Staff reactions remain OPEN;see staff-foundations-v136.md. All earlier integration limitations remain.

v137 maps Levering Disarm,Vaulting Counter,Iron Circle:Staff5/5 and29 Tools rows.13TP/five purchases. Working status duration,training bridge,equipment selection and reaction precedence are explicitly documented;remaining integration work is NOT closed. See staff-control-v137.md.

v138 maps Sword Quickdraw/Crosscut:31 Tools rows;two purchases/3TP. Ready Sword utility and one sequence-level Bleed are tested. Global Bleed calibration,per-instance blade state,Genin utility wiring and remaining Sword rows stay OPEN. See sword-foundations-v138.md.

v139 maps Deflecting Guard/Guard Break Cleave:33 Tools rows,Sword4/6,8TP/four. Quickdraw Counter/Iaido Finisher remain OPEN with movement/commit triggers;working contest/Defense Down and global integration limits documented in sword-defense-v139.md.

v140 maps Quickdraw Counter/Iaido Finisher:Sword6/6,35 Tools rows.9TP/three capstone path;all six16TP intentionally exceeds14TP. Standard movement/Contact triggers and Ready/Bleed behavior tested. Custom movement adapters,mastery,blade instances and global reaction/Bleed reconciliation remain OPEN;see sword-capstones-v140.md.

v141 maps Chain Lash,Reaping Cut,Ankle Snare,Hooking Reap,Weapon Catch:Chain5/7,40 Tools rows,9TP/five. Drag and Reap/Reaping Lock conditional sequences remain OPEN. Shared Bleed/Disarmed/gear/reaction limitations retained;see chain-foundations-v141.md.

v142 maps Drag and Reap/Reaping Lock:Chain7/7,42 Tools rows.10TP/four capstone path;all7 total17TP exceeds14TP. Conditional stages,preactivationSlow snapshot,Delay/Slow/final damage/Bleed tested;working Contact/mastery/shared-status and integration limits retained. See chain-sequences-v142.md.

v143 maps Fan Strike,Repelling Gust,Cutting Gale Fan,Tempest Fan:War Fan4/7,46 Tools rows. Wind chain10TP/three;with physical strike11TP/four.19 tests cover hybrid scaling,source gates,landed push/Delay,defenses,hazards,saved casting and one payment. Deflecting Fan,Wind Screen,Wind Conduit remain OPEN next;see war-fan-v143.md for working geometry/formula and retained integrations. NOT full content completion.

v144 maps Deflecting Fan,Wind Screen and Wind Conduit:War Fan7/7,49 Tools rows.16 tests cover automatic attack reaction,fixed directed band/own-turn lifetime,saved casting,and strongest-only final Wind amplification. Defenses plus Gust8TP/four;all seven17TP does not fit14TP. Working eligibility/geometry/lifecycle/training and retained integrations remain OPEN;see war-fan-defense-v144.md. Next Chakra Blades/Arsenal Scroll,eligible B/A Summoning,remaining canonical rows and ALL retained integrations.

v145 maps Chakra Edge,Extended Edge,Twin Chakra Rush,Piercing Chakra Slash,Resonant Sever:Chakra Blades5/5,54 Tools rows. Full set13TP/five;capstone11TP/four.15 tests cover70/30 hybrid,Reach,relative ordinary mitigation penetration preserving Protect/barriers,two-hit payment,Chakra restrictions and saved cooldowns. Source-classification/formula/mixed-output/mastery integrations remain OPEN;see chakra-blades-v145.md. Next real prepared Arsenal Scroll storage/equip/ammo lifecycle,eligible B/A Summoning,remaining canonical rows and ALL retained work.

v146 maps Storage Draw:55 Tools rows,Arsenal1/4 creator choices. Real paid scroll/prepacked owned weapon,ready-vs-stored exclusivity,equip and saved mission lifecycle implemented;18 focused tests. See storage-draw-v146.md for working one-slot/media/economy and Jōnin/Cat/Herb ownership scope. Refreshed live Tools source adds OPEN Smoke Withdrawal PLN-TOOL-008 and Interception Thrust PLN-TOOL-045;historical Staff5/5 and Fieldcraft7 counts referred only to the older snapshot. Scatter Release,Weapon Rain,Twin Scroll Arsenal remain OPEN next with actual stored ammunition. All prior integrations remain.

v100 completes Nerve Shock and Chain Arc prerequisite entries plus Disrupting Current and Storm Circuit. Core expansion30/30 playable after v107 adds Chakra Thread and Chakra Tether Rescue. This is not full creator completion. Legacy Spark Needle remains its existing runtime version; canonical source numerical reconciliation is still open.

Genjutsu v103 maps GEN-001–006 for creator/combat. Ambiguous auditory targets, infiltration dialogue, full sensor-confidence tiers and generic maintained techniques remain explicit integration work; see genjutsu-chains-v103.md. Runtime mapping does not close these source extensions.

Wind v104 maps NIN-410/411/413/414 for creator/combat. Deflection Current and its alternative Vacuum Pull prerequisite are live in v105. Generic airborne payload/smoke-volume reactions and direction-specific arcs remain open; see wind-defense-v105.md. Optional guard pressure, global collateral/terrain destruction, Shrapnel Cyclone/Firestorm Vortex combos and generalized movement hazards remain OPEN; see wind-content-v104.md.

Fire v106 maps NIN-111/114 through the Ember Shot prerequisite path. Fire Wall, Cinder Mine, alternative prerequisite routes, canonical Ember Shot numerical reconciliation, ignition/collateral, heated-band aftermath and global combos remain OPEN. See fire-area-v106.md.

Medical Toxins weapon delivery is live in v99. v108 adds owned puppet control and Medical contact/needle-module delivery, separate payloads and saved preparer strength. All13 authored Puppetry pool rows are live after v109:2 foundations plus11 paid choices. Array coating exclusion, saved target selection, physical Bind and source-dependent defenses are tested. Final puppet art, broader visual playtesting and ammo unification remain OPEN.

Chakra Thread/Tether v107 maps NIN-018 and PLN-NIN-703. Thread uses explicitly authored light-object interactions only. Generic mission object placement, trap payloads, inventory recovery, ongoing thread links and canonical Puppetry reconciliation remain OPEN; see chakra-thread-v107.md. Three additional baseline failures reproduce on untouched v106 in accuracy-team/contact-cover/disruption suites; retain the four older v89/v10 failures too.

Puppetry v108 adds specialty selection,50-Integrity chassis, owner-only commands,2-Chakra upkeep, paid packed needles/repair kits and persistent repairs. New numeric economy defaults and starting Puppetry70 are working choices. No free ammo/repair or automatic grants to existing saves. v109 implements Binding Frame, Shelter Frame, Spiral Combination, Grand Needle Array and Fortress Frame with all predecessor gates. Bind escape timing/formula and interception edge policies are explicitly working choices. Next: Sensory foundation and D/C detection/information chains, then the remaining source checklist. See puppetry-v109.md and preserved source snapshot.

Sensory v110 maps Basic Chakra Sense, Chakra Pulse, Signature Focus and Signature Pursuit:1 foundation/3 paid choices. Working numerical detection/range bridge is explicit in sensory-v110.md. Analyze source critical bonus and information reconciliation, the remaining tactical relays, suppression/stealth, remaining B/A and mission information remain OPEN. Do not equate the existing Bingo Book Analyze with the full source row.

Sensory v111 adds Target Callout, Threat Read and Threat Relay:7/21 source rows, one foundation/six paid choices. Analyze, Opening Call and Route Callout remain OPEN for the next critical/movement batch; critical engine dependency is documented in sensory-relay-v111.md. Suppression/stealth, B/A and mission information remain OPEN.

Sensory v112 implements Analyze (Bingo Book preserved), Opening Call and Route Callout:10/21 source rows, two foundations/eight paid choices. Critical resolution defaults5% x1.5; noncritical Bleed and item-force exclusions are tested. Suppression/stealth, B/A and mission information remain OPEN. Canonical global defense order/single rounding and older formula reconciliation remain OPEN; see critical-relay-v112.md for working compatibility details. Previous release statements above are historical.

Sensory v113 adds Chakra Suppression, Blindspot Entry and Concealment Veil:13/21 source rows, two foundations/eleven paid choices. Maintained upkeep, Hidden/Ambush, committed movement and independent Veil recipients are implemented. Detection now follows the locked source formula, superseding the v110 provisional bridge. Remaining B/A chains, mission information, full observation/terrain and canonical defense/formula reconciliation remain OPEN. See stealth-v113.md for working policies and18 tests. Historical unfinished-move statements above are superseded only for these three completed rows.

Sensory v114 adds Combat Relay, Cast Read and Predicted Counter:16/21 source rows, two foundations/fourteen paid choices. Continuous strongest bonuses, cast metadata/interrupts and one-use nonrecursive basic counters are tested. Five B/A moves remain: Tactical Advance, Hunter’s Lock, Battlefield Sense, Coordinated Opening and Wide Signature Sweep. Mission information and all retained integrations remain OPEN. See advanced-sensory-v114.md and18 focused tests.

Sensory v115 adds Tactical Advance and Hunter’s Lock:18/21 creator rows, two foundations/sixteen paid choices. Gauge scheduling, strongest Evasion, three-turn tracking Reveal and two landed-attack charges are implemented. The three A-rank rows remain: Battlefield Sense, Coordinated Opening and Wide Signature Sweep. Mission information, derived clone sensing and all retained integrations remain OPEN. See sensory-advance-v115.md and18 focused tests.

Sensory v116 adds Battlefield Sense, Coordinated Opening and Wide Signature Sweep:21/21 creator rows, two foundations/nineteen paid choices. Recurring shared detection, strongest squad bonuses, bounded gauge scheduling and encounter-use persistence are tested. This does NOT close mission information, observation/range/confidence or derived Shadow Clone Relay PLN-SEN-050. Next: Sealing storage/carry reconciliation and D/C chains, then remaining confirmed Tools/B-A Summoning/canonical moves. All retained extensions remain OPEN. See elite-sensory-v116.md and20 focused tests.

Sealing v117 adds Storage Seal, Expanded Storage Seal, Minor Barrier Seal and Barrier Seal:4/23 creator rows. Separate real-stock sealed packing, departure Chakra, cat/herb save/return handling and18/32 non-additive barriers are tested. Other mission adapters, arbitrary gear/weight/ammo storage, cross-mission containers and Grand Storage retrieval remain OPEN. Next: Hindering/Disrupting/Dulling/Fortifying Seal, then remaining control/strain/resource and B/A chains. See sealing-storage-barriers-v117.md and18 tests.

Sealing v118 adds Hindering, Disrupting, Dulling and Fortifying Seal:8/23 creator rows.19 focused tests cover zero-HP delivery, separate strongest timed effects, matching cures, gauge rescheduling, items, physical protection and saved casts. Source accuracy reconciliation, Seal Break, attributed ongoing damage/mixed packets and every prior integration remain OPEN. See sealing-debuffs-v118.md. Next source batch: Chakra Drag, Chakra Friction and Weakening Seal. Historical next-step statements above are superseded only for completed rows.

Sealing v119 adds Chakra Drag Seal, Chakra Friction Seal and Weakening Seal:11/23 rows mapped. Shared cost preview/payment, strongest independent expiry, saved reservations and both prerequisite chains are tested (13 new tests). Rounding/order are working choices. Maintained upkeep/prep strain semantics, attributed ongoing damage, mixed packets, Seal Break and all prior integrations remain OPEN. Next: source-check Repulsion/Attraction/Anchoring/Binding, then Reserve and B/A chains. See sealing-strain-v119.md. Historical next-step statements above are superseded only for completed rows.

Sealing v120 adds Repulsion, Attraction, Anchoring and Binding Seal:15/23 rows mapped,5TP/four purchases.16 tests cover one-band displacement/Delay10, one-use Anchor, voluntary-only Sealing Bind, saved targets, hazards and Wind/summon integration. Eight rows remain: Reserve, Suppression, Dampening, Seal Break, Grand Storage, Barrier Array, Lockdown Array and Chakra Lock. Source removal/accuracy and all retained integrations remain OPEN; see sealing-control-v120.md. Historical next-step statements above are superseded only for completed rows.

Sealing v121 adds Chakra Reserve:16/23 rows mapped.16 tests cover creator/material preparation, Supplies/departure, field/combat release, reduced maximum, reports and next-encounter persistence without duplicate Chakra. Cat/herb adapters are covered; other mission adapters and future Seal Break/Chakra Lock interactions remain OPEN. Material price/action timing are working choices. Next:B-rank Suppression/Dampening/Seal Break, then four A-rank rows. See chakra-reserve-v121.md. Historical next-step ordering above is superseded for Reserve only; no retained integration is dropped.

Sealing v122 adds Chakra Suppression Seal, Element Dampening Seal and Seal Break:19/23 creator rows mapped.20 focused tests cover locked contests, strongest strain, chakra output, dynamic band/element defense, post-barrier HP reduction, effect/layer selection and saved casts. Four A-rank rows remain:Grand Storage, Barrier Array, Lockdown Array and Chakra Lock. Seal Break mission/Reserve/wall/legacy-provenance adapters, prepared Dampening extension, upkeep/prep strain, attributed ongoing damage and all prior integrations remain OPEN. See advanced-sealing-v122.md for locked versus working rules. Historical next-step ordering is superseded only for these three rows; no retained content is dropped.

Sealing v123 adds Barrier Array, Lockdown Array and Chakra Lock Seal:22/23 creator rows mapped.20 tests cover whole-squad independent barriers, locked per-occupant contests, Bind/Slow, exposure gates, Chakra-costing action/cast prevention, Seal Break and saved encounter reservations. Grand Storage remains OPEN:next is its60% capacity plus real quick-retrieval/swap lifecycle, not a capacity-only shortcut. Direct-upgrade presentation, upkeep/prep strain, global defenses and ALL retained integrations remain OPEN. Exposure/occupancy/lifecycle bridges are working policies; see sealing-capstones-v123.md. Current summary supersedes only completed rows from earlier history.

Sealing v124 adds Grand Storage Seal and real sealed retrieval:23/23 creator source rows mapped, NOT all integrations complete.18 tests cover60% highest-only capacity,10 departure Chakra, own-turn quick retrieval, ordinary action retrieval, saved stock/allowance, reports/return and legacy compatibility. New departures split ready/sealed combat inventory; in-flight saves retain old behavior. Barrier upgrade presentation is reconciled. Physical storage media/economy, other mission/gear/ammo adapters, Seal Break integration and ALL prior extensions remain OPEN. Next:confirmed Ninja Tools shared utility/material foundations and chains, then eligible B/A Summoning/canonical rows. See grand-storage-v124.md; older next-step ordering is historical.

Ninja Tools v125 maps Weapon Feint and Flash Bomb Burst (PLN-TOOL-001/005), two purchases/3TP.18 tests cover source damage, attempt-consumed openings, independent exposure/expiry, paid owner-packed Flash stock, sealed retrieval and report/reload persistence. Small-area coverage, exposure coefficients and price are working values; see ninja-tools-v125.md. Smoke Screen, Caltrop Scatter, Quick Swap, Layered Trapline, Kill Zone, projectile/confirmed weapon/scroll chains, eligible B/A Summoning, canonical aliases and ALL retained integrations remain OPEN. No UI redesign or source closure is implied.

Ninja Tools v126 maps Smoke Screen and Caltrop Scatter (PLN-TOOL-002/003):four Tools rows now mapped including v125, NOT all Tools.22 tests cover real owner stock, field side/band/lifetime, direct accuracy/observation, Clearing Gust, voluntary/forced/intermediate movement, saved trigger tokens, independent Slow/wards and travel knockout. Working field/contest/economy policies are in tool-fields-v126.md. Next:Quick Swap plus real ready-carried loadout handling, then Layered Trapline/Kill Zone paid multi-material traps. Projectile/confirmed weapon/scroll chains, eligible B/A Summoning, canonical reconciliation and ALL retained extensions remain OPEN.

Ninja Tools v127 maps Quick Swap (PLN-TOOL-004):five Tools rows mapped, NOT all Tools.12 tests cover two-Priority eligibility, explicit owned reserve readiness in Supplies, action-free switching, active equipment/basic commands, saved own-turn allowance, no ammunition refill and mission report/next-encounter persistence. See quick-swap-v127.md for current Jōnin ownership scope and working gear policies. Next:Layered Trapline/Kill Zone with paid wire/anchors/tags, then remaining projectile/confirmed weapon/scroll chains, eligible B/A Summoning and canonical rows. All retained integrations remain OPEN.

Ninja Tools v128 maps Layered Trapline and Kill Zone (PLN-TOOL-006/007):seven shared Fieldcraft rows mapped, NOT all Tools or creator content. Two purchases/8TP for this prerequisite chain.22 focused tests cover owner-paid multi-material preparation, finite shared triggers, voluntary/forced travel, saved charges, Delay35 cap, Slow/wards, barriers and supply reports. Boundary/zone geometry, economy and current-actor Delay scheduling are explicit working policies in traps-v128.md. Next:projectile/confirmed weapon/Arsenal Scroll chains, eligible B/A Summoning and canonical rows. ALL retained integrations and five-step verification remain open before UI concepts for approval.

Ninja Tools v129 maps Shuriken Volley, Crossfire Pattern and Shuriken Storm (PLN-TOOL-010/013/014):ten Tools rows mapped, NOT all creator content. Three purchases/6TP; Volley→Storm4TP.21 tests cover authored random attempts, independent accuracy, canonical physical scaling, Priority/equipment/ammo gates, Crossfire follow-up, saved cross-band targets and bounded coatings. See shuriken-v129.md for working accuracy/mastery/ammo policies. Canonical Shuriken Fan, Ricochet and Projectile Multiplication remain OPEN next, followed by all remaining confirmed weapon/scroll chains, eligible B/A Summoning, canonical rows and retained integrations.

Ninja Tools v130 maps canonical Shuriken Fan, Ricochet Shuriken and Projectile Multiplication (PLN-TOOL-011/012/015):13 Tools rows, all six Shuriken rows mapped, NOT all content/integrations.18 tests cover legacy/canonical Fan, declared hard-surface paths, hybrid packets, original-only coatings and paid delayed casts/reloads. Multiplication chain9TP; all six Shuriken moves14TP/six choices. See shuriken-completion-v130.md for explicit environment/mastery/ammo/payload limits. Next:Senbon, then Kunai/confirmed contact weapon/Arsenal Scroll chains, eligible B/A Summoning, canonical reconciliation and ALL retained integrations.

Ninja Tools v131 maps Precision Needle and Senbon Barrage (PLN-TOOL-020/021):15 Tools rows,2/5 Senbon rows mapped, NOT full completion. Two purchases/3TP.17 tests cover Senbon scaling, bounded Power16/coatings, Needle Slow, defenses, owner ammunition, cooldowns and reload. Nerve Strike/Precision Point Cascade/Eight-Point Suppression remain OPEN next with selection, training and mastery gates. See senbon-foundations-v131.md for working grouped-volley/scaling/ammo policies. All retained integrations and later UI approval gate remain OPEN.

Ninja Tools v132 maps Nerve Strike, Precision Point Cascade and Eight-Point Suppression (PLN-TOOL-022/023/024):18 Tools rows,all five Senbon rows mapped under explicit working training/mastery prerequisites,NOT all integrations complete.19 focused tests cover selectable disruptions,independent checks,defenses,commitments/reload and one payment. All five cost13TP/five purchases. Precision Needle as creator precision-training prerequisite and learned predecessors as mastery bridges are working policies;Medical/mentor/NPC alternatives remain OPEN. Next:Kunai,remaining confirmed weapons/Arsenal Scroll,eligible B/A Summoning,canonical rows and ALL retained integrations. See senbon-advanced-v132.md.

Ninja Tools v133 maps Kunai Rush,Deflecting Kunai and Wire-Anchored Throw (PLN-TOOL-030/031/033):21 Tools rows,3/6 Kunai source rows mapped,NOT full completion. Three purchases4TP.20 tests cover contact rules,prepared physical deflection,owner-paid wire/Pull/Delay/hazards and saved resources. Contest coefficients,light cutoff and preparation timing are WORKING policies in kunai-foundations-v133.md. Explosive Tag Kunai,Counter Throw and Adaptive Kunai Form remain OPEN next. All other planned content/integrations and UI approval gate remain retained.

Ninja Tools v134 maps Counter Throw/Adaptive Kunai Form (PLN-TOOL-034/035):23 Tools rows,5/6 Kunai mapped,NOT full completion.18 tests cover immediate eligible miss/deflection counters,one-ammo payment,cooldown,saved Adaptive cycle,coatings and no recursion. Reaction chain9TP/three purchases. Overlap/range/mastery policies are WORKING in kunai-counters-v134.md. Explosive Tag Kunai with Item Force blast/friendly-fire/materials remains OPEN next. All retained integrations,including cross-system reaction precedence,and later UI approval gate remain OPEN.

Ninja Tools v135 maps Explosive Tag Kunai (PLN-TOOL-032):24 Tools rows,all six Kunai mapped,NOT all creator content/integrations. All six14TP/six purchases.16 tests cover Item Force24/14,one placement check,atomic personal ammo/tag payment,target cap/bands,shared-zone friendly fire,defenses and saved state. See tag-kunai-v135.md for WORKING blast geometry/formulas/selection/miss rules. Next:confirmed contact weapon/Arsenal Scroll chains,eligible B/A Summoning,canonical rows and ALL retained integrations. UI concepts remain after full content/five-step verification.

v147 maps Scatter Release, Weapon Rain and Twin Scroll Arsenal:58 Tools rows;Arsenal4/4 creator choices. Full chain11TP/four purchases. Actual paid prepacked projectiles,one payment per cast,saved targets across up to2 selected bands,and landed Accuracy Down tested. This is NOT full content completion. See arsenal-attacks-v147.md for working packet price/capacity,physical projectile classification,small-area geometry and mastery policies. Smoke Withdrawal and Interception Thrust remain OPEN next,followed by eligible B/A Summoning,canonical rows and ALL retained integrations. Older next-step text below is historical.

v148 maps Smoke Withdrawal and Interception Thrust (PLN-TOOL-008/045):60 Tools source rows mapped,Shared Fieldcraft8/8 and Staff6/6 in the refreshed snapshot. NOT full creator content or integration completion. Smoke uses paid personal stock/free retreat/user-turn smoke expiry;Interception uses automatic entry/Contact reactions and displacement cancellation. Working defensive training and reaction-order/adapters documented in tools-additions-v148.md. Next:live-source eligible B/A Summoning kits,then remaining canonical rows and ALL retained integrations. Older OPEN mentions of these two rows are historical,not current.

v149 maps Numako SUM-003:creator Frog3/4,overall11/20 creator-eligible named summon kits. Water Spray,Tongue Bump,and Oil Slick movement/Fire interaction implemented. Buntao remains OPEN next;Numako terrain persistence after dismissal/KO and authored minor-terrain routes remain explicit integrations,not dropped. See numako-v149.md and live frog-source-v149.json. All earlier extensions remain retained;this is NOT full creator completion.

v150 maps Buntao SUM-004:Great Leap Transport,Landing Crash,Heavy Body Slam and ordinary Great Frog Leap recovery. Frog4/4 and12/20 creator-eligible named kits playable;minor-terrain route adapters and retained integrations remain OPEN.18 focused tests;1047 selected/1044 pass/3 unchanged failures. See buntao-v150.md and buntao-source-v150.json. Next:eligible Snake/Slug/Monkey/Dog B/A kits,remaining canonical rows and ALL retained integrations before creator verification/UI approval. Prior next-step text is historical;NOT full creator completion.

v151 maps Moro SUM-009:Cobra Fang,Pursuit Strike and optional Shed Skin/retreat. Snake3/4,overall13/20 eligible named kits playable.21 focused pass;1068 selected/1065 pass/3 unchanged failures. Renga remains OPEN next,then Slug/Monkey/Dog B/A,canonical rows and ALL retained integrations. Working reaction toggles,resistance conversions,target choice,venom delivery and minor-terrain adapters explicitly documented in moro-v151.md;NOT full creator completion. Prior next-step entries are historical.

v152 maps Renga SUM-010:Predator Snare,Crushing Coil,Tail Hammer,Ironcoil Mass. Snake4/4,Frog4/4,overall14/20 eligible named summon kits.21 focused pass;1089 selected/1086 pass/3 unchanged failures. Ground Serpent terrain routes,shared resistance conversion/custom movement and all retained integrations remain OPEN in renga-v152.md. Next:Slug/Monkey/Dog B/A kits,canonical rows and ALL retained integrations before full creator verification/UI approval. NOT full creator completion;prior next-step entries are historical.

v153 maps Nuri SUM-014:Colony Renewal,Colony Guard,Remote Purge,Mucus Pellet,attached Colony Division markers and Adhesive25 resistance. Slug3/4,overall15/20 eligible named kits.18 focused pass;1107 selected/1104 pass/3 unchanged baseline failures. Clinging Crawl terrain routes,shared resistance conversion and ALL retained integrations remain OPEN;see nuri-v153.md. Next Kanna SUM-015,Monkey/Dog B/A,canonical rows and retained integrations before full creator verification/UI approval. NOT full content completion.

v154 stages Kanna Sanctuary Renewal and Purifying Network with11 focused tests;1118 selected/1115 pass/3 unchanged baseline failures. SUM-015 stays creator-locked:shared Sanctuary Ward,Emergency Cocoon and remaining kit are OPEN,not dropped. Playable count stays15/20,Slug3/4. See kanna-support-v154.md and full locked source snapshot. Next complete Kanna,then Monkey/Dog B/A,canonical rows and ALL retained integrations.

v155 unlocks Kanna SUM-015 full five-command kit:shared Sanctuary Ward,Emergency Cocoon,Renewal,Network,Pellet and Adhesive30. Slug4/4,overall16/20 eligible named kits.15 new focused tests pass;1133 selected/1130 pass/3 unchanged baseline failures. Critical deterioration/0HP targeting,nominal-turn bridge,Ward Dispel/environment adapters,terrain and ALL retained integrations remain OPEN;see kanna-v155.md. Next Monkey/Dog B/A,canonical rows and full integration reconciliation before creator/UI gate.

v156 unlocks Gaku SUM-019:Heavy Staff Smash,Linked Assault and Warstaff Sweep. Monkey3/4,overall17/20 eligible named kits.12 focused tests pass;1145 selected/1142 pass/3 unchanged failures. Nimble Climber,shared routing/formulas and ALL retained integrations remain OPEN;see gaku-v156.md. Next Tetsu,Dog B/A,canonical rows and full integration reconciliation before creator/UI gate.

v157 unlocks Tetsu SUM-020:Masterstaff Crush,Commander’s Call,Grand Staff Arc,Brace Command. Monkey4/4,overall18/20 eligible named kits.16 focused pass;1161 selected/1158 pass/3 unchanged failures. Nimble terrain,shared formula/reaction/Guard adapters and ALL retained integrations remain OPEN;see tetsu-v157.md. Next Kageo,Gento,canonical rows and all integration reconciliation before creator/UI gate.

v158 unlocks Kageo SUM-024:Double Scent,Pack Fang,Hounding Rush,Pack Momentum and Keen Nose15 metadata. Dog3/4,19/20 eligible named kits.16 focused pass;1177 selected/1174 pass/3 unchanged failures. Working35 shared external Advance/Delay budget integrated with Medical/Sensory;Hidden mark tracking retained. Generic mission scent,custom movement/damage/AI and ALL earlier integrations remain OPEN;see kageo-v158.md. Next Gento,canonical rows and full integration reconciliation before creator/UI gate.

v159 unlocks Gento SUM-025: Leader’s Scent, Alpha Fang, Pursuit Order, one shared-charge Pack Guard and Keen Nose20 metadata. Dog4/4, all five families4/4, 20/20 eligible named kits; NOT all creator content or integrations. 14 focused pass; 1191 selected/1188 pass/3 unchanged failures. Remaining canonical rows, source aliases and ALL retained integrations remain OPEN. See gento-v159.md. Next reconcile canonical matrix and retained integrations, then five-step desktop/mobile creator verification, then multiple UI concepts for approval before redesign.\n\nv160 maps Fire Wall NIN-112 boundary hazard and alternative Furnace Wave prerequisite. Both full Fire chains11TP/four purchases. Working signs/duration/exposure/Burn documented in fire-wall-v160.md. Cinder Mine,Firestorm Vortex,rain/water/wind,ignition/collateral,other basic Fire routes and ALL retained integrations remain OPEN.20/20 named kits is NOT full content. Next complete Cinder Mine trap batch,then combo/environment and remaining canonical reconciliation before creator/UI gate.

v161 maps Cinder Mine NIN-113:concealed one-shot band trap,manual main-action detonation,Inspect/Disarm utilities,per-observer knowledge and saved spent receipts. Alternate Fire Wall/Flame Arc paths each6TP/three purchases.15 focused pass. Working training/formulas/timing explicitly documented in cinder-mine-v161.md. Firestorm Vortex,environment,AI/sensor adapters,terrain persistence,alternate training routes and ALL prior integrations remain OPEN. Next real paired fusion,then remaining canonical/integration reconciliation before creator/UI gate.

## Canonical creator matrix — additional source IDs

These rows supplement the specialty pools. Different IDs may describe an older version of a specialty-pool move; reconcile aliases and exact effects before counting distinct purchases. Do not sum all tables blindly.

| Source | Technique | Rank | Access | State |
|---|---|---|---|---|
| NIN-001 | Transformation Technique | E | Free | Map implementation / complete prerequisite line |
| NIN-002 | Clone Technique | E | Free | Map implementation / complete prerequisite line |
| NIN-003 | Substitution Technique | E | Free | Map implementation / complete prerequisite line |
| TAI-001 | Straight Strike | E | Free | Map implementation / complete prerequisite line |
| BUK-001 | Kunai Throw | E | Free | Map implementation / complete prerequisite line |
| GEN-016 | Genjutsu Release | E | Free | Map implementation / complete prerequisite line |
| NIN-004 | Body Flicker Technique | D | Yes | Map implementation / complete prerequisite line |
| NIN-010 | Chakra Suppression | D | Yes | Name match — reconcile source behavior |
| NIN-011 | Chakra Pulse | D | Yes | Name match — reconcile source behavior |
| NIN-012 | Chakra Guard | C | Yes | Source mapped — verify requirements |
| NIN-013 | Body Flicker: Feint Step | C | Conditional | Map implementation / complete prerequisite line |
| NIN-014 | Body Flicker: Rescue Dash | C | Conditional | Map implementation / complete prerequisite line |
| NIN-017 | Chakra Burst | C | Yes | Name match — reconcile source behavior |
| NIN-018 | Chakra Thread | D | Yes | Source mapped — verify requirements |
| NIN-019 | Concealment Veil | C | Conditional | Name match — reconcile source behavior |
| NIN-102 | Fire Release: Phoenix Ember Volley | C | Yes | Map implementation / complete prerequisite line |
| NIN-110 | Fire Release: Ember Shot | D | Yes | Map implementation / complete prerequisite line |
| NIN-111 | Fire Release: Flame Arc | C | Yes | Source mapped — verify requirements |
| NIN-112 | Fire Release: Fire Wall | C | Yes | Source mapped — verify requirements |
| NIN-113 | Fire Release: Cinder Mine | B | Conditional | Source mapped — verify requirements |
| NIN-114 | Fire Release: Furnace Wave | B | Yes | Source mapped — verify requirements |
| NIN-202 | Water Release: Flowing Guard | C | Yes | Map implementation / complete prerequisite line |
| NIN-210 | Water Release: Water Bullet | D | Yes | Map implementation / complete prerequisite line |
| NIN-211 | Water Release: Water Whip | C | Yes | Map implementation / complete prerequisite line |
| NIN-212 | Water Release: Water Wall | C | Yes | Source mapped — verify requirements |
| NIN-213 | Water Release: Slick Ground | C | Yes | Source mapped — verify requirements |
| NIN-214 | Water Release: Water Prison | B | Conditional | Map implementation / complete prerequisite line |
| NIN-301 | Earth Release: Stone Rampart | C | Yes | Map implementation / complete prerequisite line |
| NIN-302 | Earth Release: Ground Snare | C | Yes | Map implementation / complete prerequisite line |
| NIN-310 | Earth Release: Stone Shot | D | Yes | Map implementation / complete prerequisite line |
| NIN-311 | Earth Release: Earth Wall | C | Yes | Source mapped — verify requirements |
| NIN-312 | Earth Release: Mud Bind | C | Yes | Map implementation / complete prerequisite line |
| NIN-313 | Earth Release: Stone Armor | C | Yes | Map implementation / complete prerequisite line |
| NIN-314 | Earth Release: Ground Shift | B | Conditional | Source mapped — verify requirements |
| NIN-410 | Wind Release: Wind Blade | D | Yes | Source mapped — verify requirements |
| NIN-411 | Wind Release: Gust Step | C | Yes | Source mapped — verify requirements |
| NIN-412 | Wind Release: Deflection Current | C | Yes | Source mapped — verify requirements |
| NIN-413 | Wind Release: Cutting Gale | B | Yes | Source mapped — verify requirements |
| NIN-414 | Wind Release: Vacuum Pull | B | Yes | Source mapped — verify requirements |
| NIN-510 | Lightning Release: Spark Needle | D | Yes | Map implementation / complete prerequisite line |
| NIN-511 | Lightning Release: Lightning Step | C | Yes | Map implementation / complete prerequisite line |
| NIN-512 | Lightning Release: Static Field | C | Yes | Map implementation / complete prerequisite line |
| NIN-513 | Lightning Release: Nerve Shock | C | Yes | Source mapped — verify requirements |
| NIN-514 | Lightning Release: Chain Arc | B | Yes | Source mapped — verify requirements |
| TAI-002 | Low Sweep | D | Yes | Map implementation / complete prerequisite line |
| TAI-004 | Guard Breaker | C | Yes | Map implementation / complete prerequisite line |
| TAI-005 | Counterstep | C | Yes | Map implementation / complete prerequisite line |
| TAI-007 | Whirlwind Kick | C | Yes | Map implementation / complete prerequisite line |
| TAI-008 | Chakra-Driven Palm | B | Yes | Map implementation / complete prerequisite line |
| TAI-010 | Hook Strike | D | Yes | Map implementation / complete prerequisite line |
| TAI-011 | Rising Knee | D | Yes | Map implementation / complete prerequisite line |
| TAI-012 | Spinning Heel | C | Yes | Map implementation / complete prerequisite line |
| TAI-013 | Shoulder Throw | D | Yes | Map implementation / complete prerequisite line |
| TAI-014 | Leg Reap | D | Yes | Map implementation / complete prerequisite line |
| TAI-015 | Clinch Break | C | Yes | Map implementation / complete prerequisite line |
| TAI-016 | Guard Counter | C | Yes | Map implementation / complete prerequisite line |
| TAI-017 | Rush Combo | C | Yes | Map implementation / complete prerequisite line |
| TAI-018 | Burst Step | D | Yes | Map implementation / complete prerequisite line |
| GEN-001 | False Opening | D | Yes | Source mapped — verify requirements |
| GEN-002 | Echoing Footsteps | D | Yes | Source mapped — verify requirements |
| GEN-003 | Blurred Distance | C | Yes | Source mapped — verify requirements |
| GEN-004 | Binding Image | C | Yes | Source mapped — verify requirements |
| GEN-005 | Dread Reflection | B | Yes | Source mapped — verify requirements |
| GEN-006 | Sensory Static | C | Yes | Source mapped — verify requirements |
| GEN-007 | Shattered Focus | B | Yes | Map implementation / complete prerequisite line |
| GEN-010 | False Footing | D | Yes | Map implementation / complete prerequisite line |
| GEN-011 | Phantom Double | D | Yes | Map implementation / complete prerequisite line |
| GEN-012 | Distant Voice | D | Yes | Map implementation / complete prerequisite line |
| GEN-013 | Looping Corridor | C | Yes | Map implementation / complete prerequisite line |
| GEN-014 | Fear Echo | C | Yes | Map implementation / complete prerequisite line |
| GEN-017 | Ally Release | D | Yes | Map implementation / complete prerequisite line |
| BUK-002 | Shuriken Volley | D | Yes | Name match — reconcile source behavior |
| BUK-003 | Wire Snare | D | Yes | Map implementation / complete prerequisite line |
| BUK-004 | Explosive Tag Kunai | C | Yes | Name match — reconcile source behavior |
| BUK-005 | Senbon Barrage | C | Yes | Name match — reconcile source behavior |
| BUK-101 | Sword Quickdraw | D | Yes | Name match — reconcile source behavior |
| BUK-102 | Crosscut | C | Conditional | Name match — reconcile source behavior |
| BUK-103 | Deflecting Guard | C | Conditional | Name match — reconcile source behavior |
| BUK-010 | Kunai Fan | D | Yes | Source mapped — verify requirements |
| BUK-011 | Ricochet Throw | C | Yes | Map implementation / complete prerequisite line |
| BUK-013 | Explosive Tag Volley | C | Yes | Map implementation / complete prerequisite line |
| BUK-014 | Senbon Nerve Strike | C | Conditional | Map implementation / complete prerequisite line |
| BUK-110 | Quickdraw Counter | B | Conditional | Name match — reconcile source behavior |
| BUK-112 | Guard Break Cleave | B | Conditional | Name match — reconcile source behavior |
| BUK-210 | Staff Sweep | C | Conditional | Name match — reconcile source behavior |
| MED-001 | Field Stabilization | D | Yes | Map implementation / complete prerequisite line |
| MED-002 | Mystical Palm Technique | C | Yes | Map implementation / complete prerequisite line |
| MED-003 | Chakra Scalpel | B | Conditional | Name match — reconcile source behavior |
| MED-010 | Chakra Diagnostic | D | Yes | Map implementation / complete prerequisite line |
| MED-011 | Wound Closure | D | Yes | Map implementation / complete prerequisite line |
| MED-012 | Hemorrhage Control | C | Conditional | Map implementation / complete prerequisite line |
| MED-014 | Pain Suppression | C | Yes | Name match — reconcile source behavior |
| SUM-001 | Summoning: Mito | D | Yes | Map implementation / complete prerequisite line |
| TAI-020 | Retreating Kick | D | Yes | Map implementation / complete prerequisite line |
| TAI-021 | Driving Shoulder | C | Yes | Map implementation / complete prerequisite line |
| NIN-215 | Water Release: Surging Current | C | Yes | Map implementation / complete prerequisite line |
| NIN-315 | Earth Release: Anchored Ground | C | Yes | Map implementation / complete prerequisite line |
| SUM-002 | Summoning: Gamae | C | Yes | Map implementation / complete prerequisite line |
| SUM-003 | Summoning: Numako | B | Yes | Map implementation / complete prerequisite line |
| SUM-004 | Summoning: Buntao | A | Yes | Map implementation / complete prerequisite line |
| SUM-007 | Summoning: Nagi | D | Yes | Map implementation / complete prerequisite line |
| SUM-008 | Summoning: Seki | C | Yes | Map implementation / complete prerequisite line |
| SUM-009 | Summoning: Moro | B | Yes | Map implementation / complete prerequisite line |
| SUM-010 | Summoning: Renga | A | Yes | Map implementation / complete prerequisite line |
| SUM-012 | Summoning: Mitsu | D | Yes | Map implementation / complete prerequisite line |
| SUM-013 | Summoning: Yura | C | Yes | Map implementation / complete prerequisite line |
| SUM-014 | Summoning: Nuri | B | Yes | Map implementation / complete prerequisite line |
| SUM-015 | Summoning: Kanna | A | Yes | Map implementation / complete prerequisite line |
| SUM-017 | Summoning: Kobu | D | Yes | Map implementation / complete prerequisite line |
| SUM-018 | Summoning: Roku | C | Yes | Map implementation / complete prerequisite line |
| SUM-019 | Summoning: Gaku | B | Yes | Map implementation / complete prerequisite line |
| SUM-020 | Summoning: Tetsu | A | Yes | Map implementation / complete prerequisite line |
| SUM-022 | Summoning: Maro | D | Yes | Map implementation / complete prerequisite line |
| SUM-023 | Summoning: Rinbo | C | Yes | Map implementation / complete prerequisite line |
| SUM-024 | Summoning: Kageo | B | Yes | Map implementation / complete prerequisite line |
| SUM-025 | Summoning: Gento | A | Yes | Map implementation / complete prerequisite line |

## Summoning

| Call | Rank | Contract | State |
|---|---|---|---|
| Summon: Mito | D | Frog | Playable call/kit |
| Summon: Gamae | C | Frog | Playable call/kit |
| Summon: Numako | B | Frog | Playable call/kit |
| Summon: Buntao | A | Frog | Playable call/kit |
| Summon: Uru | A | Frog | Later / restricted summon. |
| Summon: Daigoro | S | Frog | Later / restricted summon. |
| Summon: Nagi | D | Snake | Playable call/kit |
| Summon: Seki | C | Snake | Playable call/kit |
| Summon: Moro | B | Snake | Playable call/kit |
| Summon: Renga | A | Snake | Playable call/kit |
| Summon: Sairen | A | Snake | Later / restricted summon. |
| Summon: Mitsu | D | Slug | Playable call/kit |
| Summon: Yura | C | Slug | Playable call/kit |
| Summon: Nuri | B | Slug | Playable call/kit |
| Summon: Kanna | A | Slug | Playable call/kit |
| Summon: Miyo | A | Slug | Later / restricted summon. |
| Summon: Kobu | D | Monkey | Playable call/kit |
| Summon: Roku | C | Monkey | Playable call/kit |
| Summon: Gaku | B | Monkey | Playable call/kit |
| Summon: Tetsu | A | Monkey | Playable call/kit |
| Summon: Hakuzen | A | Monkey | Later / restricted summon. |
| Summon: Maro | D | Dog | Playable call/kit |
| Summon: Rinbo | C | Dog | Playable call/kit |
| Summon: Kageo | B | Dog | Playable call/kit |
| Summon: Gento | A | Dog | Playable call/kit |
| Summon: Sengo | A | Dog | Later / restricted summon. |

## Completion gate before UI redesign

- Every creator-eligible source row has an explicit implementation or a user-approved scope decision. Name matches do not prove complete gameplay.
- Complete prerequisite chains fit legal builds within14 TP/seven paid choices; rank, affinity, specialty, equipment and material gates work.
- Each choice displays numeric signs/casting time, chakra, damage/healing, effects, duration and cooldown.
- Supplies, persistent summons/puppets, save/reload, interrupted casts and source-dependent effects work in combat.
- Verify the full five-step flow on desktop and mobile without overwriting an existing campaign.
- Present multiple UI concept art examples for user approval before implementing the redesign. Then improve hierarchy, navigation, comparison, scrolling, touch targets and final review.

Known separate blockers: four baseline failures in older v89/v10 test suites (reproduced on v102); adult Genin intro age bug; older combat formulas outside the reconciled Medical paths; unrelated GitHub Actions startup failures. None are claimed fixed here.

## Current v162 staged milestone

v162 adds a STAGED Firestorm Vortex CJ-001 reservation API: hard learned-pair Chemistry35/Drill20 gates, committed target geometry, one primer payment/partner hold, synchronization math, interruption/expiry and replay-safe settlement creation.20 focused tests. NOT live combat, NOT playable, NOT a completed combo: damage/defenses/area efficiency, Pull/BurnII/hazard,60% fallback application, durable effect receipts, timeline/casting/spending hooks, learning/drill, queue UI and AI remain OPEN. See firestorm-reservation-v162.md. All v161 and earlier unresolved scope remains; no creator completion count increased.

## Current v163 staged milestone

v163 adds STAGED atomic Firestorm settlement consumption with once-only saved receipts, rollback, deterministic caller-supplied random tapes, strict outcome/geometry/component validation and preserved cancellation targets.17 added checks,37 combined focused checks. Production effect adapters are NOT supplied: fusion damage/defenses/Pull/BurnII/hazard, reduced components, timeline/spending/casting, tape persistence, learning/drill, queue UI and AI remain OPEN. Firestorm NOT playable. See firestorm-settlement-v163.md. All earlier unresolved scope retained.

## Current v164 staged milestone

v164 adds a STAGED real Firestorm damage phase: one fusion budget, independent target hit/variance, shared walls/Guard/Substitution/barriers/Dampening/Pain Suppression/Wet/KO and damage-phase replay receipts.20 new focused tests. It cannot finalize the full settlement without pending riders. Firestorm remains NOT playable: Pull/BurnII/fire zone,60% fallback, live timeline/casting/spending, persisted randomness, learning/drill, queue UI and AI remain OPEN. Working80% area/hit policy and global formula/modifier limits are explicit in firestorm-damage-v164.md. All prior scope retained.

## Current v165 integrated milestone

Firestorm CJ-001 now has live player-controlled priming/completion, Pull, explicit Burn II, first-exposure Burn I zone, legal reduced failure components, stored random tape and atomic effect receipts. Pair-specific paid full-day learning/drills and functional queue/timeline controls are wired. No recipe/component grants to existing characters. 21 new integration tests; 78 combined Firestorm checks. Selected suite 1295 tests / 1292 pass / 3 unchanged baseline failures. See firestorm-integration-v165.md for WORKING values and verification limits. Earlier staged-only statements are historical and superseded only for these implemented paths.

Still OPEN: automatic combo AI/risk selection, alternative battlefield/advanced-mentor learning routes, broader environmental/canonical modifier reconciliation and every retained source integration. This is NOT all creator content completion. No fresh live campaign or local full UI build; verify exact-commit deployment separately. Keep PR38 DRAFT/UNMERGED; complete content before five-step creator validation and approved UI concepts.

## Current v166 coordinated milestone

v166 adds learned-pair enemy combo AI (visible clusters, ally-zone/interruption/value checks), actual Fire Wall/Vacuum Pull overlap evidence, rare battlefield discovery, earned elemental mentor referrals and paid two-day lessons, once-per-report combo mastery, Oil Slick fusion ignition/consumption, authored rain/wind/standing-water adapters and canonical .15 base hit contributions. 22 new tests;100 combined Firestorm checks; selected regression1317/1314pass/3 unchanged failures. No automatic recipe/component grants or default enemy kit changes. See firestorm-cooperation-v166.md and fresh source snapshot for WORKING thresholds, referral economy and weather values.

This supersedes v165 OPEN statements only for the implemented CJ-001 paths. Still OPEN: named NPC relationship/reputation teaching quests; authored enemy roster rollout; generated/dynamic weather and general terrain persistence; global accuracy/evasion/defense/Guard/rounding/equipment/critical/Resolve reconciliation; CJ-002 Thunder Current, CJ-003 Shrapnel Cyclone, CJ-004 Mudslide Shift, CJ-005 Scalding Veil; and every prior retained integration. Core30/30 and summons20/20 are not all content. No fresh campaign/local full JSX build; check exact-commit deployment separately. Finish full content, then five-step creator desktop/mobile validation and approved UI concepts. PR38 DRAFT/UNMERGED.

## Current v167 dependency batch

# Elemental foundations — v167

## Scope and source
Parent: b261a9829fd1e3b5be54a006600adb8e6e62dcbd. PR #38 must remain DRAFT/UNMERGED.
Fresh bounded workbook reads are preserved in elemental-source-v167.json (Combination Jutsu, Moves, Damage Resolution Profiles and Accuracy & Mitigation Calibration).
This is the dependency batch for the requested coordinated elemental milestone, NOT completion of shared-rule migration or CJ-002–005.

## Implemented
- Slick Ground NIN-213: selectable Water component, one paid band field, both-side grounded Wet/Slow exposure, Burn extinguishing, saved per-opportunity exposure, owner-independent timed expiry and movement entry.
- Ground Shift NIN-314: selectable Earth component, committed side/band/direction for casting, one-step willing ally movement without damage, enemy Power8 impact plus resistance, anchors/blocked movement and existing entry hazards.
- Kunai Fan BUK-010: selectable Kunai component, up to three same-band committed targets, divided Power16 projectile budget and one ammunition payment.
- Shared elemental packet helper: barriers before personal mitigation, Guard ×.70, spillover mitigation floor20%, Substitution and condition/KO handling. Currently used by Ground Shift ONLY.
- Environment normalization now preserves authored waterSource, groundAvailable and other terrain facts.
- Functional terrain selectors, not a visual redesign. No automatic grants to existing characters.

## Locked source versus WORKING values
Source rows specify component identities/ranks, costs, baseline powers, both-side slick risk, grounded geometry and barrier-first/Guard .70 rules.
WORKING: Slick Ground two nominal caster turns, Wet2 turns, 35% Slow10%/one turn; Ground Shift base60 resistance and four numeric signs; Kunai Fan fixed three Kunai per activation and equal division among committed targets; current eligibility thresholds and prerequisite bridge.
Only Water Bullet currently opens Slick Ground; other basic Water routes remain OPEN. Only Earth Wall opens Ground Shift; Mud Bind alternative remains OPEN. Kunai equipment/proficiency gates stand in for the basic throw foundation, not an extra paid Kunai Throw prerequisite.
Cover reconstruction, source windup/stability calibration, global defense/accuracy/critical/Resolve/equipment migration and internal barrier rounding remain OPEN. Existing legacy Guard paths were not globally changed.

## Verification
20 new focused tests pass. Selected regression: 1337 tests, 1334 pass, 3 unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff).
Coverage includes payment, terrain lifecycle/owner KO/reload, both-side exposure, movement entry, airborne immunity, Burn cleanup, ally/enemy displacement, immunity, Substitution, Guard/barrier ordering, mitigation floor and ammunition once across targets.
No local full JSX build or fresh live campaign. Check exact-commit Vercel separately. v166 exact-commit Vercel is successful.
Prior Create new assignment save-overwrite rejection remains binding. Retain older v89/v10 failures, Actions startup failures and adult intro-age bug.

## Next: complete the coordinated milestone
1. Audit/migrate participating elemental packets and terrain contracts without silently changing unrelated legacy combat.
2. Thunder Current CJ-002: real Slick Ground/Chain Arc intersection, retained chain budget, ally conductive risk, Slow/Delay, ordinary Chain Arc failure.
3. Shrapnel Cyclone CJ-003: real Kunai Fan/Cutting Gale reservation, shared fusion budget/ammo, Defense Down, reduced failure.
4. Mudslide Shift CJ-004: transform connected wet terrain, displacement/control/Bind and untouched-terrain fallback.
5. Scalding Veil CJ-005: real Flame Arc/Water Wall overlap, steam exposure/concealment/counterplay and margin-specific failures.
Each needs paid timing, stored outcomes, reload/interruption/once-only receipts, earned pair learning/drills, queue controls and AI risk tests. None of these four is playable yet; do not grant placeholder recipes.

All prior checklist scope remains. Core30/30 and summons20/20 are not all creator content. Finish content, verify five-step desktop/mobile creator safely, then present multiple UI concepts for approval BEFORE redesign. Preserve14TP/max7, D1/C2/B3/A5, no starting S, numeric signs, scrolling, no Leadership, adultGenin18+, approved art/LFS and six UNCONFIRMED weapon families.

## Current v168 live shared-defense migration

# Shared elemental defenses — v168

Parent adaa2b94f45fe528a6a2b30d2571ce3f5976c895. PR #38 DRAFT/UNMERGED; never merge/force-push. This release is a tested live defense migration, NOT completion of the requested four-combo milestone.

## Implemented
Firestorm Vortex fusion and its reduced Vacuum fallback now use the same direct packet implementation as Ground Shift. Barriers intercept the unmitigated packet before personal defense. Guard is ×0.70, not the legacy ×0.50. Armor input and eligible Defense Up multiply; ordinary Defense Up I is physical-only ×0.90. Explicit projectile/contact wards retain existing eligibility. Wet and Dampening remain personal layers; Pain Suppression/Trauma Guard now participate before the final HP rounding and the20% spillover floor.
Shared band-wall integrity remains fractional until final HP rounding in the migrated path. Precision is opt-in: unrelated old wall/medical callers retain their existing rounding behavior.
Full absorption causes zero HP loss and preserves Guard, Substitution, Wet and medical mitigation charges. Partial interception happens before Substitution; a successful substitution preserves the subsequent personal defense charges. Saved terrain geometry rejects invalid band/side/direction before Ground Shift mutation.
Existing transaction receipts, replayable outcomes, paid actions, reduced failure effects, learning/drills and queue controls for CJ-001 remain in use. No new move/recipe grants.

## Source and numerical evidence
Uses the recorded workbook source in docs/elemental-source-v167.json, especially calibration rows21/23/24/25/29/33/34. This turn did not re-read or edit the workbook.
40 incoming −25 barrier leaves15; armor20% and Guard ×.70 produce8.4, displayed/applied as8 HP. Without barrier, armor20% + physical Defense Up I ×.90 + Guard ×.70 produces20.16, applied as20 HP.
Two40.32 packets against50 shared integrity now leave30.64 spillover on the second packet, applied as31 HP, rather than prematurely rounding each packet to40 and producing30.
v164 tests were intentionally updated for these source-driven Guard and precision changes (28 instead of20 Guard damage; fractional remaining integrity). They were not removed.
WORKING retained choices: Firestorm80% area efficiency, existing output/hit/variance policy, source-to-runtime condition bridges, hazard durations, integer final HP display. Explicit contact/projectile ward and special Guard-source calibration remains a broader audit item. This is not a complete canonical accuracy/equipment/critical/Resolve conversion.

## Verification
18 new checks pass; all138 combined shared-defense/terrain/Firestorm checks pass. Selected regression1355 tests/1352 pass/3 unchanged failures: enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff.
v167 exact-commit Vercel succeeded. v168 deployment must be checked against its actual commit. No local full JSX build or fresh live campaign. Earlier Create new assignment save-overwrite rejection remains binding. Preserve four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug.

## Still unfinished / next implementation
The requested coordinated milestone is NOT complete. CJ-002 Thunder Current, CJ-003 Shrapnel Cyclone, CJ-004 Mudslide Shift and CJ-005 Scalding Veil are all still unfinished; no placeholder recipes were exposed.
Next migrate ordinary participating Chain Arc, Cutting Gale, Flame Arc and Kunai Fan hit/preview paths to the shared canonical packet contract while retaining their accuracy, selection, ammunition, critical and rider behavior. Ground Shift, Firestorm and reduced Vacuum are migrated; unrelated ordinary packets and ongoing zones are not.
Then implement complete follow-up/queued fusion contracts for the four recipes, not just recipe names: real paid component/terrain provenance, source geometry, synchronization/failures, fixed random outcomes, interruption/resource holds, once-only receipts, earned pair learning/drills, queue controls, ally-risk handling and full integration tests.
Follow-ups must use an existing paid Slick Ground field without charging its owner twice. Queued fusions must suppress full component double damage. Thunder uses retained chain power/Slow/Delay; Shrapnel one shared projectile budget/actual ammo/Defense Down; Mudslide transforms wet ground and preserves untouched failure terrain; Scalding provides timed steam, precision loss, meaningful-exposure Burn and concealment/counterplay.
Retain alternative basic Water/Mud Bind prerequisites, cover reconstruction, all prior environmental/canonical/specialty/summon/gear/Genin scope. No global completion count increase. Core30/30 and summons20/20 are not all creator content.

Finish full content, then safe desktop/mobile five-step creator verification, then multiple UI concept images for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

## Current v169 component packet migration

# Component damage and preview migration — v169

Parent9ae8d4264d04d3dc6fe3d954c0b58c4562b48d55. Branch feature/mission-routes-v33. PR #38 DRAFT/UNMERGED; no merge/force-push.
This completes the bounded shared-defense migration for the four ordinary attacking combo components, NOT the four combo recipes or a global canonical combat rewrite.

## Implemented together
Chain Arc, Cutting Gale, Flame Arc and Kunai Fan now use resolveElementalPacket for live direct-hit defense and read-only damage previews. The ordinary resolver still owns hit/critical checks, clones/deflection, target order, cooldown/payment/ammunition, HP mutation, reveal/interruption and on-hit riders.
The shared helper has applyHP:false for that caller: it consumes defenses on the detached combat draft, but leaves HP and direct-hit condition cleanup to the ordinary resolver. This avoids double HP loss, double Wet consumption and duplicate hit riders. Existing Firestorm/Ground Shift callers retain the default complete packet behavior.
Migrated paths use barrier-first interception, Guard ×.70, physical-only Defense Up I, fractional barrier wear, medical mitigation and final HP rounding. Critical/outgoing bonuses are part of the incoming budget, not multiplied again after defense. Existing Puppet shelter routing remains downstream and receives one post-defense amount.
Flame Arc now uses authored rain/wind/standing-water intensity in both preview and live resolution. Existing Wet snapshots still prevent Burn after Fire consumes Wet. Kunai Fan retains one divided Power16 budget and one three-Kunai payment, not a fresh full budget per target.
Non-migrated attacks continue through their existing resolver branch. No new techniques or recipes are granted to saved characters.

## Verification
31 new checks pass: all four component preview/live comparisons;30% Guard; full personal/shared barrier behavior; Substitution; one resource payment; JSON serialization and preview immutability; medical charges; critical ×1.5 once; physical-only Defense Up; weather and Wet/Burn; bounded three-target Kunai budget.
Existing49 Lightning/Wind/Fire/terrain checks pass, including target eligibility, chain interruption, paid delayed casts and save/reload. Full selected suite:1386 tests/1383 pass/3 unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff).
v168 exact-commit Vercel succeeded. Check v169 separately. No new local full JSX build or live campaign. Prior Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, Actions startup failures and adult intro-age bug remain.

## Locked rules versus retained working implementation
The v167 recorded source calibration supplies barrier-first, Guard .70, physical Defense Up I and spillover-floor rules; workbook was not re-read or changed this turn.
Existing ordinary component base output, accuracy, critical eligibility, elemental matchup, target limits and special defense/ward bridges remain their authored runtime values. This release does not claim a global canonical output/accuracy/gear/Resolve audit is finished.
Previews are noncritical landing ranges; they do not promise a hit. Existing deflection uncertainty remains visible. Read-only previews clone defense state and do not spend actual pools or medical charges.

## What is after
The specific Chain Arc/Cutting Gale/Flame Arc/Kunai Fan damage-and-preview migration requested after v168 is implemented. Do not repeat it as an unstarted prerequisite.
ALL FOUR RECIPES ARE STILL UNFINISHED: CJ-002 Thunder Current, CJ-003 Shrapnel Cyclone, CJ-004 Mudslide Shift, CJ-005 Scalding Veil. No placeholder recipe or completion count was added.
Implement them as the coordinated milestone requested by the user, with full source effects and legal failures, paid component timing/holds, terrain provenance and transformation, fixed saved random outcomes, interruption/deadlines, atomic once-only receipts, earned learning/drills, queue controls and AI/ally risk tests.
- Thunder: existing paid Slick Ground + Chain Arc; intersection and friendly conductive risk; Power26 retention100/85/70/55, Slow/Delay; ordinary Chain Arc failure; do not charge Water setup twice.
- Shrapnel: Kunai Fan + Cutting Gale; actual ammo, shared Power34 fusion budget, Defense Down; legal65% component failure and no full component double damage.
- Mudslide: existing wet ground + Ground Shift; transform rather than duplicate, incidental Power10,1–2 steps, SlowII/strong-margin Bind; ordinary Ground Shift failure with untouched terrain retained.
- Scalding: Flame Arc + Water Wall; sufficient water/overlap,2-turn steam, Power8 exposure, precision loss, first meaningful Burn, both-side concealment and sensor/proximity/AoE counterplay; margin-specific partial steam/reduced dominant failure.
These numerical recipe rows are still WORKING source content; preserve their scope, document any implementation choices, and test the whole lifecycle before marking playable.

All older retained integrations remain, including alternate Water/Mud Bind routes, cover reconstruction, broader weather/terrain/collateral, canonical profiles, mentor/battlefield learning, specialty/summon/gear/economy/Genin work. Core30/30 and summons20/20 do not mean all content.
Finish content, safely verify five-step creator on desktop/mobile, then provide multiple UI concept images for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

## Current v170 staged terrain follow-ups

# Terrain follow-up combat contract — v170

Parent380f4ab51bcd91c44c82a6e3bbbcad454b0865db. Branch feature/mission-routes-v33; PR #38 DRAFT/UNMERGED. No merge/force-push.

## Scope: staged, NOT playable
src/terrainFollowups.js implements real Thunder Current CJ-002 and Mudslide Shift CJ-004 success effects plus a paid, saved, once-only transaction contract. It is deliberately NOT imported by live combat. Both recipe records have runtimeReady:false. No creator completion count increase, no automatic grants, no placeholder live commands.
Shrapnel Cyclone CJ-003 and Scalding Veil CJ-005 are still unfinished. All four remain unfinished as end-to-end features.

## Implemented
- Exact-pair learned recipe/Chemistry/Drill eligibility, distinct ready Water teammate, learned component, cooldown/Chakra/sealing gates and real active Slick Ground field ownership.
- Thunder ordered up-to-four visible enemy targets, adjacent chain links and wet-zone intersection. Mudslide connected ground, grounded targets, wet-band overlap and legal direction.
- Only the follow-up user's component cost/cooldown is paid. Existing Water terrain is not charged again. Current-action receipt prevents duplicate payment.
- Committed geometry, output/coordination,256 random samples and fingerprint survive JSON. Pending casts cannot settle. Changed commitments are rejected.
- Thunder uses Power26 with100/85/70/55% retention, hit checks, clone/Substitution chain breaks, shared packet defenses and positive-HP SlowI/Delay15 with existing Delay cap. Slick Ground remains.
- Grounded allies in the conductive band receive an explicit risk packet on success OR failure, not only successful combos.
- Mudslide uses Power10 incidental impact, resisted1–2-step displacement through existing movement hazards, SlowII and strong-margin Bind. Anchors, immunity, blocked boundaries and Substitution are respected. Only the committed one-band Slick Ground field is transformed; unrelated fields remain.
- Expiry, lost overlap, changed field provenance or unavailable ground at settlement requires ordinary fallback rather than enhanced effects.
- Atomic effect receipt and status are committed together. Replay skips effects. Missing/throwing/invalid fallback rolls back settlement while retaining the already-paid pending transaction. Fallback cannot repay resources, change roster order/cooldowns or rewrite protected transaction/knowledge records.

## Important adapter boundary
settleTerrainFollowup requires an explicit synchronous ordinaryFallback on failed synchronization/eligibility. There is NO production fallback adapter yet. The test no-op adapters test transaction routing/rollback only; they are NOT ordinary Chain Arc/Ground Shift gameplay.
The host must wire normal cast duration, interruption/deadline/cancellation, turn advancement, exactly-once payment and full component suppression. Do not call the staged function as an instant live command or mark runtimeReady true merely because successful effects pass tests.
Thunder ordinary Chain Arc failure must retain its ordinary three-target/retention/status rules and legal remaining targets, not the enhanced fourth bounce. Mudslide ordinary Ground Shift failure must consume only touched wet terrain. Both need live geometry and preview review.
Current success effect resolver still needs full ordinary reaction/output/critical/visibility parity review before live use. Mudslide friendly displacement/cover changes and Thunder conductive-path UI are unfinished.

## Working values versus source
Uses recorded Combination Jutsu rows in docs/elemental-source-v167.json; workbook was not re-read or edited this turn. Chemistry25/Drill15/Difficulty34 for Thunder;30/20/37 for Mudslide. Their source status is Working.
WORKING bridges: synchronization75+TTS−difficulty clamped10–95; hit80+.15 execution−.15 Agility clamped5–95;26/10 base output and source coordination; Thunder variance.88–1.12 and Slow10% for1 turn;20% incidental conductive packet per grounded allied occupant, including participants; Mudslide60-base control contest, margin30 for two steps/Bind, Slow20% for1 turn; whole one-band field transformation. These are not new locked global rules.
Existing barriers/Guard/Substitution and hazard helpers are reused; no global canonical audit completion is claimed.

## Verification
24 new checks pass. Full selected suite1410 tests/1407 pass/3 unchanged failures: enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff.
v169 exact-commit Vercel succeeded; check v170 separately. No local full JSX build or fresh live campaign. Prior Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

## Next
1. Finish production ordinary failure adapters and full reaction/output parity for these two follow-ups; connect paid casting/timing/cancellation and saved settlement, then earned battlefield/drill learning and explicit queue/terrain/risk controls. Test actual player/AI calls, not only isolated helpers.
2. Implement Shrapnel Cyclone and Scalding Veil queued fusions with real ammunition/water/overlap, source success and margin-specific failures, saved receipts, learning/drills and queue controls.
Do not repeat v169 component packet/preview migration as unstarted. Do not drop any recipe or earlier integration to reach UI.
Retain alternate basic Water/Mud Bind routes, cover reconstruction, all environmental/canonical/mentor/specialty/summon/gear/economy/Genin scope. Core30/30 and summons20/20 are NOT all content. Finish content, safely verify five-step creator desktop/mobile, then multiple UI concepts for approval BEFORE redesign.
Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+,approved art/LFS and six disputed weapons UNCONFIRMED.

## Current v171 update (supersedes older adapter status)

# Mudslide ordinary failure adapter — v171

Parent dd307ce3ca2cb1460eea9a9c44ef6d91f00f2694. Branch feature/mission-routes-v33; PR #38 remains DRAFT and UNMERGED. No merge or force-push.

## Implemented

Failed staged Mudslide Shift now defaults to a real ordinary Ground Shift adapter. It reuses shiftGround rather than approximating its damage or moving targets directly: ordinary Power8 output, one-step movement, separate resistance, Substitution, anchors, blocked boundaries and movement hazards. It uses the paid transaction's saved random tape. There is no second chakra/cooldown payment and no turn advancement inside settlement.

Only the matching active wet field in the committed band is consumed. Other fields, changed ownership/geometry and expired fields are preserved. One whole band is the existing working field granularity, not a newly locked global terrain rule. Invalid ground, airborne/incapacitated caster or a missing/locked learned component fizzles the already-paid component without transforming terrain. Loss of the Water teammate alone does not prevent ordinary Ground Shift.

This is still STAGED, NOT PLAYABLE. runtimeReady remains false; no live command or automatic recipe grant was added. Thunder Current still requires its production ordinary Chain Arc adapter. Explicit injected test adapters remain transaction-boundary tests, not evidence of live gameplay.

## Verification

Ten new tests cover actual ordinary effect parity, one payment, no enhanced Slow/Bind, touched-field preservation, unavailable caster/ground, Substitution, blocked movement, hazards and deterministic JSON replay. The existing24 staged follow-up tests also pass.

Full selected suite:1420 tests,1417 pass,3 unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff). v170 exact-commit Vercel succeeded; check v171 separately. No local full JSX build or fresh live campaign was performed. The earlier Create new assignment save-overwrite rejection remains binding. Four older v89/v10 failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

Recorded source: docs/elemental-source-v167.json. Workbook was not re-read or modified in this batch. Existing ordinary working output/resistance values are reused; no global canonical audit completion is claimed.

## What comes next

1. Production ordinary Chain Arc fallback with saved RNG and full reaction/resource semantics; finish success reaction/output parity for both terrain follow-ups.
2. Connect paid casting, interruption/cancellation, saved settlement and turn timing; earned battlefield/drill learning; explicit terrain/ally-risk/queue controls and actual player/AI tests.
3. Complete Shrapnel Cyclone and Scalding Veil, including real ammunition/water overlap, full source effects and failures, saved state, learning/drills and queue controls.

All four recipes remain unfinished end-to-end. No scope or completion count was dropped. Preserve every prior checklist integration: alternative prerequisite/mentor/battlefield routes, cover/environment/weather/collateral, canonical profiles, Medical/Puppetry/Sensory/Sealing, summons, gear/economy and Genin work. Core30/30 and summons20/20 are not all creator content.

After full content completion: safely verify the five-step creator on desktop/mobile, then present multiple UI concept images for approval BEFORE redesign. Preserve approved art/LFS,14TP/max7 paid,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+; the six disputed weapon families remain UNCONFIRMED.

## Current v172 update (supersedes older Thunder adapter status)

# Thunder Current ordinary failure adapter — v172

Parent: 76cd04d17a91a1e36054f5c9a0ee11b0accad9a2. Branch feature/mission-routes-v33; PR #38 remains DRAFT and UNMERGED.

## Implemented

Failed staged Thunder Current now executes the production ordinary Chain Arc resolver. It keeps the first three committed targets (ordinary max3, not enhanced max4), ordinary Wet/dry retention, hit/critical math, barriers, Guard, Clone/Substitution and chain termination. Invalid links stop the chain rather than retargeting. There is no enhanced Slow or Delay. Slick Ground remains; the existing working conductive ally-risk packet remains on failure as on success. A fizzled/nonexecuted component produces no conductive packet.

A narrowly scoped prepaid entry point skips the already-paid component cost and cooldown eligibility, retains normal availability/seal checks, and leaves turn advancement to the future timeline adapter. No refund/recharge workaround or global cooldown reset. Defensive reactions retain their own resource changes. Its synchronous call temporarily routes Math.random through the committed tape (including nested production reactions) and restores the ambient generator in finally. The transaction resolves on a detached draft with atomic receipts; failures roll back. This is synchronous-only and must not be made asynchronous without replacing the RNG plumbing.

Both terrain recipes remain runtimeReady:false, STAGED and NOT LIVE-PLAYABLE. No UI command, learning route, automatic saved-character grant or completion-count increase is claimed. Enhanced success reaction/output parity remains an explicit open audit.

## Verification

13 new checks: production ordinary parity with Wet/Guard/barriers; ordinary three-target/no-rider behavior; one component payment; zero remaining Chakra; miss/Clone/Substitution stops; invalid first/later links; absent Water readiness; incapacitated/unlearned caster fizzle; conductive allied exposure; deterministic JSON reload/receipt; RNG restoration on error. Existing staged/Mudslide tests retained; the old missing-adapter expectation now asserts the built-in fallback.

Selected regression: 1433 total, 1430 pass, three unchanged failures (enemy-support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff). v171 exact-commit Vercel succeeded; check v172 separately. No full local JSX build or fresh live campaign test. Earlier Create new assignment save-overwrite rejection remains binding; older v89/v10 failures, Actions startup and adult intro-age bug remain tracked.

Recorded source: docs/elemental-source-v167.json (CJ-002 explicitly requires ordinary failure rules and retained conductive risk). Workbook not re-read or modified; no global canonical-rules completion claimed.

## Next

1. Audit enhanced success output/reactions for Thunder and Mudslide; connect paid casting, interruption/cancellation, timeline settlement and actual player/AI paths.
2. Earned battlefield learning/drills and explicit terrain, risk and queue controls for both recipes.
3. Shrapnel Cyclone and Scalding Veil end-to-end: source effects/failures, ammunition/water overlap, saved state, learning/drills and queue controls.

All four recipes remain unfinished. Retain every earlier checklist integration, source row and constraint. Full content completion precedes safe five-step desktop/mobile creator verification, then multiple UI concepts for approval BEFORE redesign. Preserve approved art/LFS,14TP/max7 paid,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adultGenin18+; six disputed weapon families remain UNCONFIRMED.
