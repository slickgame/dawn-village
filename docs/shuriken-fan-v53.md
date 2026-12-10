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

All 156 canonical local tests pass, including seven focused spread tests: exact target set, ammo/action accounting, independent hit rolls, Clone/Substitution order, bounded preview damage, single-target behavior, invalid selection rejection, cooldown timing and checkpoint migration. Existing mission/inventory/persistence checks remain included. The prior Transformation full workflow 35783130082 is green. Current source passes all 156 CI tests, loot calibration, build and focused spread browser checks at 1440/768/390. Broader current-source browser stages remain running at this handoff.

## Next

1. Nao's gradual herb-technique learning opportunity and prepared herb supplies. Preserve peaceful learning paths, authored retirement and report deduplication.
2. Phone battlefield layout and remaining appearance/animation polish.
3. Multi-mission human playtesting of supplies, matching keys and provisional combat balance.

Source: `8267eb18e7eb3c3fea25172df001d975c4bfe9f5`. [CI run](https://github.com/slickgame/dawn-village/actions/runs/35806628256). [Drive planning copy](https://drive.google.com/file/d/1eG58eWE-LK7U7wT6I5OBCpR05FhGg-ao/view).

The first source passed all 156 CI tests, build and spread browser checks. Actual screenshots prompted a visual follow-up: highlight both selected enemies, name both in confirmation, and shorten the phone rules text. The follow-up changes presentation only.

## Actual-game visual review

Reviewed [desktop](visual-review-v53/fan-battle-1440.webp), [tablet](visual-review-v53/fan-battle-768.webp), [phone controls](visual-review-v53/fan-battle-390.webp) and [phone target previews](visual-review-v53/fan-settings-390.webp). [Browser checks](visual-review-v53/checks.json) pass with no page/resource errors. Artifact 10728062486 belongs to the source above.

Both selected enemies receive battlefield highlights; confirmation names both. Phone text now fits the command inspector, previews wrap without horizontal overflow and Confirm remains reachable. The original character/battlefield art, navy panels, cream text and gold borders retain the approved [picker style reference](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view). This reference is not a combat-layout approval. The crowded phone battlefield and multi-target animation polish remain separate work; this pass validates target selection, previews and actual damage resolution.
