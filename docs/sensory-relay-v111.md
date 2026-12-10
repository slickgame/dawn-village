# Sensory accuracy relays — v111

Target Callout, Threat Read and Threat Relay now map PLN-SEN-011/012/021 in the creator and combat. Three purchases cost4TP. Sensory now implements7/21 creator source rows (one foundation, six paid choices); this is not full Sensory or creator completion. Core expansion remains30/30. PR38 stays draft and unmerged.

| Technique | Rank / TP | Chakra | Numeric signs | Cooldown | Source effect |
|---|---|---:|---:|---:|---|
| Target Callout | D /1 |0|0|1|Next squad attack against chosen enemy +10 Accuracy; consumed hit/miss; two target turns; refresh only. Requires Analyze OR Basic Chakra Sense. |
| Threat Read | D /1 |0|0|1|Chosen enemy next direct attack -10 Accuracy; consumed hit/miss; two target turns; refresh only. Requires Sensory Arts. |
| Threat Relay | C /2 |6|2|2|Chosen enemy next two direct attacks against squad -10 Accuracy; consumed hit/miss; two target turns; refresh two uses. Requires Threat Read. |

Visible or squad-Detected living enemies are legal; Hidden undetected targets reject before payment in preview and immediate/delayed command paths. Delayed Relay stores its target and pays once across save/reload, revalidating visibility at resolution. No new moves are granted to existing characters. All creator budget/rank/equipment and numeric-sign presentation rules remain.

Accuracy magnitudes are fixed, not scaled by Sensory proficiency. Target Callout joins the existing strongest applicable accuracy-bonus rule. Threat Read/Relay join the existing strongest accuracy-penalty rule, including screen penalties; overlapping reads never become -20. Both overlapping qualifying effects spend one use per attempt. Squad-relative saved marks carry deadlines on the affected enemy's conditionTurn. They cannot be extended by preview/reload; reapplication intentionally refreshes.

Direct damaging actions, including multi-hit, area sequences, puppet commands and damaging field items, use the shared integration. One action spends one outgoing threat use, not one per strike or target. Callout consumes only when the actual recipient is attempted, so a chain stopping before a later target does not spend that target's mark. Redirected attacks use the recipient's Callout. Misses, clones, substitutions and absorbed hits still count as attempts. Support/healing, ongoing damage and status-only contests do not spend these direct-attack effects. Effects change accuracy only, never damage, status strength or critical chance.

**Working timing policy:** attack attempt means entering direct attack resolution, before accuracy rolls; merely beginning hand signs is not yet an attack. Interruption before resolution therefore leaves opportunities unconsumed, subject to normal target-turn expiry. This follows existing called-opening consumption timing; it is an explicit implementation policy, not an additional locked workbook rule. Legacy accuracy bounds/formulas are preserved, including differing puppet caps. Broader canonical formula reconciliation remains open.

## Verification

369 tests across36 restored focused/regression files:366 pass,3 unchanged baseline failures. All11 new relay tests pass, covering creator gating, no old-save grants, squad sharing, fixed values, strongest penalties, two-use/multi-hit consumption, expiry/reload, invalid targets, preview immutability, misses, damage preservation, delayed payment/target retention and damaging items. No JSX changed in this batch. No full local production build, live campaign test, final visual review or save overwrite claimed. Exact-commit Vercel verification follows publishing.

Known baseline failures remain accuracy-team undefined toxinCoating JSON comparison and Low Feint/Kunai Feint physical/illusion penalty preservation. Four older v89/v10 failures are separately tracked and not rerun. Adult Genin intro-age bug, older formulas and unrelated Actions startup failures remain open.

## Next — retained source work

The planned six-row tactical batch was split around a shared engine dependency: Analyze and Opening Call require actual critical resolution, which the current engine lacks. They have NOT been dropped or marked implemented. Next complete Analyze (preserving Bingo Book), Opening Call and Route Callout together with critical/voluntary-movement integration.

Live Scaling Rules specify default5% critical chance and1.5 damage multiplier, independent eligible direct-hit rolls, no default critical for DoT/fixed secondary/environment/item force, and Bleed from precritical damage. Analyze must add10 percentage points to the next allied damaging attack, with source information/CD2. Opening Call must add15 percentage points critical and15% final damage. Do not implement placeholder bonuses or claim the existing Bingo Book Analyze satisfies its source row. Route Callout must waive first-band ordinary voluntary shift recovery without bypassing Bind, auto-moving, or discounting automatic contact movement. The fresh source snapshot preserves these rules.

Then finish suppression/stealth, remaining B/A Sensory, mission information, remaining Sealing/confirmed Ninja Tools, eligible B/A Summoning, canonical reconciliation and every retained extension: Fire Wall, Cinder Mine, alternative prerequisites, environmental effects, combos, Thread object/trap/maintained links, ammo unification and full creator verification. Only after content completion, show multiple UI concept art examples for approval before redesign. Nunchaku, Tonfa, Dagger, Claws, Bow and Crossbow remain unconfirmed.
