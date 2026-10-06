# Genjutsu and shared Delay — v97

## Delivery scope

| Move | Rank / TP | Base Chakra / signs / cooldown | Result |
|---|---|---|---|
| False Pursuit | B / 3 | 15 / 5 / 3 | Playable creator purchase; one Genjutsu contest for Delay20, zero HP damage |
| Fractured Battlefield | A / 5 | 27 / 8 / 4 | Effect implemented and tested; creator remains locked pending Sensory Static |
| Hollow Victory | A / 5 | 24 / 7 / 4 | Effect implemented and tested; creator remains locked pending Dread Reflection |

Playable core expansion count:16 of30. Two additional effects are implemented behind prerequisite locks;12 other entries still need effects/prerequisites. The two locked moves are not granted by creator finalization and are not in the normal combat action library.

Fractured Battlefield uses one contest per selected enemy, at most three in one band. Success applies Accuracy Down15 points and Slow20% for two target turns. Both carry a shared illusion-source group so one successful Genjutsu Release removes the linked pair. Hollow Victory uses one contest for outgoing HP Damage Down20% for two target turns plus instant Delay15. Healing and barriers use their existing independent functions and are unaffected.

Existing Genjutsu resistance math and caps are reused; there is no separate attack accuracy roll followed by a duplicate status roll. Visible or squad-Detected targets are eligible. Single-target clone diversion remains a separate defense; Substitution and damage shields are not consumed by zero-damage illusions. The normal casting reservation, interruption and cooldown pipeline remains in place. Preview reports the actual contest chance and zero damage.

## Shared engine corrections

Combat Calibration row22 specifies a 35-point external Delay cap between recipient turns. The existing engine had uncapped attack and summon-fallback Delay paths. They now share a persisted recipient counter with False Pursuit. Completing the recipient's turn opens a new allowance. Release does not undo elapsed Delay. Older saves without the counter start with no recorded external Delay.

Outgoing Damage Down now honors authored power (Hollow Victory20%) while retaining legacy15% defaults. Accuracy Down likewise honors stored magnitudes. Stronger and longer same-family Accuracy Down, Damage Down and Slow are preserved rather than overwritten by weaker reapplications. Band visibility supports squad detection and no longer confuses a character's unrelated hidden-data object with the boolean Hidden combat state.

## Dependency audit and next batch

The source was read in the live master workbook on2026-10-06. No new predecessor values were invented or written into it.

| Planned line | Remaining source/implementation work |
|---|---|
| Sensory Static → Fractured Battlefield | Moves row32 describes sensory/perception interference and a maintained-technique stability contest without exact magnitudes/duration. Implement predecessor and actual sensor/cast interactions before enabling A rank. |
| Dread Reflection → Hollow Victory | Moves row31 describes Fear intensity, Resolve/accuracy/release penalties and hesitation without exact values. Status Effects maps Fear toward Attack Down and Delay/Slow, but the move's exact package remains unresolved. |
| Cutting Gale → Vacuum Spear | Moves row203 specifies up to3 targets across two adjacent bands, and requires Wind Blade. Need predecessor chain, two-band selection and exact cast timing. |
| Furnace Wave → Flamebreak Wave | Moves row189 specifies up to4 targets in two bands, Burn and telegraph/collateral behavior; requires Flame Arc OR Fire Wall. Need full chain and exact Burn/cast/collateral rules. |
| Chakra Guard / Water Wall / Earth Wall → barrier lines | Preserve v96 audit: shared-band wall pools differ from per-recipient expansion barriers. Guard scaling, wall duration/source-water costs and eligibility remain unresolved. |

Next work should settle these specific predecessor packages and implement complete chains. Then Puppetry and Medical Toxins. Nunchaku, Tonfa, Dagger, Claws, Bow and Crossbow remain unconfirmed.

## Verification

156 automated tests pass, including prior creator, medical, elemental, multi-hit, summon control and illusion suites. Nine focused v97 tests cover one-contest behavior, immunity of HP defenses to non-damage effects, failed contests, legal visibility, grouped Release, stacking, creator locks, cap persistence/reset and real cast save/reload/payment/cooldown. CombatSandbox JSX compilation passed. No fresh live visual campaign check was performed. Vercel build/deployment status is recorded in the Drive delivery record after committing; unrelated GitHub Actions issues remain unresolved.

Sources: Discipline Expansion A1:T31; Creator Expansion Rules A1:B10; Status Effects A1:O40; Combat Calibration row22; Moves rows31–32,188–189,203–204. Historical core source snapshot remains docs/discipline-expansion-source-v94.json.
