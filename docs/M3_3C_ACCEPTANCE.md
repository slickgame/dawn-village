# M3.3C — Hand Signs & Cast Timeline Acceptance

## Build / launch
- [ ] `npm run build` succeeds.
- [ ] Combat Test opens without a runtime error.
- [ ] Existing Fight / Items / Tactics targeting UX remains intact.

## Hand-sign metadata
- [ ] Zero-sign actions such as Straight Punch / ordinary weapon attacks still resolve immediately.
- [ ] Jutsu show a Hand Signs value in Move Details / Action Preview.
- [ ] Different jutsu can have different hand-sign counts and cast burdens.
- [ ] Active-unit HUD shows Hand Sign Speed.
- [ ] Hand Sign Speed is hydrated into the saved Jonin / Genin development state.

## Timeline preview
- [ ] Turn Order is presented as an Action Timeline.
- [ ] Selecting a delayed jutsu adds a projected cast-execution marker.
- [ ] The marker appears after the correct number of intervening action slots.
- [ ] Switching between jutsu updates the projected execution marker without consuming the turn.
- [ ] Existing pending casts remain visible while another character is acting.

## Pre-commit warning
- [ ] If no enemy acts before completion, the jutsu can be committed without an interruption warning.
- [ ] If one or more enemies act first, an Interruption Risk modal appears before commitment.
- [ ] The warning names the enemies expected to act first.
- [ ] Cancel closes the warning and spends no turn / Chakra.
- [ ] Continue commits the cast.
- [ ] Once casting starts there is no voluntary cancellation action.

## Casting state / Chakra reservation
- [ ] Committing a delayed jutsu ends the caster's current turn immediately.
- [ ] The caster is visibly marked CASTING.
- [ ] The battlefield card shows the pending jutsu and remaining timeline steps.
- [ ] Required Chakra is reserved at cast start and the reserved amount is shown.
- [ ] A casting character does not receive Fight / Items / Tactics menus while still committed.
- [ ] The jutsu executes automatically when its marker is reached.
- [ ] Successful execution does not charge the reserved Chakra a second time.

## Interruption
- [ ] Taking damage while casting triggers an interruption check rather than automatic failure on every hit.
- [ ] Small hits can be cast through.
- [ ] Heavy hits are meaningfully more likely to interrupt.
- [ ] KO always interrupts a pending cast.
- [ ] Protect / Guard-style damage reduction indirectly improves cast survival by reducing received damage.
- [ ] On interruption the pending cast is removed.
- [ ] Some reserved Chakra is refunded and some is lost.
- [ ] The combat log states the refund / loss.
- [ ] The interrupted caster receives a partial turn-gauge recovery instead of always waiting a full fresh cycle.

## Target commitment
- [ ] Single-target jutsu remain committed to the chosen target while casting.
- [ ] The cast does not silently retarget if the original target becomes invalid.
- [ ] Prototype invalid-target behavior dissipates the jutsu and grants only a small Chakra refund.

## Enemy parity
- [ ] Enemies can begin delayed hand-sign casts under the same timeline rules.
- [ ] Enemy CASTING state and pending execution marker are visible.
- [ ] Player attacks can interrupt enemy casts.
- [ ] Enemy attacks can interrupt allied casts.

## Proficiency integration
- [ ] M3.3B proficiency still appears for eligible jutsu.
- [ ] Higher jutsu proficiency contributes to shorter effective hand-sign burden.
- [ ] Proficiency still affects execution failure / Chakra instability.
- [ ] A proficiency failure on a delayed jutsu occurs after signs complete and still consumes the reserved Chakra.
- [ ] Personality overrides use the actually selected impulse jutsu's own cast/proficiency profile.

## Persistence / telemetry regression
- [ ] Starting a hand-sign jutsu counts as a field attempt for technique-use writeback even if later interrupted.
- [ ] Completed combat still records M3.3A growth exactly once.
- [ ] Bingo Book persistence remains intact.
- [ ] HP / injuries / death / actual long-term item and projectile depletion remain sandbox-only.
