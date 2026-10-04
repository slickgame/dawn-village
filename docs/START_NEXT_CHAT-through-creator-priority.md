# Dawn Village — priority: finish Jōnin creation and starting repertoire

## Current user direction — October 4, 2026

The user redirected the project: “lets not get too bogged down in testing everything already. lets get back to finishing up jonin creation, different specialties, and the jutsu/techniques available to choose from”.

**Finish the creator's actual choices and playable starting repertoire next.** Further summon tactical-choice expansion, broad regression reruns, and dedicated summon presentation review are deferred, not prerequisites to this creator work. Preserve their implementation, evidence and known limitations. Do not reopen approved physical-control math, restart summon planning, or mistake deferral for completed validation.

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR #38 remains draft and unmerged. Read the current remote head and preserve concurrent work. The branch had already advanced through v90 when this priority changed; do not reset it to the older v83 handoff. No merge is authorized.

## Creator work to complete

Keep the approved five steps: Identity & Attributes → Disciplines & Specialty → Chakra Nature → Starting Techniques → Final Review. Preserve the approved layout/art and numerical attribute presentation. Do not restore Leadership, Combat Doctrine or Mentor Style selectors.

Start with the current `src/joninCreation.js`, `src/gameData.js`, actual creator components and technique data. Read the live creation framework and existing starting-eligibility matrix before filling the catalogue; do not recreate the planning database from scratch:

- 13 - Jonin Creation & Starting Technique Framework: https://docs.google.com/document/d/1ae__YkRl-uY_3BdOfOWYHoOuFXB1lkyfAIngN8M0rzc/edit
- 02 - Jutsu & Moves Database: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit

Distinguish primary/secondary disciplines (Ninjutsu, Taijutsu, Genjutsu) from the one selected specialty, weapon choices and chakra nature. Complete the existing specialty packages—Medical Arts, Sensory Arts, Ninja Tools, Sealing Arts, Summoning and Generalist—and reconcile the planned Puppetry path, which is not currently in the creator specialty list. Do not silently drop a planned specialty or give Generalist unrestricted specialist mastery.

For each specialty, finish the required creation choices, included foundations, eligible technique purchases, equipment/contract prerequisites and clear starting-versus-later restrictions. Reuse approved specialty pools and existing commands before inventing new moves. Provide meaningful C/B starting choices and eligible A signatures where already allowed, not just a long list of beginner moves. Rank, TP, Chakra, hand signs, cooldown, targeting, effect and reason for eligibility must be available to the player.

Concrete gaps observed in the current creator file:

- Summoning still shows obsolete Scout/Guardian/Striker path labels and finalizes a species-level contract without selecting named summon techniques from the rebuilt catalogue. Connect eligible named purchases to the known-summon data the game actually uses; preserve acquisition restrictions and call costs.
- Sealing records “Basic Fuinjutsu literacy” but the hard-coded creator technique IDs contain no sealing pool. Connect the approved practical sealing choices instead of treating a foundation label as a completed specialty.
- Sensory currently routes only a very narrow pair of special IDs and records foundation labels. Connect the intended sensory choices and functional foundations to the appropriate systems rather than relabeling unrelated moves as a full sensor kit.
- Medical currently includes Healing Palm as its explicit free technique. Reconcile the complete approved medical foundations and Healing / Combat Medicine / Toxins choices with the live planning pool; keep included techniques separate from purchases.
- Check weapon/equipment requirements and the depth rules for primary/secondary/nature/specialty access. In particular, do not accidentally block an intended A-rank nature or specialty technique merely because its access channel is not literally called “Primary”. Follow the approved eligibility for each family.

Keep the existing working 14 TP / seven purchased techniques baseline while completing the content. Fundamentals are separate. Do not turn this into another budget/formula redesign or claim provisional allocation numbers are permanently locked. Consolidate duplicate technique concepts, preserve existing IDs and separate creation-eligible, later-training and restricted entries. Do not expose a planned-only move as usable without its required behavior, and do not hide a viable specialty indefinitely behind unrelated test work.

## Immediate deliverable

Complete a creator-focused specialty and starting-technique selection pass: useful specialty choices, correct eligibility, real repertoire/contract/equipment assignment, and a readable final review. Present actual choices and gaps, not another summon test-count report. Work in coherent content batches.

Use proportionate checks for the changes being made: invalid purchases should not finalize, TP and prerequisites should remain consistent, and a completed build should receive and retain its selected techniques/equipment/contracts. Keep a brief build/save sanity check where executable; do not make rerunning every historical battle, long simulation or screenshot suite the main task. Report genuine blockers without falsely claiming unperformed validation. No existing tests or evidence should be deleted to make results appear green.

The creator should ultimately let a player choose a distinct build, understand its starting abilities, spend the working budget meaningfully and begin with the correct repertoire. Later polish, exhaustive balance work and the deferred summon tasks follow that milestone.

---

## Preserved v90 checkpoint

The following previous handoff is retained unchanged for implementation history. Its “Immediate next” and “After validation” priorities are superseded by the current creator-first direction above; its unresolved validation and balance facts remain unresolved.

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
