# Sensory hunter/stealth batch — v113

Chakra Suppression (PLN-SEN-013), Blindspot Entry (PLN-SEN-022), and Concealment Veil (PLN-SEN-024) are implemented. Three purchases cost5TP. Sensory13/21 creator source rows:two foundations/eleven paid choices. Core remains30/30, not full creator completion. PR38 remains draft/unmerged. No automatic new moves for existing characters.

| Technique | Chakra | Numeric signs | CD | Source behavior |
|---|---:|---:|---:|---|
| Chakra Suppression |4 +2 per subsequent own turn|2|0|Maintained +20 anti-sensory Concealment. No visual invisibility. May establish Hidden only when unobserved/eligible. Ends on damaging attack or high-output non-Sensory chakra technique; voluntary ending costs no action. |
| Blindspot Entry |8|2|2|Optional one-band legal shift with no ordinary formation recovery, then evaluate observation at destination. Unobserved Hidden automatic; observed entry contest +15. Revealed blocks Hidden. Requires Suppression. |
| Concealment Veil |10|5|3|Self plus one other conscious ally, each +20 anti-sensory Concealment for2 own turns. Independent entry contests +10 if observed; automatic if unobserved. Revealed blocks recipient Hidden but not the Veil bonus. Requires Suppression. |

## Detection formula reconciliation

The live locked Scaling Rules supersede v110's explicitly provisional half-strength contest. Detection now uses clamp5–95(50 + Sensor Score − Concealment Score + technique bonus). Sensor Score=.60E(Perception)+.40E(Sensory). Hunter Concealment=.60E(Control)+.40E(Sensory), plus ongoing resistance bonus. Observed entry uses clamp5–95(50 + base Hunter Concealment − best eligible opposing Sensor Score + entry bonus); ongoing+20 is not counted again on entry. At equal scores Pulse+20 yields70%, Blindspot entry+15 yields65%, Veil entry+10 yields60%.

Suppression/Veil+20 resistance uses strongest-only, not+40. Signature Focus continues to add its15 points to later detection contests. Source values and E() diminishing returns remain intact. Hidden and suppressed/veiled signatures no longer get ordinary automatic chakra knowledge. Passive event tokens still prevent rerolls on hover/reload; active scans remain separate paid checks. Successful Detected permits squad targeting without automatically deleting Hidden; Revealed prevents/ends managed Hidden.

## Runtime, persistence and working policies

Suppression stores its last paid owner-turn token. Start-of-own-turn processing pays2 once through reload/repeated engine calls. Insufficient Chakra ends it without negative resources. Working concentration policy:unconscious or incapacitated maintenance ends. Free cancellation keeps turn, gauge, cooldowns, Chakra and independent Veil/Hidden unchanged; it processes the resulting sensory event as a committed gameplay change.

Blindspot has an in-combat stay/adjacent-band selector. Cast commitment preserves the chosen destination; later UI changes cannot retarget it. Resolution revalidates Bind, one-band limit, two-band turn allowance and blocked boundaries. Crossed hazards resolve before entry and can KO the mover. Ordinary shift recovery is waived; distance-distortion recovery is preserved. No-op/stay is legal even if movement is blocked. Veil binds one other allied target before payment and revalidates on resolution. An invalidated/interrupted cast produces no new Hidden/Veil; paid Chakra is not refunded.

Working observation bridge:encounters with a conscious opposing non-puppet default to directly observed. Authored directlyObserved or observationByBand can override visibility; observationRevision and changed bands represent newly established observation. This does not invent a world-map radius or complete terrain/line-of-sight simulation. Successful observed entry stores its observation event, so unchanged observation does not immediately undo a won contest. Newly established direct observation, Revealed, KO or positive incoming damage breaks managed Hidden. Existing legacy concealment states are not automatically rewritten by the new observation reconciler.

Entering Hidden grants Ambush Opening. Next eligible direct damaging technique/item gets fixed+10 Accuracy and+10% damage. Accuracy joins the strongest existing bonus family; damage uses strongest-only with Opening Call, not an unapproved additive/multiplicative stack. Damaging attack commitment ends Hidden and Suppression even on a miss; saved delayed casts retain their one committed Ambush bonus. Revealed can still invalidate Ambush against the revealing side. Clearly revealing zero-damage enemy actions end Hidden; ordinary support does not. Working high-output bridge:explicit highOutput or a paid B/A/S non-Sensory chakra technique. Additional authored profile overrides remain possible. These classification/stacking policies are explicit working implementations, not extra locked workbook definitions.

Veil's resistance remains after the recipient attacks or loses Hidden. Each recipient has its own deadline. Self-applied Veil excludes the granting action's end tick and lasts two subsequent own turns; the ally expires after its next two completed own turns. Expiry removes its anti-sensory bonus without inventing a new visual reveal rule. Action effects do not require both recipients to attack together.

Combat cards show Hidden/Ambush, Suppression upkeep and active Veil; a free End Chakra Suppression button is available during the acting character's command window. Numeric signs and existing technique scrolling are preserved. No redesign/art changes.

## Verification

401 tests across38 restored focused/regression files:398 pass,3 unchanged baseline failures. All18 new tests pass, covering creator/prerequisites/no old grants, locked equal-score contests, upkeep/JSON/idempotency/free end, observation/entry, movement/hazards/Bind, separate Veil contests/deadlines/Revealed, Ambush accuracy/damage/miss consumption, saved casts/committed bands, interrupted Veil and invalid recipients. CombatSandbox JSX compiles with esbuild.

No full local production build, fresh live campaign or final visual review claimed. Exact-commit Vercel status checked after publishing. The earlier Create new assignment automatic approval rejection remains in force; no save overwrite attempted. Baseline failures remain accuracy-team undefined toxinCoating JSON comparison and Low Feint/Kunai Feint physical/illusion penalty preservation. Four older v89/v10 failures remain separately tracked/not rerun. Adult Genin18+ intro-age bug and unrelated Actions startup failures remain open.

## Remaining work

Next:remaining B/A Sensory chains and mission information. Continue Sealing, confirmed Ninja Tools, eligible B/A Summoning and canonical source reconciliation. Canonical defense order/single final rounding, older damage/accuracy formulas, broader observation/mission information/terrain rules and contextual UI review remain OPEN.

Retain Fire Wall, Cinder Mine, alternative prerequisite routes, environmental effects/collateral, combos, Thread objects/traps/maintained links, packed/equipped ammo unification and full five-step creator verification. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. All14TP/seven paid purchases/D1 C2 B3 A5/no startingS constraints remain. Preserve approved anime background/character art and remote LFS assets. Only after full content completion, present multiple UI concept art examples for approval before redesign.
