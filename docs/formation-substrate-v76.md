# Formation substrate v76

This batch implements the locked three-band combat formation substrate required before named summon move kits can enter production.

## Rules implemented
- Front / Mid / Back only. No columns, tiles, diagonals, pathfinding or exact combat coordinates.
- Legacy actors without an authored band behave as Front, preserving existing encounters and saves.
- Summons retain their stored encounter band; v75 currently calls new summon actors into Mid.
- Ordinary Contact attacks target only the opposing frontmost occupied band.
- Ranged/non-contact attacks may target deeper bands normally.
- Reach still respects screening but can attack from Front or Mid; Back auto-advances to Mid.
- Mid Contact auto-advances to Front; Back Contact auto-advances two bands to Front.
- Voluntary shifts move one or two bands without consuming the main action, with a two-band per-turn cap.
- Each ordinary shifted band adds 10 canonical recovery points. The current production gauge maps those points as `(100 + recoveryPoints) / meterSpeed`, so one band is +10% ordinary recovery and two bands +20%. This avoids adding literal +10 clock units to the existing normalized gauge.
- Preview exposes auto-shift destination and recovery before confirmation.
- Enemy targeting uses the same screening and movement rules.
- Movement-block hooks exist without adding pathfinding.
- Formation band and pending encounter state ride in normal battle/checkpoint state.

## Compatibility
No named summon move kits are migrated in v76. Called summons still use the temporary non-restorative Hold Position action from v75. Existing non-formation combat remains behaviorally Front-vs-Front.

## Validation
`scripts/test-formation-substrate.mjs` covers legacy Front defaults, frontmost screening, Ranged bypass, Contact/Reach auto-advance, voluntary shift cap, movement blocks, recovery-point gauge conversion, production preview/action movement, non-consuming shift commands and legacy preview compatibility.

The v74 persistence and v75 actor tests remain in the focused CI command.

## Next
After green v76 CI, migrate the five D-rank summon kits (Mito, Nagi, Mitsu, Kobu, Maro) as the first authored move batch and then begin executable SUM-SIM-001 / family stress harnesses.

PR #38 remains **draft and unmerged**.
