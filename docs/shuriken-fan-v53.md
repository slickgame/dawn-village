# Shuriken Fan: controlled two-target spread

Implements the accepted [combat plan](https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view). Keep PR #38 draft and unmerged; combat tuning remains provisional.

The existing learned move now attacks one or two distinct, living enemies. Its command panel shows two selectors (second may be None), each target's damage range and hit chance, and the shared ammunition cost. The initial default pair is the first two visible living enemies. Explicit choices are saved; browsing, changing options and reload spend nothing. Invalid or dead selections block execution until corrected, rather than silently attacking a replacement.

- Cost: zero chakra, three real shuriken once, two subsequent own-turn cooldown, one timeline action and one recorded technique use.
- Each target gets 60% of the former focused attack's damage calculation, including weapon/stat scaling. Two hits total approximately 120% of the former focused output before individual defenses. Choosing only one target does not concentrate the unused share. This is provisional balancing, not final weapon calibration.
- Separate hit and damage rolls and separate Guard/Substitution checks. Missing still spends the shared ammunition. One target's Substitution does not save the other.
- This is an explicitly controlled enemy-only spread: allies are outside it. Area coverage reaches the real target and clears their visual Clone; disguise diversion does not redirect it. This applies even when only one target is selected. No implied universal ally immunity for other area techniques.
- Shared outgoing accuracy/damage modifiers are captured for the whole spread, so a one-attack modifier does not disappear between its two target checks. Incoming defenses and physical openings belong to their respective targets.
- No new attack button or learning menu. Existing ownership and Shuriken equipment/ammunition requirements remain. Migration 53 updates area/target metadata and retains existing resources, progress, gauge, cooldowns and selections.

## Validation

All 156 canonical local tests pass, including seven focused spread tests: exact target set, ammo/action accounting, independent hit rolls, Clone/Substitution order, bounded preview damage, single-target behavior, invalid selection rejection, cooldown timing and checkpoint migration. Existing mission/inventory/persistence checks remain included. The prior Transformation full workflow 35783130082 is green. Current source build and actual-game browser evidence follow after CI.

## Next

1. Nao's gradual herb-technique learning opportunity and prepared herb supplies. Preserve peaceful learning paths, authored retirement and report deduplication.
2. Phone battlefield layout and remaining appearance/animation polish.
3. Multi-mission human playtesting of supplies, matching keys and provisional combat balance.
