# Puppetry B/A commands and source-dependent effects — v109

All13 authored Puppetry Simple Pool rows are now implemented:2 foundations and11 paid choices. This batch adds the remaining5 B/A moves. This is not full Jōnin creator completion. PR38 remains DRAFT and UNMERGED; no UI redesign.

Source: live workbook Puppetry Simple Pool A1:T14, Creator Expansion Rules A1:B27 and Status Effects Bind row, read October7,2026. Snapshot: `puppetry-source-v109.json`. The v94 pool numbers remain working specifications requiring playtesting, not locked balance. No source workbook values changed.

| Move | Rank / TP | Chakra | Signs | CD | Effect / predecessor |
|---|---|---:|---:|---:|---|
| Binding Frame | B /3 |10|4|3|Power10, accuracy84 contact; positive HP damage enables60% base physical Bind contest,1 target turn. Requires Hooking Arm; Puppetry50. |
| Shelter Frame | B /3 |10|3|3|One conscious ally in puppet band; next direct single-target attack redirects50% post-defense damage to Integrity, rounded up. Requires Puppet Brace; Puppetry50. |
| Spiral Combination | B /3 |10|3|3|Four contact strikes, totalPower32, accuracy87 each. Requires Pincer Assault; Puppetry50. |
| Grand Needle Array | A /5 |18|6|4|Six packed senbon;1–3 selected enemies in one band, Power22 and accuracy85 each. Requires Needle Chamber; Primary Puppetry65. |
| Fortress Frame | A /5 |20|6|4|1–3 conscious allies in puppet band gain28 non-additive Barrier for2 recipient turns. Requires Shelter Frame; Primary Puppetry65. |

Puppetry70 at creation remains the explicit v108 working starting value. Specialty gates, numeric signs,14TP/seven paid purchases and no starting S rank are preserved. New moves are not granted to existing saves. Each prerequisite chain fits: Binding4TP/2 purchases; Spiral5/2; Array7/2; Fortress9/3. The source example Threaded Step, Puppet Brace, Needle Chamber, Field Rigging, Shelter Frame, Fortress Frame is14TP/6 purchases plus two free foundations.

## Binding Frame

Uses the normal physical damage, hit, Clone, Substitution, Barrier and positive-HP-rider pipeline. Large/Giant targets and named physical-control/Bind immunity cannot be Bound. A stronger existing Bind is retained; successful replacement does not shorten existing duration. Bind blocks voluntary shifts and contact auto-advance, not ordinary actions or casting. It is physical, so Genjutsu Release is not a cure. Existing physical cleanse/removal functions still apply.

The source names escape and source break but gives no exact escape schedule/formula. **Working v109 bridge:** pressure=.50E(Control)+.20E(Agility)+.30E(Puppetry); resistance=.60E(target Strength)+.40E(target Agility)+named Bind resistance; application=clamp10–95(60+.25×(pressure−resistance)). Bind strength=.70E(Control)+.30E(Puppetry). Unlike the older summon-specific formula, owner Control replaces Strength and Large/Giant are categorically immune. No size bonus is invented for Small targets.

A bound target receives one free escape contest at its own turn start: clamp10–95(50+.25×(.60E(Strength)+.40E(Agility)−Bind strength)). This contest only runs for puppet-source Bind; its saved turn token prevents rerolling on Continue. No RNG is drawn for unrelated actors/turns. The move lasts one target turn at most unless replacing an already longer Bind under the existing non-shortening rule. Breaking/recalling the source puppet or owner incapacity removes the puppet-source Bind immediately. Generic escape rules for other historical Bind sources remain separate reconciliation work.

## Shelter and Fortress

Support targeting uses the puppet band, not the owner's band. Conscious allies, including the owner if in that band, are eligible; puppet constructs are excluded. Source/recipient eligibility is checked again at cast completion. The existing band selector saves Fortress recipients; a moved/KO recipient drops out without replacing it with an unselected ally.

Shelter redirects after Guard, walls, Chakra Guard, ordinary Barrier and Pain Suppression. Redirected Integrity damage receives no second defense pass. Full existing Protect/Guardstaff redirects win over50% Shelter and do not chain. Area, DoT and tagged automatic damage bypass. Misses, clone diversion and successful Substitution retain the prepared interception. A landed fully absorbed attack consumes it with0 redirected damage. Shelter expires at the next owner-turn start, not a recipient-turn end; losing source control or leaving the puppet band removes it.

**Explicit edge policy:** a multi-hit action is one attack. Its landed packets use one Shelter interception, rounding half cumulative post-defense damage up rather than rounding every hit separately. If the puppet breaks partway through, remaining hits get no Shelter. Redirected damage may exceed remaining Integrity; overflow is discarded, not returned to the ally. This follows the authored50% split but remains a playtestable edge choice.

Fortress uses a single ordinary Barrier envelope, never additive layers. Contributions retain source IDs, remaining Integrity and their own remaining recipient-turn durations. Visible amount/duration are maxima. Every absorbed damage point reduces every live contribution by that amount; removing a puppet contribution cannot resurrect an older spent barrier. On puppet break, recall, failed upkeep or owner incapacity, only puppet-dependent contributions disappear; any remaining independent protection survives at its already-spent value. Cleanup occurs between attack packets as well as timeline normalization. Sleep/Freeze/Stun and explicit incapacity now end puppet control using the same consciousness definition as existing summon support; Bind alone does not.

Barrier provenance is an implementation mechanism, not extra stacked protection. It also survives plain JSON checkpoints. The policy for independently timed overlapping barriers is explicit: each source contribution expires on its original recipient clock, while the displayed active envelope follows their maxima. No future source can extend a contribution after that source is removed.

## Attacks, materials and presentation

Spiral checks four hits in the existing shared resolver. A compatible prepared contact toxin is consumed once and contests only the first positive HP hit. It adds no Bind, independent puppet turn or owner attack.

Array spends six paid packed needles even with one selected target. One accuracy/damage packet per selected target; unique IDs and one-band maximum3 are enforced. Delayed casts preserve chosen IDs/band and reserve material once; reload cannot charge again. Its area tag makes coatings incompatible: no payload consumption or poison delivery. Existing cast interruption/refund applies; interrupted ammunition is not regenerated.

Creator detail previews have sufficient synthetic ammunition only inside the isolated preview fixture. Actual campaigns receive no free supplies. Combat gains a Shelter status badge, correct Fortress target instructions and support previews, and physical Bind text. The React review retains functional state updates, label-wrapped selection controls and existing hook structure. Approved Naruto-anime background, character art and remote LFS assets remain unchanged. Final puppet art is still the provisional v108 token; no redesign implemented.

## Verification and retained scope

346 tests across34 restored focused/regression files: **343 pass,3 known baseline failures**. All18 new v109 cases and all18 v108 Puppetry cases pass. Failures remain the accuracy-team undefined toxinCoating comparison and Low Feint/Kunai Feint debuff-preservation expectations, previously reproduced on untouched v106. Four older v89/v10 failures remain separately documented and were not rerun. CombatSandbox and JoninCreator JSX compile. Exact-commit deployment status is checked after publishing.

No full local production build, live campaign/browser test, final desktop/mobile visual review or overwrite of an existing save is claimed. The earlier automatic approval rejection of Create new assignment remains respected.

Next: Sensory source foundation and D/C detection/information chains, then remaining Sensory B/A, Sealing, confirmed Ninja Tools, eligible B/A Summoning and all canonical source reconciliation. Keep all prior extensions: Fire Wall, Cinder Mine, alternative prerequisites, environmental effects/collateral, combos, Thread objects/traps/maintained links, sensory confidence, generic escape/Bind rules and needle stock unification. The adult Genin intro-age bug, older non-Medical formulas and unrelated Actions startup failures remain tracked. No disputed weapon family is newly confirmed.

After complete content reconciliation, verify the five-step creator and present multiple UI concept art examples for approval before redesign implementation.
