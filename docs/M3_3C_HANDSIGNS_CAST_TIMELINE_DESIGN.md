# M3.3C — Hand Signs & Cast Timeline Design Lock

## Goal
Replace immediate-resolution jutsu casting with a timeline-based system where techniques that require hand signs take time to execute, can be interrupted, and visibly telegraph their execution point in turn order.

This system exists to balance powerful jutsu with buildup time, create counterplay, and make Hand Sign Speed a meaningful trainable ninja skill.

## Core flow
1. A character receives an actionable turn.
2. The player selects a jutsu.
3. Action Preview shows the jutsu's hand-sign requirement, expected cast duration, and projected execution point on the timeline.
4. If the jutsu would finish after one or more enemy actions, the UI displays an Interruption Risk warning before commitment.
5. On confirmation, the character begins forming hand signs and their current turn ends immediately.
6. The caster cannot choose Guard, Items, movement, another jutsu, or another action while casting.
7. When the cast-completion marker reaches the front of the timeline, the jutsu resolves automatically. This execution is the resolution of the previously committed action, not a second player turn.
8. After successful execution, the caster begins building toward their next normal action opportunity.

## No voluntary cancellation
Once a player commits a hand-sign jutsu, the cast cannot be voluntarily cancelled.

The player receives the risk warning before commitment and must choose Continue or Cancel at that point. After Continue, the character is committed until the cast executes or is interrupted by combat.

## Technique hand-sign requirements
Each technique receives explicit hand-sign metadata. Some actions require no hand signs at all.

Examples of intended ranges, subject to later balance:
- Straight Punch / ordinary weapon attacks: 0 signs
- very simple Academy/utility techniques: 1–2 signs
- ordinary D-rank elemental attacks: roughly 3–6 signs
- more complex or powerful jutsu: longer sequences
- especially powerful high-rank techniques may require very long sequences unless heavily mastered

Hand-sign count is a property of the technique. Cast duration is a function of that requirement and the caster's skill.

## Hand Sign Speed
Hand Sign Speed is a trainable character skill separate from individual jutsu proficiency.

Hand Sign Speed improves casting speed across all techniques that require signs.

Individual jutsu proficiency also improves effective execution efficiency for that specific technique. A ninja may therefore be generally fast at forming signs while still being awkward with one newly learned technique.

Relevant existing systems such as Control, discipline aptitude, natural affinity, and technique proficiency may influence Hand Sign Speed growth or technique-specific effective cast duration, but they do not replace the dedicated skill.

## Timeline / turn-bar model
The current discrete initiative strip must evolve into an action timeline / turn gauge.

The timeline must be able to display both:
- normal character action opportunities
- pending jutsu execution markers

Example:
`Kaori [casting Fireball] -> Scout -> Noel -> Bruiser -> [Fireball executes] -> Rika`

The UI should preview this projected ordering before the player confirms the jutsu.

Zero-hand-sign actions resolve on the character's current action opportunity using the normal two-step confirmation model.

## Interruption risk warning
If a proposed cast would complete only after at least one living enemy receives an action opportunity, confirmation must show a warning such as:

**Interruption Risk**
Fireball will finish after Roadside Bruiser acts.
If Kaori is struck while forming hand signs, the technique may be interrupted.

`Continue` / `Cancel`

Cancel here means cancel the uncommitted selection. It is not a voluntary cancellation after casting begins.

## Interruption checks
Taking damage while forming hand signs can interrupt the jutsu, but interruption is not automatic from every hit.

The interruption check should consider:
- damage severity relative to the caster's HP
- Resolve
- Control
- individual jutsu proficiency
- technique rank / complexity
- possibly guarding/protection or future concentration traits
- future special effects such as stagger, knockback, silence, paralysis, or hand injury

Small hits should be easier for skilled ninjas to cast through. Heavy hits and disruption-focused techniques should be much more dangerous to a caster.

Some future effects may cause automatic interruption regardless of the normal check.

## Interrupted casts
Default behavior:
- normal casts lose all hand-sign progress when interrupted
- the pending execution marker is removed
- some Chakra may be lost based on proficiency / how far the cast progressed
- the character may receive a partial refund of turn gauge rather than being reset to the slowest possible next action

Partial-progress preservation is reserved for future mastery traits, rare techniques, or special abilities rather than being the default.

### Turn-gauge refund direction
The initial implementation should give an interrupted caster some recovery credit based on how much of the cast had already been completed, with a conservative cap so interruption remains meaningful.

Exact numbers are balance values and should be tested rather than hard-locked in this document.

## Chakra reservation
Use a hybrid reservation model:
- required Chakra is reserved when the cast begins, preventing the character from committing more Chakra than they actually have
- Chakra is fully consumed when the jutsu successfully executes
- an interruption wastes only a portion of the reserved Chakra rather than automatically consuming the full cost
- proficiency can reduce the amount wasted on interruption
- existing proficiency-based Chakra instability may modify the reserved amount when casting begins

Reserved Chakra should be visually distinguishable from freely available Chakra in the HUD eventually.

## Action lock while casting
Once casting begins, that character has no normal turn menu until the cast resolves or is interrupted.

Therefore there is no separate question of using Guard, an Item, movement, or another technique during the cast: the character's action has already been committed and their turn ended.

Future special techniques may explicitly allow mobile casting or simultaneous actions, but those are exceptions.

## Enemy parity
Enemies use the same casting system as the player squad.

Enemy pending jutsu should be visible on the timeline so players can recognize dangerous buildup and decide whether to disrupt the caster, defend the likely target, or race the cast with another action.

This creates meaningful roles for:
- fast Taijutsu / weapon users as caster disruptors
- Protect as caster defense
- Smoke / concealment as interruption-risk mitigation
- Genjutsu and status effects as anti-caster tools
- future sensory abilities for reading or concealing enemy casts

## Target commitment
The intended baseline is that a target is selected when the cast begins and remains associated with the pending cast.

If that target becomes invalid before execution (for example, is knocked out), the final behavior needs implementation-level handling. Preferred direction is to avoid silently retargeting a committed single-target jutsu unless a technique explicitly supports retargeting.

## Relationship to proficiency
M3.3B proficiency becomes one input to casting rather than merely displaying `Slow / Standard / Fast` hand signs.

Higher individual technique proficiency can:
- reduce effective cast delay for that jutsu
- improve interruption resistance
- reduce failed-execution chance
- reduce Chakra instability and interruption waste
- eventually allow shortened / optimized sign sequences at very high mastery

Hand Sign Speed remains the general skill shared across jutsu.

## No large raw-damage mastery bonus
The design still prefers mastery to improve execution quality, speed, efficiency, and reliability rather than creating huge direct damage multipliers.

## Required UI changes
- Turn Order becomes a projected action timeline.
- Action Preview shows hand-sign count / cast burden and projected execution point.
- Pending casts have visible timeline markers.
- Casting characters visibly show `CASTING: <jutsu>`.
- Interruption-risk warning appears before committing dangerous casts.
- Reserved Chakra eventually needs HUD treatment.
- Battle log records cast start, interruption, Chakra loss/refund consequences, and successful execution.

## Next implementation order
1. Replace/rework initiative order into deterministic action timeline / turn-gauge data.
2. Add technique hand-sign metadata and character Hand Sign Speed.
3. Add cast preview projection without changing resolution yet.
4. Add pending casts and automatic execution markers.
5. Add pre-commit Interruption Risk warning.
6. Add damage-triggered interruption checks, cast loss, Chakra waste, and turn-gauge refund.
7. Apply the same system to enemies.
8. Reconnect proficiency values to cast duration / interruption resistance.

## Deferred
- voluntary cancellation after casting begins (explicitly not allowed)
- mobile casting
- simultaneous defense while casting
- partial sign-progress retention as a normal rule
- multi-character combination jutsu
- seals requiring two hands vs one hand
- hand injury / arm status
- hidden casting / concealed enemy jutsu
- advanced traits that allow signless or one-handed casting
