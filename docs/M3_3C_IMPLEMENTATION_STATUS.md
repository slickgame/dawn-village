# M3.3C — Implementation Status

Status: **first playable implementation complete; focused hands-on verification required.**

Implemented on `feature/m3-3c-hand-sign-timeline`:

- Central hand-sign requirement registry with zero-sign and variable-length techniques.
- Persistent `handSignSpeed` state for the player Jonin and each Genin; current baseline is derived/initialized once and can be trained by later systems.
- Technique proficiency reduces effective hand-sign burden for that specific jutsu.
- Deterministic initiative ordering for the prototype action timeline so projected cast markers remain readable and repeatable.
- Action Timeline UI that can show normal actor opportunities plus pending / projected jutsu execution markers.
- Delayed casts reserve Chakra, end the caster's turn, lock that character out of normal commands, and execute automatically after the required number of timeline action slots.
- Pre-commit Interruption Risk warning whenever at least one enemy is projected to act before the selected jutsu completes.
- No voluntary cancellation after Continue Casting.
- Damage-triggered interruption checks using damage severity, Resolve, Control, technique proficiency, rank/complexity, and disruption state.
- KO automatically interrupts casting.
- Interrupted casts lose all sign progress, refund part of reserved Chakra, waste part of it, and receive a partial action-order recovery insertion.
- Protect / Smoke / other damage mitigation naturally helps casting because interruption uses damage actually received.
- Single-target casts retain the committed target; invalid targets do not silently retarget.
- Enemies use the same pending-cast / interruption timeline model and expose CASTING state to the player.
- M3.3B execution-failure and Chakra-instability rolls are retained. For delayed jutsu, a pre-rolled execution failure happens after the signs complete.
- M3.3A technique telemetry still counts the cast attempt at commitment, including interrupted attempts.

Prototype balance values intentionally remain adjustable:

- hand-sign counts per technique,
- signs-to-timeline-step conversion,
- interruption probability formula,
- interrupted-Chakra waste/refund,
- partial turn-gauge recovery,
- the 25% invalid-target Chakra refund.

Still deferred:

- dedicated Hand Sign Speed training UI / drills,
- hand-sign-specific traits and one-handed casting,
- action-speed costs beyond the current deterministic initiative cycle,
- mobile casting,
- partial sign-progress retention abilities,
- concealed enemy casting / sensory counters,
- multi-character combination jutsu.

Focused verification checklist: `docs/M3_3C_ACCEPTANCE.md`.
