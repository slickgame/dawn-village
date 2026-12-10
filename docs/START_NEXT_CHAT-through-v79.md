# Dawn Village — continue from v79 control foundation

Repository: `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Always read the latest remote head before editing; preserve concurrent work and the complete repository tree.

## Latest implementation

Read [C-rank summon control foundation v79](summon-control-foundation-v79.md), `src/summonControl.js`, `scripts/test-summon-control.mjs`, and `scripts/test-summon-control-compatibility.mjs`.

The five Gamae/Seki utility state transitions are implemented as an isolated foundation: Tongue Pull, Rescue Tongue, Tongue Snare, Constricting Coil and Coiling Advance. Local deterministic tests pass 43/43. Six repository-API compatibility tests and the retained summon suites are wired into `.github/workflows/summon-control.yml`; inspect the current commit's workflow before claiming CI completion.

**Live C-rank action lists are not migrated.** No actor-kit, creator access, campaign unlock, original artwork or existing combat formula changed. Gamae/Seki and the other C-rank actors still have temporary Hold Position. This is not a complete-kit release or a balance PASS.

## Immediate next work

Connect the new control foundation to production previews, target selection and the actual action window. Resolve applicable delivery/decoy/interception defenses and authored resistance before the utility transition; supply independent Bind strength rather than using application chance as strength. Resolve normal Contact auto-advance where allowed. Execute Coiling Advance's legal strike continuation as part of the same action, then tick conditions/cooldowns and the timeline exactly once. Do not double-charge Chakra.

Complete Gamae/Seki with Tongue Lash and Venom Fang through normal damage/Poison paths. Run live checkpoint/dismiss/re-call, side-parity and UI checks before replacing Hold Position. Yura's regeneration/barriers and Roku/Rinbo's reaction/interception mechanics belong to later compatible batches.

## SUM-SIM gate

The evidence transport issue is already fixed: explicit job outputs and logs no longer depend on artifact storage or Actions PR-comment permissions. Do not repeat the infrastructure work.

The normalized no-summon baseline on source `2d819b860890663c10b1db013ab783cca5768d53`, workflow `37142592953`, executed 3,000 trials with 89.1% player wins, 84.6% Genin incapacitation, 86.2% any-player incapacitation, median legacy clock 18.5, mean owner Chakra spent 73.55 and zero invalid actions/timeouts. This is +74.0 percentage points from historical T-SIM-002's 10.6% Genin-incap reference. The five summon shards were gated off.

Drive `Battle Simulations!A163:N163` correctly records **BLOCKED** and permits C-rank mechanics to continue with balance provisional. Do not force-match the historical result by arbitrary stat or enemy tuning. Canonical formula alignment or an explicitly approved production-native replacement shell is required before cross-contract balance interpretation.

## Canonical planning and preserved history

Drive planning: [02 - Jutsu & Moves Database](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit). Relevant tabs: Summoning Rebuild, Formation Integration, Status Effects, Scaling Rules and Battle Simulations.

The entire preceding handoff is preserved byte-for-byte in [START_NEXT_CHAT through v78](START_NEXT_CHAT-through-v78.md), using the original source blob from the verified parent commit. Follow its links for prior missions, learning, balance, original-art and creator decisions. [CONTINUE_VISUAL_REVIEW](CONTINUE_VISUAL_REVIEW.md) retains the detailed historical visual-review record; this latest handoff supersedes its older next-step summaries.

Keep saves, known techniques, paid supplies, growth caps, retired outcomes, artwork and PR draft status intact. No merge without authorization.
