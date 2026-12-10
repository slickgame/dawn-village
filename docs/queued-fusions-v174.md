# Shrapnel Cyclone and Scalding Veil — v174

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
