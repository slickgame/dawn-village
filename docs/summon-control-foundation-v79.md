# C-rank summon control foundation — v79

## Status and scope

Adds a tested, side-symmetric control-state module for the next Gamae/Seki integration batch. **This is a foundation, not a live C-rank command-kit release.** `src/summoning.js`, the ordinary combat resolvers, existing actor action lists, creation access and campaign learning are unchanged. C-rank actors still use their temporary Hold Position action.

`src/summonControl.js` provides immutable previews and paid state transitions for five approved utility mechanics. It intentionally does not invent a forced-movement resistance formula, substitute application percentage for Bind strength, resolve ordinary attack damage, or finish a combat turn internally.

## Approved mechanics represented

| Mechanic | Authored values retained | Foundation behavior |
| --- | --- | --- |
| Gamae: Tongue Pull | 2 Chakra; base application 75; one-band Pull; Delay 10 fallback; cooldown 1 | After successful delivery/application, moves the target toward Front. A blocked shift uses the authored Delay fallback. Bind does not prevent hostile displacement; Anchored blocks one actual shift. |
| Gamae: Rescue Tongue | 0 Chakra; one willing conscious other ally; one band Back; no movement recovery | Shares Tongue Pull's cooldown key. Rejects incapacitated/unwilling/Bound recipients, blocked boundaries and allies already in Back. Zero Chakra is not a free main action. |
| Gamae: Tongue Snare | 4 Chakra; base application 70; Bind 1 target turn; cooldown 2 | Applies movement-only Bind after the caller resolves delivery and resistance. Preserves a stronger existing Bind. |
| Seki: Constricting Coil | 3 Chakra; Contact; base application 80, +10 against Poison; Bind 1 turn; cooldown 2 | Requires legal Front access and frontmost enemy screening. The normal Contact approach belongs to the combat adapter. |
| Seki: Coiling Advance | 2 Chakra; at most one free forward band; follow-up Power 6 / Accuracy 84; cooldown 1 | Back to Mid grants no illegal Contact strike. Reaching Front returns a legal-target continuation for the same action; it does not grant another turn or resolve damage itself. |

The source values are in [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit): `Summoning Rebuild!A48:F61` and `A158:F170`; `Formation Integration!A1:L6`; `Status Effects` CTRL-BIND and STAT-ANCHORED rows. These are implementation inputs, not newly tuned values.

## Required production adapter contract

Before invoking `resolveSummonControl`, the adapter must establish the actual current actor and main-action eligibility. For hostile effects it must provide the real delivery outcome after target legality, interception, decoys and other applicable defenses; the resistance-adjusted application chance; and a separate application roll. Bind additionally requires an independently resolved Bind strength. The foundation cannot calculate a missing size/resistance coefficient by guessing.

The foundation reserves Chakra, cooldown and a persistent own-turn commitment token once. It does not advance the clock, tick conditions, run AI or grant a new action. Cooldowns use the existing `startCooldown` convention of N+1 before the normal one-time finish tick. The adapter must resolve any Coiling Advance strike through the ordinary hit/defense/damage path and then finalize the main action exactly once. It must not pay the same technique cost twice.

Delay uses `10 / targetMeterSpeed` in the branch's normalized gauge, not ten literal legacy clock units. Target voluntary-shift budgets and pending recovery are unchanged by Pull/rescue. A plain `formationBlockedBoundaries` hook expresses side-specific blocked Front/Mid/Back crossings; it does not add pathfinding or silently author encounter barriers.

## Validation

Local Node 22 execution: **43/43 deterministic control tests passed**, with zero failures, skips or cancellations. The tested source and test blobs are byte-identical to the locally executed files.

`scripts/test-summon-control-compatibility.mjs` adds six checks against the repository's real summon catalogue, formation helper, condition tick and actor dismiss/re-call APIs. These six require CI execution before they may be called passing. They also assert that live C-rank action lists remain unmigrated.

`.github/workflows/summon-control.yml` runs both new suites plus the retained v74 persistence, v75 actor, v76 formation and v77 D-rank suites. Results remain in TAP logs and the job summary, without depending on exhausted artifact storage or Actions PR-comment permission. Inspect the workflow for the exact tested commit before reporting full CI success. No new browser screenshot review is claimed by this foundation-only batch.

## Balance gate remains separate

At source `2d819b860890663c10b1db013ab783cca5768d53`, [workflow 37142592953](https://github.com/slickgame/dawn-village/actions/runs/37142592953) completed the 3,000-trial normalized-profile baseline: player win 89.1%; Genin incapacitation 84.6%; any-player incapacitation 86.2%; median legacy clock 18.5; owner Chakra spent 73.55; zero invalid actions/timeouts. Genin incapacitation differs from the historical T-SIM-002 10.6% reference by +74.0 percentage points. The five summon variants were skipped by the calibration gate.

Drive `Battle Simulations!A163:N163` records this as **BLOCKED** and authorizes continued C-rank mechanics with balance provisional. The formula-version/fixture mismatch must not be hidden by arbitrarily tuning enemies, player stats or summons. A green workflow is not a SUM-SIM balance PASS.

## Next implementation

Connect this foundation to actual Gamae/Seki action previews, target selection, delivery/resistance and exactly-once turn completion. Add their Tongue Lash and Venom Fang attacks and route Coiling Advance's same-action strike through normal damage resolution. Extend live checkpoint, enemy parity and original-art UI checks before replacing Hold Position or claiming complete kits. Keep Yura's regeneration/barrier kit and Roku/Rinbo's interception/reaction kits in subsequent compatible batches.

No new summon access, Sage paths, call costs, stat values, cooldown values or damage formulas are changed. PR #38 remains draft and unmerged.
