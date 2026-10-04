# v90 — Gamae and Seki tactical choices

Extends the existing player-confirmed Tactical choice button to SUM-002 Gamae and SUM-008 Seki. Selection fills the action and target; Confirm Action still uses the existing resolver. No autonomous battle loop, automatic calling/dismissal or new persisted controls. Prior Yura/Roku/Rinbo policies remain intact.

## Decision policy

These priorities are AI heuristics, not new combat rules or catalogue retuning. Every offered command must be available and have a legal production preview. Stable action/target IDs break ties; selection rolls no RNG and mutates no battle state.

| Technique | When considered |
| --- | --- |
| Rescue Tongue | Another willing, movable ally below 65% HP or casting is exposed to a legal Contact attack, and moving one band back removes that Contact exposure behind the remaining front line. Highest priority. |
| Tongue Pull | The actual recipient can be pulled toward Front; a resisted application remains possible. If the preview yields Delay instead, consider it for a casting recipient and explicitly state that casting is not cancelled. Shared Rescue/Pull cooldown applies. |
| Tongue Snare | The actual recipient lacks active Bind and has an available attack that requires formation advancement. Bind restricts movement, not all actions. |
| Tongue Lash | Legal free damage when the higher-priority rescue/control conditions do not apply. |
| Coiling Advance | Prefer the one-band advance without formation recovery while behind Front. State whether the included strike can occur. At Front, use the paid included strike only below free Venom Fang priority. |
| Venom Fang | Prefer a legal unpoisoned recipient; already-poisoned targets remain valid damage fallbacks. Existing Poison chance and cooldown are unchanged. |
| Constricting Coil | Bind a legal actual recipient that needs to advance and lacks active Bind; prefer the existing Poison application bonus where applicable. |

Control uses the resolved recipient and overall application probability from the production preview, including explicit Protect redirection, size/resistance, barriers and clone diversion. Zero-chance/blocked or invalid previews are excluded. Any active Bind is left alone, including a weaker one; no attempt to overwrite a stronger Bind. Hidden, unavailable and screened targets stay governed by existing targeting. Low Chakra and active cooldowns remove commands before scoring. Hold Position is the available fallback and restores no Chakra.

Threat and movement need are present-state heuristics, not prediction of a future enemy random choice. Rescue does not promise safety from ranged attacks. Pull/Bind descriptions do not promise guaranteed application or cast interruption. No costs, probabilities, stats, cooldowns, damage, unlocks, growth, inventory, formation rules, art or animation code changed.

## Verification

317 local targeted tests pass, including 15 new v90 cases. All six non-fallback techniques are selected and resolved through the real player timeline with one payment and one own turn. Additional cases cover pure deterministic JSON-stable decisions, shared cooldowns, blocked/unwilling rescue, no useful rescue without screening, low Chakra, existing Bind, explicit immunity, unknown nonhuman size, barrier delivery, Protect recipient, clone diversion, Delay wording and movement-only advance. The old unsupported-policy fixture now uses SUM-001 because SUM-002 is supported.

See `summon-validation-v90.json` for exact blocked production browser/build status. Six isolated browser scenarios are prepared to exercise repeated selection without payment, action/recipient selection, desktop/phone previews, confirmation, resolved effects/state and checkpoint reload. Existing art remains untouched.

SUM-SIM-001 remains BLOCKED; player-confirmed tactical selection does not unblock autonomous summon AI replay or reconcile the reference/production balance mismatch. The legacy pending-cast projection test remains separately flagged. Local original LFS assets are incomplete, so production-build verification runs in CI with original assets.

## Review blocker — not a browser PASS

Dedicated run 37220800948 ended with all six jobs failed before any steps started. No checkout, build or browser test executed. Job-log retrieval returned 404 BlobNotFound; check-run annotations are unsupported by the connector, so the exact startup cause is unknown. All eight workflows triggered on the same source also reported failure. A local build cannot substitute because original LFS artwork is missing (including the Jōnin full-body reference). No screenshots were produced and no production/browser PASS is claimed. Next action is to resolve the Actions startup problem and rerun the prepared review before further expansion.
