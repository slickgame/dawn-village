# Creator B/A attacks — v95

Approved v94 planning values are snapshotted in `discipline-expansion-source-v94.json` from the Discipline Expansion tab of workbook `1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0` on 2026-10-05 UTC. The source snapshot is historical; its runtime-pending notes describe v94.

## Implemented in this batch

| Track | B rank | A rank |
| --- | --- | --- |
| General Ninjutsu | Focused Chakra Lance | Concentrated Chakra Cannon |
| Fire | Searing Bolt | White Ember Spear |
| Water | Pressure Jet | Deepwater Lance |
| Earth | Stone Hammer | — |
| Lightning | Thunderbolt Dart | Thunderline Lance |
| Taijutsu | Driving Elbow | Crushing Advance |

All 11 are creator purchases and real combat actions, with exact authored TP, chakra, numerical signs, cooldown, power, accuracy and predecessor requirements. Existing damage, hit, affinity, defense, contact approach, cast interruption, cooldown and save paths are reused. Power is an input, not guaranteed HP damage. Existing Ninjutsu output includes Chakra and Control; no global damage-formula rebalance is part of this batch.

Creator proficiency checks now use the same baseline function as combat: primary 92, secondary 80, other disciplines 68. These are pre-existing combat values, not new bonuses or per-technique mastery. B additionally requires primary/secondary access; A requires primary and its predecessor. Affinity and the 14 TP/seven-purchase budget remain enforced. Step 2 displays the primary/secondary scores.

Water's new two-turn Wet rider requires positive HP damage, cannot shorten longer Wet, and extinguishes Burn only on that successful application. Misses, clone diversion, Substitution and fully absorbed damage give no rider. Existing Water moves retain their prior semantics.

## Remaining

The other 19 core expansion rows are visible as pending and cannot be purchased. They need complete prerequisites and runtime support for barriers, rescue, multi-hit sequences, band target selection, displacement or Genjutsu contests. Do not substitute a single attack for multi-hit or band effects. Existing planning C/B prerequisite lines must be implemented before dependent A moves are enabled.

Puppetry's 11 paid techniques and two foundations, plus the eight new Medical Toxins, remain planning-only in the workbook. They require dedicated owner/construct state and inventory/status integration. No six unconfirmed weapon families were added. Sensory, Sealing and remaining Medical/tool work are still outstanding.

Tests: `node --test scripts/test-discipline-expansion-v95.mjs` checks hydration, all 11 attacks, signs/costs, gates, canceled/absorbed Water hits, two-own-turn durations, checkpointed casting and cooldowns. Run the existing creator, Medical, conditions, elemental, proficiency and balance tests with it. JSX compilation checked using Vite's installed Oxc transformer. Original LFS art is only available in the remote build; Vercel remains the full-build gate.

Work stays on `feature/mission-routes-v33`; PR #38 remains draft and unmerged. Live deployment status is recorded in the Drive delivery archive after commit.
