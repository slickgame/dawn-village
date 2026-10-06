# Medical Toxins content — v99

Eight authored expansion rows PLN-MED-070–077 now have creator selections and combat behavior for available compatible weapons. This closes the missing Medical Toxins technique entries; it does not close the full creator content checklist or future puppet delivery integration.

| Technique | Rank / TP | Chakra | Signs | Cooldown | Effect |
|---|---|---:|---:|---:|---|
| Venom Coating | D / 1 | 0 | 0 | 1 | Basic dose;60 base contest;Poison I,3 HP ×3 turns |
| Toxin Assessment | D / 1 | 0 | 0 | 1 | Visible living unit; squad snapshot of poison tier,ticks,linked riders |
| Numbing Coating | C / 2 | 4 | 1 | 2 | Basic dose;60 base;Poison I plus linked Slow10% ×2 turns |
| Irritant Coating | C / 2 | 4 | 1 | 2 | Basic dose;65 base;Poison I plus linked accuracy−10 points ×2 turns |
| Debilitating Coating | B / 3 | 7 | 2 | 3 | Refined dose;65 base;Poison II,5 HP ×3 turns,damage−10% ×2 turns |
| Toxin Suppression | B / 3 | 10 | 4 | 3 | Same-band ally/self;pause current poison ticks,riders and durations2 recipient turns |
| Concentrated Venom | A / 5 | 12 | 4 | 4 | Refined dose;75 base;Poison III,7 HP ×3 turns |
| Broad Antitoxin Treatment | A / 5 | 18 | 6 | 4 | Choose1–3 conscious allies in caster band;one Antidote each;cure ordinary poison/linked riders and protect2 recipient turns |

Prerequisites and minimum Medical proficiency follow the authored source rows. The longest new chain costs11 TP/four purchases and fits the existing14 TP/seven-purchase creator. The inherited Medical creation proficiency is70. Learning never manufactures supplies or updates an existing saved character’s learned techniques.

Coating preparation consumes a main action and a packed dose. Choose one ready compatible carrier: Kunai,Shuriken,Senbon,Sword,Chain & Sickle,Chakra Blades. This compatibility list is an explicit working implementation decision limited to existing cutting/piercing equipment. Staff and War Fan are not coating carriers; the six disputed weapon families remain unconfirmed. Puppetry contact-module support is a remaining Puppetry integration requirement, not replaced by a fake weapon or standalone puppet turn.

A coating lasts two subsequent carrier turns or the next compatible attack attempt. The attempt consumes it even when all strikes miss, hit Clone or are cancelled by Substitution. Delayed weapon casts reserve the coating at commitment; interruption cannot return it. Only the first positive HP hit gets one Medical/Vitality contest; barriers and zero-damage hits do not apply poison. Fixed tiers/riders do not scale. Multiple strikes/targets cannot multiply the coating. Poison uses the existing target-turn-end tick boundary; this timing is an explicit compatibility choice because the expansion rows specify target turns without a start/end boundary.

Poison-linked penalties are stored on the poison instance. Ordinary unrelated Slow/Accuracy Down/Damage Down are preserved; strongest applicable penalty in each family wins. The10% Slow now uses its actual authored value instead of the older blanket20% slow multiplier. Suppression pauses only the snapshotted poison instance for two target turns, not unrelated debuffs, healing reduction or critical injury. It cannot refresh while active. A newly applied poison is not suppressed. Working reapplication rule: stronger active unsuppressed poison is not downgraded; equal/stronger poison replaces the instance and its linked rider. Suppressed poison may be replaced by a new poison without creating immunity.

Broad Treatment validates the entire selected supply bill before commitment, reserves all antidotes once, survives saved casting snapshots and never silently substitutes targets. Only selected allies still conscious in the committed friendly band at resolution receive treatment. Spent supplies are not refunded for invalid targets/interruption. Bespoke poison explicitly tagged antidoteResistant survives treatment and bypasses protection; no other status is cleansed. Assessment reveals only a current poison snapshot, never inventory or concealed actors, and must be used again after changes.

Supply acquisition uses the existing Field Materials workshop: Basic Toxin Dose15 ryō after learning Venom Coating; Refined Toxin Dose30 after Debilitating Coating; Antidote20 after Broad Treatment. These prices are new working balance values, not claimed source locks. Each prepared item enters village stock and occupies one normal pack slot when carried. Existing ordinary Poison Dose and Poisoned Senbon are preserved as separate content. No default free doses or implicit refills were added.

Validation:11 new behavior tests plus166 existing regressions,177 passing total. Tests cover all legal prerequisite builds, material stock/ryō, packing/return, last-projectile coating, misses/Clone/Substitution/barriers, tier ticks/riders, suppression/reapplication/reload, assessment visibility/snapshots, ordinary/resistant antitoxins, multi-recipient casting and delayed coating commitment. Two edited JSX components compile. No fresh live campaign/browser verification is claimed; the previously blocked new-assignment action was not retried. Existing GitHub Actions startup problems are not represented as passing CI.

Next: finish remaining core prerequisite/effect chains and full Puppetry, retain all remaining specialty/Tools/Summoning checklist entries, verify the five-step creator, then present multiple UI concept art examples for user approval before redesign implementation.
