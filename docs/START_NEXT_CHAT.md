# Dawn Village — continue from v80 staged C-rank commands

Repository `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Read the current remote head and preserve concurrent work.

## Current batch

Read [v80 staged C-rank runtime](summon-c-runtime-v80.md), `src/summonCCommands.js`, the public combat/summoning adapters, and `scripts/test-summon-c-runtime.mjs`.

Rescue Tongue, Tongue Lash, Venom Fang and Coiling Advance are connected to the live combat API. Coiling Advance uses one payment, one main action and one existing timeline finish. Its preview identifies the normal strike target; Back→Mid grants no illegal strike. Placeholder actor metadata upgrades without resetting saved resources/counters.

**This is staged, not a completed C-rank kit release.** Hold Position remains as a no-Chakra-recovery fallback. Tongue Pull, Tongue Snare and Constricting Coil are explicitly disabled until their final resistance and independent Bind-strength profile is authored/confirmed. Do not invent the missing coefficients or substitute base application for a resolved contest. Yura/Roku/Rinbo, higher kits and named-summon AI are unchanged.

The v79 control foundation remains intact. Its source `6f7b089556cc87e04ca2464698e8be77bd2f492d` passed 93 focused tests in workflow 37145672256; evidence is in `docs/summon-validation-v79.json`. The v80 focused runtime workflow is `.github/workflows/summon-c-runtime.yml`. Inspect its actual outcome before claiming this batch validated. Browser/screenshot review and full checkpoint visual validation are not yet claimed.

## Immediate next work

Record the latest focused runtime and broader workflow results. Then confirm the missing Pull/Bind contest/strength profile, connect hostile delivery/interception/decoy handling, and complete actual-game target selection, confirmation, animation and checkpoint visual checks. Retire Hold only after complete kits are safe. Keep summon balance provisional.

## SUM-SIM remains blocked

Do not repeat the already-fixed evidence transport work or force-match historical T-SIM-002 by arbitrary numeric tuning. Source `2d819b860890663c10b1db013ab783cca5768d53`, workflow 37142592953, produced 84.6% Genin incapacitation against the historical 10.6% reference; five summon variants were gated off. Canonical formula alignment or an explicitly approved production-native replacement shell is required.

## Planning/history

Drive: 02 - Jutsu & Moves Database; Summoning Rebuild, Formation Integration, Status Effects, Scaling Rules, Battle Simulations. The complete previous handoff is preserved byte-for-byte in [START_NEXT_CHAT through v79](START_NEXT_CHAT-through-v79.md). Its links retain all earlier decisions and visual history. No merge, new unlock, stat retune or art replacement is authorized by this batch.
