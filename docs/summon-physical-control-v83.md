# v83 — approved physical Pull / Bind in normal combat

## Approval and scope

The user approved the complete v82 numerical profile with **“good. continue”** after being asked specifically about its size adjustment and resistance-point convention. Those design decisions are approved, not pending. The historical v82 proposal and standalone calculator remain intact for provenance.

Tested implementation: `bdfdb5943ab9ff3bcf775b19e57fdbc1f17a2009`, based on `ec5e919d7cc7a6b8bb7728d1847eaae55af59f6d`. PR #38 stays draft and unmerged.

**Tongue Pull, Tongue Snare and Constricting Coil now work through ordinary combat commands without caller-provided test callbacks.** The four v80 commands remain unchanged. Hold Position remains as a no-Chakra-recovery fallback until the actual-game interface review is completed. This is normal-command runtime validation, not a claim that all C-rank summons, tactical AI or presentation work is finished.

## Enabled controls

| Summon | Control | Preserved package |
| --- | --- | --- |
| Gamae | Tongue Pull | 2 Chakra; Ranged; base application 75; one band toward Front; successful application gives Delay 10 when movement is prevented; one-turn cooldown shared with Rescue Tongue |
| Gamae | Tongue Snare | 4 Chakra; Ranged; base application 70; Bind for one target turn; two-turn cooldown |
| Seki | Constricting Coil | 3 Chakra; normal Contact/Front access and screening; base application 80, +10 against the actual Poisoned recipient; Bind for one target turn; two-turn cooldown |

Bind remains movement-only. It does not delete a target's main action or prevent an already-in-range attack solely because the target is Bound. Existing strength replacement and duration preservation are retained.

## Approved numerical profile

`src/summonPhysicalControl.js` defines `physical-pull-bind-v82`:

- Apply the existing effective-stat curve once per raw input: full value through 60, half value for 61–80, quarter value for 81–100, raw clamped to 0–100.
- Pressure = 0.50 E(own Strength) + 0.20 E(own Agility) + 0.30 E(own Taijutsu).
- Resistance = 0.60 E(actual recipient Strength) + 0.40 E(actual recipient Agility).
- Application = clamp(10,95, Base + 0.25×[Pressure − Resistance − applicable named resistance] + size adjustment + explicit control modifier − applicable disguise penalty).
- Size adjustment = clamp(−20,+20,10×[attacker size index − recipient size index]), with Small 0 / Medium 1 / Large 2 / Giant 3.
- Independent Bind strength = 0.70 E(own Strength) + 0.30 E(own Taijutsu).

The profile uses the summon actor's own `stats` and `disciplines.Taijutsu`, not its owner's attributes or Summoning proficiency. Gamae's pressure/Bind strength are 38.2/37.0; Seki's are 41.6/41.2. Poison improves Coil application only, not Bind strength or duration.

Adhesive Body enters the Pull resistance score before the 0.25 coefficient. Mitsu's +15 therefore subtracts 3.75 percentage points before clamping, not 15. Bind resistance is a separate explicitly authored input. Ordinary damage-only modifiers and generic attack accuracy are not applied again.

Known ordinary human actor factories default to Medium. Authored summon size is retained. Other nonhuman actors without an explicit supported size reject rather than guessing from HP, name, rank or art. Explicit application immunity is resolved outside the 10% floor; forced-movement immunity alone still permits a successfully applied Pull's Delay fallback.

## Runtime and preview integration

The existing v81 delivery bridge is reused. The approved adapter supplies its final contest; normal `getAvailableActions`, `getActionPreview` and `playerAct` no longer impose the obsolete proposal-approval gates. The explicit callback-based entry remains for deterministic bridge tests, but it is not required by the game.

Preview data identifies the real recipient, conditional application, Clone-adjusted overall application, precise Pull destination versus Delay fallback, and independent Bind strength. A stronger existing Bind is disclosed and retained. These are tested preview-data semantics; their final on-screen layout still needs browser review.

Eligible Protect routing happens once and uses the actual protector's stats, size and Poison. The production policy requires explicit `interceptsControl` eligibility and respects contact-only/same-band restrictions. Damage-only protection is not spent. An unavailable protector is not used. An unclassified active Protect rejects before commitment rather than being silently ignored.

Barrier metadata similarly distinguishes `blocksPhysicalControl` from `damageOnly`. Explicit physical blocks stop delivery without reducing barrier integrity or consuming an untouched Clone. Damage-only shields do not become universal control immunity. Unclassified active barrier metadata rejects before commitment. This does not create Yura, Roku or Rinbo's unimplemented move kits.

Existing Clone diversion and disguise routing remain ahead of the one application roll. No second ordinary attack-accuracy roll is added. Zero-damage controls do not spend Guard or damage-triggered Substitution. Successful, resisted and diverted committed attempts pay their authored Chakra and cooldown and complete one main action.

## Enemy and persistence boundaries

The normal enemy timeline filters physical-control targets through the same approved preview and resolves the chosen control with real actor sides intact. This avoids the older temporary single-target state's neutralization of other allied interceptors. The tests cover all three enemy control executions and an allied protector receiving an enemy Coil. They use deterministic fixtures/forced action availability to isolate resolution; this is not a claim of complete named-summon tactical decision design.

Saved placeholder or v80 staged kits upgrade to `v83-physical-control` without resetting HP, Chakra, cooldowns, pending cast snapshots, gauge state or paid flags. Forced one-action lists are not replaced. Actual checkpoint save/load round-trips pass after all three newly enabled commands, and later paid recall preserves the shared Pull/Rescue cooldown and remaining resources.

## Verified evidence

Focused workflow [37166400981](https://github.com/slickgame/dawn-village/actions/runs/37166400981), job `111330079712`, completed successfully on the tested source:

**187 tests passed; 0 failed; 0 skipped; 0 cancelled.** Node 22.23.3; TAP duration 3736.017989 ms.

This is 35 new physical-control checks plus 152 retained summon/control/formation checks. A small number of obsolete release-gate assertions were changed to the new approved contract; no tests were skipped. The former gated-move rejection tests now check that unauthored nonhuman size cannot be guessed. Explicit test-entry resolver validation and active cooldown rejection remain covered.

The new tests use the public `src/combat.js` API for normal previews/actions, as well as the production enemy timeline and actual checkpoint functions. They reproduce approved raw24/39/60 Medium, raw39 Large and raw68 Giant examples; verify both successful and resisted attempts; and cover Poison, named resistance, independent strength, Clone/disguise, explicit defenses, immunities, old-save migration and paid recall.

A source-preservation assertion removes the two intended enemy integration edits and reproduces the prior timeline blob `bac6090a7e98767e77b4c27caed17faa56887885` (allowing terminal newline representation). Ordinary combat/timeline behavior outside those edits was not rewritten.

Broader workflow `37166400983` separately passed original-art verification, full-game production-build steps, its focused gameplay checks, and the retained summon-foundation job at inspection. The broader browser jobs were still in progress. **No complete broader-workflow success or new screenshot/animation review is claimed.** No complete local repository execution is claimed; the full focused suite ran in GitHub Actions.

## Google Drive record

Workbook: [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit).

- Summoning Rebuild `A666:F689`: approval lifecycle updated; exact numerical rules/examples retained. Original proposal link remains for history.
- Battle Simulations `A167:N167`: historical numerical proposal now marked approved, not relabeled as a battle result.
- Battle Simulations `A168:N168`: new `RUN-V83-APPROVED-PHYSICAL-CONTROL` entry with the tested SHA, 187-test result and limits.

All written ranges were read back. Values, statuses, wrapping/top alignment, header bolding and the original proposal link were verified. Verification was by native cell/format metadata, not a Google-rendered screenshot. No prior canonical move packages were retuned.

## Next batch

Perform actual-game desktop/mobile review of Gamae and Seki: target selection, confirmation, application versus damage wording, the Pull/Delay/Bind feedback, animation and reload. Retire the temporary Hold fallback only after that presentation pass is safe. Do not ask for the v82 profile approval again or repeat the completed delivery-infrastructure work.

Yura/Roku/Rinbo kits and fuller named tactical AI remain separate compatible batches. SUM-SIM-001 remains BLOCKED by its historical/canonical-versus-production formula/reference mismatch; do not alter summon or encounter numbers to force a matching historical baseline. Preserve all artwork, known moves, campaign unlocks, growth limits and mission resources. Keep PR #38 draft and unmerged.
