# Dawn Village — continue after v90 Gamae/Seki tactics

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR38 remains draft and unmerged. Read latest remote head and preserve the complete tree. No merge authorized.

## Latest batch

After v89, the user said “ready. continue.” to extending Tactical choice to Gamae and Seki. Source `f14c2c7e2ea55033a82a8771fbbed6ff53a521fa`. Read `docs/summon-tactics-v90.md` and `docs/summon-validation-v90.json` for exact decision policy and evidence.

Gamae considers a useful vulnerable-ally Rescue first, then real Pull repositioning, movement-only Bind where the recipient needs to advance, a casting-target Delay fallback with no interruption claim, and free Lash. Seki considers Coil against a movable recipient (favoring Poison), advancement with explicit included-strike/movement-only wording, and Fang without wasting control on an already-bound recipient. Actual redirected recipient, available actions, delivery and overall application chance come from existing production previews.

Tactical choice remains player-confirmed. It selects a command/target without spending resources or changing state; Confirm Action resolves normally. No autonomous allied-turn loop, automatic call/dismiss, new persisted setting, balance retuning or artwork changes. Preserve v89 Yura/Roku/Rinbo policies and player-owned reaction toggles. Calls remain three signs; creature commands zero signs; Hold restores no Chakra.

317 targeted local tests pass, including 15 new v90 policy/resolver cases. Exact CI/browser outcomes are in validation JSON. Full production builds use CI with original LFS assets; local original art is incomplete. Preserve all legacy failure/blocked records rather than claiming a fully green universal suite.

## Prior work and limits

v88 added draft single-pose transparent trio sprites and support/reaction feedback. No final art approval inferred. Approved human/Gamae/Seki art and style lock are unchanged. v87 support docs and catalogue extracts remain the numerical source. Original kits, costs, cooldowns, damage, progression, supplies, saves and archives are preserved.

SUM-SIM-001 remains BLOCKED by canonical/reference-versus-production mismatch. These player-confirmed policies do not unblock autonomous summon AI replay. No cross-contract balance PASS. Legacy pending-cast projection failure reproduces on unchanged v86 and remains separate. Mission traversal traits remain metadata without invented check call sites.

## Immediate next — validation blocked

v90 implementation and 317 local tests are complete, but production/browser review is NOT complete. GitHub Actions run 37220800948 failed all six jobs with zero steps; no checkout/build/browser ran. Logs return 404 BlobNotFound and connector cannot read check-run annotations. Do not guess the exact startup cause (billing/runner/account status unverified). Local build also stops on missing original LFS artwork. Resolve startup and rerun `.github/workflows/summon-tactics-v90.yml`; inspect all six actual-game scenarios and captures before declaring v90 validated. Do not fabricate screenshots or use substitute art as production evidence.

## After validation

Extend player-confirmed tactical choices to the five modest starting summons (Mito, Nagi, Mitsu, Kobu, Maro) as a compatible batch after reading their current locked kits and actual production commands. Reuse legal previews, conserve resources on redundant support/marks, and preserve one payment/turn. Autonomous combat and mission trait call sites remain distinct features.

The prior handoff is archived exactly as `docs/START_NEXT_CHAT-through-v89.md`. Save the v90 changed-files/review package in Dawn Village - Game Planning. Keep all earlier archives and workbook rules.
