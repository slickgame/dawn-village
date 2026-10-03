# Dawn Village — continue from validated v80 staged C-rank commands

Repository `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Read the current remote head and preserve concurrent work.

## Current batch and verified result

Read [v80 staged C-rank runtime](summon-c-runtime-v80.md), [machine-readable validation](summon-validation-v80.json), `src/summonCCommands.js`, the public combat/summoning adapters, and both `scripts/test-summon-c-runtime.mjs` and `scripts/test-summon-c-boundaries.mjs`.

Gameplay source `0510c2655b806ace0a891bd67d37c0fc09a9a428`; expanded tested source `e7391982cc7b8e154574ad1d16bc82fbe2ad799c`. Dedicated workflow **37148600252**, job **111277550881**, completed successfully: **125 pass, 0 fail, 0 skipped, 0 cancelled**. This includes 25 runtime, 7 checkpoint/boundary and 93 retained control/compatibility/summon/formation tests. Initial runtime workflow 37148320528 passed 118 tests before the seven extra checks were added.

Rescue Tongue, Tongue Lash, Venom Fang and Coiling Advance are connected to the live combat API. Coiling Advance uses one payment, one main action and one existing timeline finish. Its preview identifies the normal strike target; Back→Mid grants no illegal strike. Clone, Guard and Substitution checks pass. The actual checkpoint save/load API round-trips after all four moves; enemy-side Rescue/Advance tests pass. Placeholder actor metadata upgrades without resetting saved resources/counters. Paid dismissal/re-call remains intact.

**This is staged, not a completed C-rank kit release or visual approval.** Hold Position remains as a no-Chakra-recovery fallback. Tongue Pull, Tongue Snare and Constricting Coil are explicitly disabled until their final resistance and independent Bind-strength profile is authored/confirmed. Do not invent the missing coefficients or substitute base application for a resolved contest. Yura/Roku/Rinbo, higher kits and named-summon AI are unchanged.

The previous ordinary combat/timeline/summon implementation is byte-preserved in `combatBaseCore.js`, `combatTimelineCore.js` and `summoningCore.js`; public adapters delegate unrelated behavior. v79 foundation source `6f7b089556cc87e04ca2464698e8be77bd2f492d` and its 93-test evidence remain intact in `docs/summon-validation-v79.json`.

## Immediate next work

Inspect the latest broader visual workflow separately; no complete visual-workflow success or new screenshots were claimed for v80. Confirm the missing Pull/Bind contest/strength profile, connect hostile delivery/interception/decoy handling, and complete actual-game target selection, confirmation, animation and reload visual checks. API checkpoint validation already passes; do not confuse it with browser review. Retire Hold only after complete kits are safe. Keep summon balance provisional.

## SUM-SIM remains blocked

Do not repeat the already-fixed evidence transport work or force-match historical T-SIM-002 by arbitrary numeric tuning. Source `2d819b860890663c10b1db013ab783cca5768d53`, workflow 37142592953, produced 84.6% Genin incapacitation against the historical 10.6% reference; five summon variants were gated off. Canonical formula alignment or an explicitly approved production-native replacement shell is required.

## Planning/history

Drive: 02 - Jutsu & Moves Database; Summoning Rebuild, Formation Integration, Status Effects, Scaling Rules, Battle Simulations. The complete previous handoff is preserved byte-for-byte in [START_NEXT_CHAT through v79](START_NEXT_CHAT-through-v79.md). Its links retain all earlier decisions and visual history. No merge, new unlock, stat retune or art replacement is authorized by this batch.
