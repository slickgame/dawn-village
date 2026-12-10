# SUM-SIM-001 D-rank neutral rotation — v78

## Status

Implementation/evidence batch only. No summon power, stat, call-cost, cooldown, progression, or unlock value is changed here.

The v77 D-rank summon integration gate is fully green in GitHub Actions run 37076461615 at source `4431dc16d9f8564b6a46aa9a670519a920d4859e`: all five jobs completed successfully, including focused v74–v77 summon coverage, production build, field/supply, combat regression, Jōnin creator, and overlook hub.

v78 begins the first locked cross-contract battle simulation: `SUM-SIM-001`.

## Locked scenario

- Variants: no-summon baseline, Mito, Nagi, Mitsu, Kobu, Maro.
- Shell: locked T-SIM-002 dangerous early patrol reference.
- Player side: one representative Jōnin, two fresh Genin, one fresh Genin with Healing Palm.
- Enemy side: five calibrated stronger low-tier opponents, 110 HP each.
- Starting resources: full.
- Summon call: available on the owner's first main action and pays the normal D-rank call cost.
- Control mode: manual-optimal scripted policy first.
- Trials: 3,000 paired seeds per variant.
- Primary output: Genin incap %, any-player incap %, win %, timeline duration, actions resolved, owner Chakra spent, summon actions, summon end HP/Chakra, summon defeat %, invalid-state/exploit count.

The script is `scripts/sim-summon-d-neutral.mjs`. It writes CI evidence to:

- `docs/summon-validation-v78/sum-sim-001.json`
- `docs/summon-validation-v78/sum-sim-001.md`

Those paths are generated evidence; CI uploads them as the `dawn-sum-sim-001-<sha>` artifact.

## Production-boundary note

The current mission-combat factory starts from three base enemy actors. The locked T-SIM-002 shell requires five enemies. v78 therefore expands the enemy side to five only inside the simulation fixture. It does not alter production mission encounter counts.

The fixture reuses the production combat timeline/action resolver, formation rules, summon call/action plumbing, conditions, gauge, and persistence synchronization. All non-summon combatant signatures are asserted identical across variants before the summon call.

Because the old T-SIM-002 reference came from an earlier analytical model, the no-summon baseline is explicitly compared against its 10.6% Genin-incap reference. Material fixture drift is a calibration problem to fix before changing summon numbers.

## Manual-optimal policy

The harness neutralizes Genin personality impulse only for this controlled manual-command scenario. Ordinary allies prefer useful healing and expected-damage actions; Kobu's Coordination Opening is consumed when a legal Contact attack exists.

Named summon policies exercise their authored roles:

- Mito: rescue/formation repositioning when a Genin is in danger, otherwise damage.
- Nagi: establish Poison, then exploit it with Coil Check when available.
- Mitsu: cleanse, heal endangered same-band allies, otherwise attack; she may make a legal formation shift to reach a hurt front-line ally.
- Kobu: create Coordination Opening, then use staff pressure.
- Maro: establish Mark Prey, then pursue the marked target.

Paired random seeds are shared across variants.

## Hard-fail and balance interpretation

The run is a HARD FAIL if it records an invalid action, timeout, or failed normal summon call. Rules/fixture defects are fixed before balance interpretation.

The locked Drive rubric remains authoritative:

- <5 percentage points: minor/noise
- 5–10: WATCH
- 10–15: MATERIAL
- >15: STRONG OUTLIER
- any reproducible exploit, illegal targeting, hidden-information cheating, or resource reset: HARD FAIL

No numeric retuning occurs from a single unexplained result. Fix implementation violations first, then AI/fixture issues, then repeated cross-shell outliers. Use one main balance lever per retest.

## Named-AI replay

The locked scenario asks for a named-AI replay after manual-optimal evidence. The production engine currently has global summon auto-call/selection logic but no allied named-summon turn AI that chooses and executes Mito/Nagi/Mitsu/Kobu/Maro actions.

Therefore the named-AI replay remains BLOCKED. v78 does not create a harness-only substitute and mislabel it as production AI evidence.

## CI

`.github/workflows/visual-review.yml` now contains a separate `summon_balance` job:

1. re-run retained v74–v77 summon foundation tests;
2. execute `SUM-SIM-001` at 3,000 trials per variant;
3. upload the generated JSON/Markdown evidence even if the simulation job fails.

Harness commit: `e5a6c233be0ee2485782ee60f4db17eceffc4002`.

CI-wiring commit: `c6be59e5dd14691b1125cf6ba19779fddd5daf29`.

Do not label SUM-SIM-001 PASS/WATCH/RETUNE until the CI-produced metrics are inspected and entered in the locked Drive results surface.

## Next gate

1. Run the final documented source in GitHub Actions.
2. Inspect `summon_balance` output and artifact.
3. Record exact metrics, source SHA, run ID, result label, failure reason, and any tuning action in Drive.
4. If the fixture is valid, interpret each D-rank summon against the no-summon baseline under the locked rubric.
5. Do not tune values without evidence.
6. Keep PR #38 draft and unmerged.

## CI timeout correction

The first full serial SUM-SIM-001 execution on workflow run 37088132657 reached the 25-minute `summon_balance` job budget before all 18,000 production-engine battles completed. The retained v74–v77 foundation tests passed, and the cancellation occurred during the simulation step; it is CI throughput evidence, not a summon balance result.

The runner now keeps the locked evidence unchanged while parallelizing only execution:

- six independent processes: baseline / Mito / Nagi / Mitsu / Kobu / Maro;
- each process runs the full 3,000 paired seeds for its one variant;
- every process uses the same `SUM-SIM-001:paired:0..2999` seed set;
- variant outputs are merged only after all six complete;
- the final rubric calculation still compares the six full 3,000-trial aggregates;
- no trial-count reduction, seed substitution, combat-rule change, or summon-value change is introduced.

This is an evidence-runner optimization only. The final merged JSON/Markdown remains the authoritative SUM-SIM-001 output.

## Runner sharding correction

The six-process single-runner attempt preserved the evidence model but remained CPU-bound enough to threaten the same 25-minute job ceiling. v78 therefore moves each variant to its own GitHub Actions runner:

- `summon_balance_foundation`: retained v74–v77 tests and run announcement;
- six `summon_balance_variant` matrix jobs: baseline / Mito / Nagi / Mitsu / Kobu / Maro;
- every matrix job independently executes the full 3,000 `SUM-SIM-001:paired:0..2999` seeds for exactly one variant;
- each shard uploads its aggregate JSON/Markdown;
- final `summon_balance` downloads all six shards, verifies matching trial counts/seed sets, merges them, applies baseline drift and hard-fail gates, uploads final evidence, and publishes the result to draft PR #38.

This is runner allocation only. Trial counts, random seed pairing, combat actions, summon policies, target rules, stats, call costs, cooldowns, persistence, progression, and production encounter creation are unchanged.

## Evidence transport correction

The six-runner sharded execution at source `4491b6f1f60b93be44f8583cfecf3169f2ec0866` proved the compute split works: all six 3,000-trial variant simulations completed successfully. The workflow failed only when each shard attempted to upload its JSON/Markdown because the repository's GitHub Actions artifact storage quota was exhausted. The Actions token also cannot read/write PR issue comments in this repository (`403 Resource not accessible by integration`), so Actions comments are not a reliable transport.

v78 now transports evidence through native job outputs instead:

- baseline, Mito, Nagi, Mitsu, Kobu and Maro each run on their own runner;
- each shard writes its full partial JSON into a small job output after all 3,000 paired seeds complete;
- the final `summon_balance` job receives the six JSON outputs directly, materializes them, verifies matching seeds/trial counts through the existing merge routine, and prints the full merged JSON/Markdown to the workflow log and job summary;
- artifact upload remains optional/continue-on-error only, so storage quota can no longer fail the evidence gate;
- ChatGPT's connected GitHub/Drive tools mirror the final inspected result to draft PR #38 and the locked Drive result surface.

No simulation inputs, policies, trial counts, seed pairing, summon mechanics, stats, costs, cooldowns, persistence, progression, or production encounter rules changed.

## First merged engine result

Workflow **37141604220** at source `01cd19aef8f3040a4d4f6bd7dd06eaba3a7eca12` produced the first complete 18,000-trial manual-optimal SUM-SIM-001 result. All six variants executed with 100% legal summon-call success, zero invalid actions and zero timeouts, but the locked T-SIM-002 calibration gate failed before contract balance could be interpreted.

- no-summon baseline: 100% win, **0% Genin incapacitation**, 0% any-player incapacitation;
- locked T-SIM-002 reference: 100% win, **10.6% Genin incapacitation**;
- baseline drift: **−10.6 percentage points = MATERIAL** under the locked rubric;
- result: **BLOCKED — T-SIM-002 FIXTURE DRIFT**;
- no Mito/Nagi/Mitsu/Kobu/Maro number is being tuned from the blocked comparison.

The production engine itself remained stable: every summon action policy ran legally, every D-rank call succeeded, and mission-state HP/Chakra data was captured. Those resource reads are diagnostic only until the neutral shell is valid.

## Fixture calibration correction

The blocked fixture mixed generated current-game player profiles with an older neutral-shell reference. Current locked `Scaling Rules` explicitly define the balance-test centers as **Fresh Genin raw 24 / 88 HP / 44 Chakra** and **Starting Jōnin raw 60 / 160 HP / 80 Chakra**. These Locked profiles supersede older Working attrition examples.

The simulation fixture now normalizes only the four player combat actors to those locked profiles after production actor/action construction. Enemy stats, 110 HP, Pressure Strike, target behavior, action selection, summon kits, call costs, seeds and all production code remain unchanged.

CI now treats the no-summon 3,000-trial shard as a calibration gate. The five summon shards run only if the corrected baseline is outside the locked MATERIAL/STRONG drift band (absolute Genin-incap difference ≤10 pp). This prevents spending another 15,000 trials or interpreting summon balance while the baseline is still invalid.
