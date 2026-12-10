# v165 — Firestorm Vortex integrated player flow

Base: 593fe6ab3666ab26777d966cd5584e4b41351567 on feature/mission-routes-v33. PR #38 remains DRAFT and UNMERGED. This batch combines the remaining effect adapters, live combat, earned training and functional queue controls; it is not a visual redesign or completion of all creator content.

## Implemented together

- Successful CJ-001 resolves one fusion budget with committed targets and existing target defenses, then separate Pull, explicit Burn II and a one-turn first-exposure fire zone. Movement uses the committed random tape through authored hazards. No extra full component packets.
- Burn II is 7 HP per tick for two turns; zone Burn I is 4 HP per tick for two turns. Wet, immunity, Substitution and absorbed HP damage cannot be bypassed by immediately reapplying the zone to selected targets. Stronger tiers survive weaker reapplication. Legacy untiered Burn remains compatible rather than silently migrating every old move.
- Failed synchronization resolves legal 60% component effects: reduced Fire Wall and reduced Vacuum Pull. Cancellation keeps the primer cost, releases the partner hold and only resolves eligible committed components. Unavailable, KO, controlled or locked casters do not receive a free fallback move.
- Live timeline commands spend each participant's main action once, enforce the primer's next-action deadline, reconcile invalid participants, detect damage/explicit interruptions and settle effects atomically with durable receipts. Saved random tapes prevent rerolling completion. Item, summon, storage and formation spending paths reject held participants; ordinary Fight or a completed manual incompatible action abandons the reservation.
- Combat creation copies only earned pair knowledge and chemistry. Full-day Firestorm Pair Drills are available through the existing planner. Distinct participants must already know Fire Wall and Vacuum Pull. No component techniques or recipes are automatically granted to existing saves.
- Queue controls show component numeric signs, partner, boundary, target band/IDs, gates, chemistry/drill, synchronization chance and paid/held Chakra. Prime/complete/cancel and timeline markers are wired into the existing combat screen and inherited mission wrapper. Fire-zone ally risk is disclosed.

## Source and WORKING implementation choices

Fresh bounded reads of Combination Jutsu CJ-001, Moves COM-001 and Status Effects Burn rows are saved in firestorm-source-v165.json. Preserve prior source snapshots and locked math provenance from v162. COM-001 uses Primed/Combo timing with N/A ordinary cast stability: both participants spend main actions, not an additional ordinary hand-sign cast. Numeric component signs remain visible.

The source still marks exact combination tuning WORKING/TBD. These are implementation values, not newly locked rules:

- v164 damage compatibility: 80% area efficiency, target hit chance clamped 10–95 from 72 + .25 × (committed Execution − target effective Agility), .88–1.12 variance, no critical bonus; existing defense helpers and rounding.
- Pull uses the existing Wind contest at base 60, one band toward the frontward endpoint of the committed boundary. Mid is the working center for Mid-Back; an occupant already there is not pulled farther forward. Anchor/control immunity and movement hazards remain active.
- Zone covers the committed target band on both sides, with one exposure receipt per actor per zone. Wet/immunity or the initial resolved target packet spends exposure. The zone expires after the completing partner's next completed turn and is inactive while that owner is KO (working owner-relative lifetime safeguard).
- Reduced Vacuum uses 60% normal packet power, maximum two committed targets and base-36 Pull. Reduced Fire Wall uses 60% wall power for one subsequent own turn. Crossing that wall can cause ordinary Burn; it never grants fusion Burn II.
- Priming stores 512 random samples: synchronization first, effect resolution forward, interruption checks backward. Damage interruption chance is min(.85, .2 + lost HP / max HP); explicit interruption is .65. These are working policies.
- A paid full-day drill costs the existing day and 5 fatigue, adds 3 pair chemistry up to 100; at chemistry 35+, unlearned pairs have a deterministic day/seed/pair 10% breakthrough chance. Learned pairs gain 5 Drill per day up to 100; live use still requires Drill 20 and Chemistry 35. Student fatigue eligibility is checked after daily fatigue; hospitalized/dead/exhausted students are excluded. Daily receipts prevent repeat awards. No default unlock or free purchase.

## Verification

21 new integration tests pass; 78 combined v162–v165 Firestorm checks pass. The selected regression manifest contains 1295 tests: 1292 pass, 3 unchanged failures (enemy support invalid snapshot, Low Feint longer penalty, Kunai Feint longer debuff). Production relationship/fix wrapper execution, JSON save/reload, no replay payment/damage, misses/defenses, zone allies/expiry, interruption/cancel/expiry, held spending paths, movement hazards, training and no-grant hydration are covered.

No local complete JSX/app build was available in the partial checkout. Verify the exact published commit's Vercel build separately. No fresh live campaign test was performed; the earlier Create new assignment save-overwrite rejection remains binding. Four older v89/v10 baseline failures, unrelated Actions startup failures and adult intro-age bug remain tracked.

## What follows — retained, not dropped

Next coordinated batch: automatic combo AI with ally-zone risk decisions, additional battlefield/advanced-mentor learning routes and source-linked environmental/canonical modifier reconciliation. Continue every unresolved checklist item: weather/water/wind/ignition/collateral; alternative training/prerequisites; mine AI/persistence/sensors; summon terrain/reactions; Medical/Puppetry/Sealing/Sensory/scent; gear/economy/Genin integration and global damage/defense/Resolve audit.

Core 30/30 and named summon kits 20/20 do not mean all creator content is finished. Keep 14 TP / maximum seven paid purchases, D1/C2/B3/A5, no starting S, numeric signs, scrolling, no Leadership, adult Genin 18+, approved art/LFS and all six disputed weapons unconfirmed. After content completion, verify the five-step creator safely on desktop/mobile, then present multiple UI concepts for approval before redesign implementation.
