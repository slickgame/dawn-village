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

