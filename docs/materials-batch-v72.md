# Materials batch v72

PR #38 stays draft and unmerged. This compatible batch adds Dust Marker, Paper Skitter and Bitterleaf Flick using the existing conditions, original artwork, gradual learning and carried-supply systems. All costs remain provisional.

## Rules and comparison

| Technique | Cost and cooldown | Effect and counters |
| --- | --- | --- |
| Dust Marker | 0 chakra, CD 2, one Marking Sachet | A landed dry hit deals no damage and marks one enemy for two target turns. Its next allied damaging weapon projectile gains +10 accuracy before the 99% cap, including the marker's own projectile. Shares the existing maximum with Steady Aim, Crosswind Nudge and Call the Opening; eligible preparations are consumed together. Misses, clones and Substitution spend an eligible projectile's mark. Water/Wet washes the mark off and Wet prevents reapplication. |
| Paper Skitter | 4 base chakra, CD 2, one Paper Prop | Seeing enemy, zero damage, 35% application chance after a landed distraction. Physical, paper-tagged Accuracy Down: −15 points on the next attack within two target turns. Clear Sight cures it. Release and Clearing Gust do not; no illusion exposure, autonomous creature or remote vision. Existing proficiency, hand signs, failures and interruptions apply. |
| Bitterleaf Flick | 0 chakra, CD 3, one Bitterleaf Packet | Quarter of its full weapon attack value, including stat scaling; 35% ordinary Poison on a landed hit, lasting four target turns. Poison Purge cures it. No kunai/senbon use or quest-silverleaf consumption. |

All three spend a real carried material on misses and clone diversion. Substitution retains its existing damaging-hit trigger: it cancels Bitterleaf's damage and Poison, but does not trigger for the two zero-damage setups. Materials are not directly usable from Items. Guard/Protect and chakra defenses keep their existing rules; no new defense bypass is introduced.

Paper's prop is paid when a delayed cast starts and the payment is stored in the cast snapshot. Completion does not charge it again, even with empty shared stock after reloading. Failed or invalidated casts do not return it. Immediate execution failures also spend the committed prop. Old pending casts have no new payment flag and retain their prior behavior.

Dust Marker fills a material-funded, target-bound projectile role. Call the Opening still requires the caller's own Analyze and supports another ally's damaging technique; Crosswind Nudge remains Wind-affinity ally preparation. None stacks accuracy above the existing +10 family. Dust Marker is a utility throw, so its mark applies on a landed dry hit rather than rolling a second resistance check. Rain remains deferred because combat has no weather state; the catalogue's rain proposal is not claimed as implemented.

[Controlled comparison](balance-review-v72/comparison.json): at matched stats 35/50/80, Kunai Throw accuracy is 91/92/94%, then 99% with a mark; combining all applicable preparations still gives 99%. Dust alone leaves contact and ninjutsu accuracy unchanged. Bitterleaf deals 5/6/8 damage versus Kunai Throw's 24/28/36 in these fixed resolver examples, while retaining 35% Poison. These twelve examples do not establish encounter frequency or whole-game balance.

## Learning and preparation

Dust Marker follows Steady Aim; Paper Skitter follows Chakra Padding. Four new four-use milestones grant 25 learning each, unlocking use at 100. Normal qualified instruction remains available. Loading a save grants neither technique, items nor retroactive milestones.

Bitterleaf study uses the existing filed herb insight: a conscious actual participant in a qualifying cooperative return, or a recorded observation of the powder. Nao's retired encounter remains retired. Genin need 45 Control for safe handling; Jōnin can study handling without being granted medical expertise. Four distinct-day lessons cost 10 ryō and 8 fatigue each. The daily herb-study lock is shared with Herbal Irritant. Current assignment, insufficient funds, fatigue or absent qualifications block before payment. Learning leaves medical aptitude, existing knowledge and mastery untouched.

The existing Field Service → Rewards page contains a compact Field materials section. Once a squad member knows the associated technique, prepare one Marking Sachet for 8 ryō, Paper Prop for 5, or Bitterleaf Packet for 12. Preparation is village-only, blocked during an active assignment, and adds paid stock for later packing. Every unit occupies one existing pack slot. Departure, pooled combat consumption, carried-pack reconciliation and return reserve merging use the existing pipeline. No new training-hub menu, free starting stock or quest-item conversion.

## Validation

The initial v72 browser run 36137547310 failed because the public game weapon-balance decorator added damage to Dust Marker. The correction excludes the utility from that bonus and repairs already-decorated Dust command metadata while keeping resources, order and cooldown counters. A public-pipeline regression now checks zero damage, and controlled comparisons include production weapon/Jōnin adjustments. The failed run is not a full pass. The corrected material checks passed in run 36138019678, but visual inspection found the phone workshop element captures clipped by the scrolling ancestor. The capture procedure now scrolls the study controls into view, checks their full visibility and records separate phone overview/study/learned views.

All 288 canonical gameplay tests passed locally and in CI, including sixteen new material, targeting, accuracy, counter, payment, delayed-cast, reload, packing and learning checks. The twelve controlled production comparisons passed. The production build and original-art verification passed in the complete GitHub LFS checkout; the partial local checkout lacked those artwork files.

The complete [workflow 36138710846](https://github.com/slickgame/dawn-village/actions/runs/36138710846) passed on source `6b7bfdda69fd5719fd7a92ebe8770d3e5ac06c7c`: all three jobs, original-art checks, production build, eight paired five-mission supply comparisons, production mission playthrough and every broader combat/field stage. Fourteen desktop/tablet/phone captures from artifact `10865676454` were inspected. All seventeen new browser checks passed, including three command confirmations/reloads, workshop purchases, paid learning, visible phone study controls and retained quest leaves. [Inspection](visual-review-v72/inspection.md), [checks](visual-review-v72/checks.json), [workflow record](visual-review-v72/workflow.json).

Job durations were 20.45 minutes for review, 14.45 for field/supplies and 12.95 for combat, each below its 25-minute limit. Shared field practice, supply screens, mission packing and carried-loot stages all passed. The later concurrent approved title-screen work is preserved; its complete combined workflow `36143622201` also passed on source `fcb34ba41439272ae9bfee40385979923599d6b7`.

The v69 run 36084743692 remains cancelled at its former 35-minute serial-job budget. Separate recovery run 36122666965 completed every stage. Complete v70 run 36125057665 and v71 run 36132922072 also passed. The current workflow retains every stage in three independent 25-minute jobs; the prior v71 job durations were approximately 18.1, 12.8 and 14.2 minutes.

## Next

Next, reconcile the three remaining Genjutsu revision proposals—Misplaced Footfall / False Sound, False Reach / Distracting Image, and Borrowed Shadow / Minor Veil—against their shipped v51 behavior before changing any existing command. Prefer source-preserving refinements over duplicate unlocks. Forearm Frame and Thread Snag remain deferred; weather is not a new scope item.
