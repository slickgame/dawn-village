# v87 — Yura, Roku and Rinbo mechanics

Implements the locked catalogue in `summon-source-v87.json`, read from the live Planning workbook on 2026-10-04. Call costs, authored stats/resources, contract unlocks, and Hold Position remain unchanged. No cross-contract balance approval is claimed; SUM-SIM-001 remains blocked.

## Commands

| Summon | Command | Cost / cooldown | Result |
|---|---|---|---|
| Yura | Regenerative Coat | 4 Chakra / 1 own turn | Same-band conscious ally, Regeneration I: base Heal 4 after each of the next two recipient turns. Continues after movement; shared Poison healing penalty applies. |
| Yura | Protective Mucus | 4 / 2 | Same-band ally, one Barrier with 18 integrity, expires after two recipient turns. Refreshes instead of layering; preserves a stronger existing integrity value. |
| Yura | Purifying Film | 4 / 2 | Removes one non-illusion Burn or Poison, up to Tier II. No healing or unrelated cleanse. |
| Yura | Mucus Flick | 0 / 0 | Ranged Power 3 / Accuracy 82, normal Ninjutsu formula. |
| Roku | Staff Thrust | 0 / 0 | Reach Power 10 / Accuracy 86; frontmost-band screening remains. |
| Roku | Guardstaff Intercept | 3 / 2 | Optional reaction: redirects one direct Contact packet from a conscious same-band ally before recipient defenses. |
| Roku | Staff Riposte | 2 / 2 | Optional reaction after a direct Contact miss against Roku: Reach Power 8 / Accuracy 88 if attacker is still legal. No counter chain or extra main action. |
| Rinbo | Watchdog Bite | 0 / 0 | Contact Power 10 / Accuracy 86; +10 Accuracy against Marked Prey, no damage bonus. |
| Rinbo | Loyal Rush | 3 / 2 | Moves at most one band toward another conscious ally without recovery; if it reaches the ally's band, prepares one direct-packet Protect. |

All listed main commands explicitly display zero hand signs. This does not change the three-sign summon call.

## Reactions, defenses and saves

Roku's Intercept and Riposte are separate opt-in checkboxes available while the player can issue battle commands. Both default off. Changing preferences spends no action or Chakra. An enabled eligible reaction spends its cost when it triggers; its cooldown ticks on Roku's future turns. Intercept can lead into Riposte after a miss. Ineligible area/zone attacks, unavailable actors, insufficient Chakra and cooldowns do not spend resources. Tactical AI selection remains a separate batch.

Rinbo's protection expires at the protected ally's next main-action start or after one eligible redirect. Marked Guard reduces final HP damage by 15% only for that redirected packet when its attacker is Marked Prey; it creates no persistent defense buff. Normal blocked boundaries and movement limits apply. A two-band gap can result in movement without Protect, and the preview says so.

Yura's Barrier absorbs remaining direct damage after the existing ordinary mitigation/Substitution path; DOT is unchanged. Barrier and Regeneration use recipient condition revisions, avoiding immediate self-cast expiry/ticks. Healing does not revive a defeated actor. Adhesive Body applies its authored 20 percentage-point resistance against ordinary Pull application. Other named traversal/mission traits are retained as metadata; this batch does not invent terrain or mission-check call sites.

Enemy direct-attack resolution now preserves actual sides and eligible protectors while keeping the explicitly selected target. Previous Gamae/Seki utility resolution still uses the existing adapter. Reaction preferences, paid Chakra and cooldowns survive JSON checkpoints and dismiss/recall. No artwork changed.

## Validation and limitations

See `summon-validation-v87.json` for exact source commits and CI outcomes. Local targeted tests: 279 pass, zero failures/skips. Twenty new cases cover support timing/expiry, cleanse tier limits, barrier integrity, blocked movement, one-packet routing, Marked Guard scope, reaction eligibility/costs, counter suppression, actual enemy execution, and paid recall. Existing summon, physical-control, defense, condition, animation and integration checks are included in the 279 count.

The separately run legacy `test-timeline-projection-v10.mjs` has one failing "live countdown and projected execution" assertion (`pending` is null). It reproduces against the unchanged v86 source; it is not included in the passing total. It has not been silently rewritten. Local production building lacks original restored LFS art; production build is verified in CI with the full original assets.

The first browser-review attempt passed the production build and tests but timed out in Playwright's screenshot path. The harness uses the previously established Chrome capture protocol on retry. The second attempt timed out reopening the battle. The final four isolated fresh-page scenarios all passed: 8 desktop/phone preview checks, 4 confirmations and reloads, zero page errors. Five of eight JPEGs were manually inspected. Browser review checks the actual new command menus, numeric signs, desktop/phone overflow, confirmation, cost/turn accounting and reload; it is not new creature-art or bespoke-effect approval. Named tactical AI, new creature sprites/effects, and SUM-SIM-001 reconciliation remain separate work.
