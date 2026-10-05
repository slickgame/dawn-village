# Core sequences — v96

Four additional approved creator techniques now execute in combat. This brings the v94 core expansion to 15 playable moves and 15 pending entries. Existing 14 TP/seven-purchase limits and rank/access requirements remain.

| Technique | Rank / TP | Base chakra | Signs | Power input | Cooldown | Effect |
|---|---|---:|---:|---:|---:|---|
| Breaker Combination | B / 3 | 0 | 0 | 24 total, two strikes | 3 | One 55-base-chance check after positive HP damage: +10% incoming physical damage for two target turns |
| Relentless Combination | A / 5 | 10 | 0 | 40 total, four strikes | 4 | Separate hit checks; requires Breaker Combination |
| Crashing Current | A / 5 | 29 | 8 | 23 per selected target | 4 | Wet for two target turns and 50-base-chance one-band push after positive HP damage; requires Pressure Jet |
| Faultline Break | A / 5 | 30 | 9 | 25 per selected grounded target | 4 | 50-base-chance physical Slow for two target turns after positive HP damage; requires Stone Hammer |

Power is an input to the existing stat-scaled damage formula, not fixed HP damage. Effective chakra and cast beats depend on the character. The game uses its existing status contest calculation for the listed base chances.

Multi-hit actions pay once, share one cooldown and turn, and add stats once across the sequence. Accuracy is checked separately per strike. Guard protects the first connected strike; barriers carry remaining integrity across strikes; clone diversion and successful Substitution cancel the remaining sequence. The preview totals damage if all strikes land. Combat animation emits each strike separately.

Band attacks select one to three distinct eligible enemies in a single band. The combat panel shows checkboxes and individual damage/accuracy previews. Casting snapshots target IDs and the band. Targets that leave, become hidden/unavailable or fail grounded eligibility are excluded without replacement. If all targets become invalid, the existing cast dissipation/refund rule applies. Selections and casting snapshots survive JSON save/reload.

Riders require positive HP damage. Fully absorbed and substituted hits apply none. Crashing Current respects movement blocks, boundaries, anchors and explicit forced-movement immunity, with no fallback Delay. Faultline respects Physical Slow Ward and preserves a longer existing Slow. Breaker does not weaken an existing stronger/broader Defense Down.

Validation: 78 tests passed across core sequences, prior expansion, creator, medical, combat conditions, elemental moves and combat animation. Covered real multi-beat casting with save/reload, first/all committed targets leaving, payment, prerequisites, mitigation, rider timing and target validation. JSX compilation was checked. No fresh live visual campaign test was performed; a previous automatic review blocked a new assignment action because it could replace a saved campaign. Deployment status is recorded separately after commit.

Next: finish remaining core effects and prerequisite lines before Puppetry and Medical Toxins. Protective barriers need a real shared-band pool and resolved predecessor details: Chakra Guard output scaling, Water Wall duration/source-water surcharge, and wall eligibility/bypass rules. Existing source rows are not sufficient to claim these systems complete. The six disputed weapon families remain unconfirmed and were not added.

Source: Master moves workbook, Discipline Expansion and Creator Expansion Rules; numerical source snapshot remains docs/discipline-expansion-source-v94.json. The existing Moves rows for Chakra Guard (150), Water Wall (192) and Earth Wall (196) were reviewed. No numerical workbook changes were made in this release.
