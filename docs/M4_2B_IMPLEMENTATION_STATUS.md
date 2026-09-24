# M4.2B — Combat Assists + Emotional Reactions

## Status
Implemented on `feature/m4-2b-combat-reactions`.

Hands-on validation remains deferred to the cumulative playtest. No local build pass is claimed from the assistant environment.

## Goal
M4.2A made relationships persistent and directional. M4.2B makes those relationships affect combat without turning bonds into a flat friendship damage bonus.

The relationship layer intentionally sits around the validated M3.3C timeline rather than replacing it. The planned M3.4 continuous action-gauge rewrite remains blocked until cumulative validation.

## Relationship combat snapshot
At combat creation, each allied combatant receives a private combat snapshot of relevant directional relationships.

For Genin this includes:
- Genin → Player Jonin working trust / respect / friction,
- Genin → each teammate trust / respect / rivalry / friction / familiarity.

Raw values remain internal. Combat communicates effects through named reactions and logs.

## Command Confidence
The existing personality-override system remains intact, but Genin → Jonin relationship quality can now matter.

When the normal impulse system would override the selected action:
- stronger trust / respect toward the Jonin can allow the Genin to check the impulse,
- high friction reduces that chance,
- a successful check reruns the committed original command and records `COMMAND CONFIDENCE` in the battle log.

This is not absolute obedience. Even a trusted student can still act on instinct.

## Rivalry Inspiration
A Genin can inspire a rival by landing a decisive hit or knockout.

Requirements are directional:
- the observing Genin needs meaningful rivalry,
- and enough respect for the other student's success to matter.

Effect on the observer's next action:
- +5 attack accuracy,
- +6 Resolve during execution,
- consumed after that action.

For Competitive / Proud / Ambitious Genin, the same burst can carry a small additional risk of **Competitive Overreach**: abandoning the selected move for a stronger available attack.

This keeps rivalry useful but not strictly superior to trust.

## Trusted Follow-Up
If rivalry does not dominate the relationship, high trust + familiarity can produce a calmer follow-up reaction after a teammate creates a major opening.

Effect on the observer's next action:
- +3 attack accuracy,
- +3 Resolve during execution,
- consumed after that action.

This is deliberately smaller and safer than Rivalry Inspiration.

Formal paired / simultaneous attacks are reserved for M4.2C.

## Protective Instinct
When a Genin crosses below roughly 35% HP or is knocked out, trusted teammates can react.

A Genin qualifies through:
- meaningful directional trust toward the endangered teammate,
- or a naturally Protective / Loyal visible core trait.

The reaction:
- grants temporary Resolve,
- identifies the endangered teammate,
- makes **Protect** stronger if used on that teammate on the next action.

The player still chooses the action. The relationship does not automatically seize control and force Protect.

## Relationship-aware Protect
Protect is now relationship-sensitive.

Baseline Protect retains the existing 50% damage behavior.

High trust / familiarity can improve the next clean-hit reduction beyond baseline. Protective Instinct can strengthen it further. The preview labels enhanced cover as Familiar Cover, Trusted Cover, Instinctive Trusted Cover, or Protective Instinct.

The enhanced portion is applied by the relationship wrapper after the normal combat engine resolves the guarded hit, preserving the existing M3 damage engine.

## Relationship strain / overreach
High Genin → Jonin friction can add a small extra chance for the Genin to abandon the requested move for a stronger attack.

Rivalry Inspiration can add a second small overreach pressure for Competitive / Proud / Ambitious Genin.

The event is logged as `COMPETITIVE OVERREACH` and is intentionally bounded; relationship reactions should not make the player lose control constantly.

## Accuracy implementation
Relationship accuracy bonuses are temporary action-execution modifiers.

They modify the action's accuracy basis for preview and resolution, then restore the actor's persistent action definitions immediately afterward.

They do not permanently edit:
- attributes,
- learned techniques,
- proficiency,
- equipment,
- or damage formulas.

## Delayed jutsu
If an inspired Genin commits a delayed hand-sign jutsu, the accuracy-adjusted rolled action is stored in the existing cast snapshot. The temporary relationship effect is then consumed at commitment, while the committed cast retains the intended execution profile.

## Relationship reaction memory
Completed **mission combat** telemetry now includes relationship reaction events.

Meaningful events can lightly reinforce the directional relationship graph:
- Rivalry Inspiration → small respect / rivalry / familiarity reinforcement,
- Trusted Follow-Up → small trust / familiarity reinforcement,
- Protective Instinct → small trust / familiarity reinforcement,
- Trusted Cover → stronger trust / respect reinforcement,
- Command Confidence → small mentor-trust reinforcement,
- Relationship Overreach → small friction / rivalry reinforcement.

Standalone Combat Test remains non-persistent for these relationship memories.

Reaction-memory IDs are persisted through the same relationship applied-memory guard, preventing duplicate combat reports from growing the same relationship twice.

## Combat engine boundary
M4.2B adds `src/combatRelationships.js` as a wrapper around `combatTimeline.js`.

`combat.js` now routes ordinary combat through that layer, and `missionCombat.js` creates / advances mission battles through it as well.

The existing hand-sign, proficiency, targeting, resource, and mission-combat engines remain underneath it.

## Deliberate boundaries
M4.2B does **not** add:
- direct relationship damage multipliers,
- automatic free attacks,
- simultaneous attacks,
- named combo jutsu,
- combo training,
- combo proficiency,
- permanent death / injury,
- continuous action gauge.

Those coordinated-technique mechanics belong to M4.2C, while the action-gauge rewrite remains M3.4 after cumulative testing.
