# Dawn Village — continue after v89 tactical choices

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR38 stays draft and unmerged. Read remote head and preserve the full tree; no merge authorized.

## Latest batch

The user said “ready. continue.” after v88's proposed named tactical AI. v89 implements deterministic player-confirmed main-action selection for Yura/Roku/Rinbo. Policy source `d92d534c8de654473c866c85d1bebd565d5acacd`; fixture correction `4a6f91bac62639319fc984e27d76454c6a4ab446`; final presentation source `5fad20eb187d71bffeddf00abb474b8bc1d9d1e1`; browser sprite-wait correction `39dbaab7afe6a7cb71ae0e9b569c4529d8956350`. Read `docs/summon-tactics-v89.md` and `docs/summon-validation-v89.json` for the exact policy, scope and verification.

**Tactical choice** fills the command inspector and recipient; **Confirm Action** still commits through the existing resolver. Repeated selection does not spend resources or advance the timeline. Manual choices remain available. No autonomous battle loop, automatic summon call/dismiss, enemy summon spawn, or changed reaction toggles were introduced. Explicitly describe this as player-confirmed tactical selection rather than unattended AI.

Yura prioritizes eligible cleanse, useful Regen, then preventative Barrier; avoids refreshing active support. Rinbo protects reachable vulnerable allies and can approach a critically injured ally with explicit movement-only wording; prefers legal Marked Prey for Bite. Roku uses stationary Reach where possible and preserves enabled same-band Intercept coverage when an attack would otherwise move him. Current legal available opponent attacks inform possible threat; the policy does not predict the next enemy choice or guarantee protection triggers before expiry.

The 65%/35% HP cutoffs are documented decision heuristics, not balance-rule changes. Preserve all locked kits, resources, costs, cooldowns, formation and damage formulas. Three-sign calls and zero-sign creature commands remain. Hold grants no Chakra. Reaction preferences remain player-owned and paid only by actual triggers.

## Prior work / constraints

v88 added draft transparent Yura/Roku/Rinbo idle art and support/reaction feedback. Art is one pose per creature, still pending final design approval. See `docs/summon-art-v88.md`, asset/prompt JSON and style lock. Preserve approved original human/Gamae/Seki art. v87 catalogue extracts and support docs remain the numerical source; do not infer mechanics from art or names.

302 local targeted tests pass, including 13 new v89 policy/resolver tests. Production build uses CI with complete LFS assets; local original assets are incomplete. Exact browser outcome is in validation JSON. SUM-SIM-001 remains BLOCKED by canonical/reference/production mismatch; no cross-contract balance PASS or retuning. Legacy pending-cast projection failure reproduces on unchanged v86 and remains separate. Mission traversal traits are metadata, without fabricated check call sites.

## Next

Extend the same player-confirmed tactical selector to Gamae and Seki as a compatible batch: use their locked rescue/pull/bind/poison/advance kits and existing legal preview, avoiding repeated control on already-disabled targets. Test shared cooldowns, actual formation, delivery defenses and one payment/turn. Full autonomous combat is a separate feature requiring clear player opt-in behavior.

Archived prior handoff exactly as `docs/START_NEXT_CHAT-through-v88.md`. Save the v89 changed-files/evidence package to Dawn Village - Game Planning. Preserve all prior archives and workbook rules.
