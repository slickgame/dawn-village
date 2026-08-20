# M4.2B — Acceptance Criteria

## 1. Relationship snapshot
- Combat can start from a run containing M4.2A directional relationships.
- Each allied combatant receives the relationship combat snapshot needed by M4.2B.
- Enemy actors do not receive player-squad relationship effects.
- Raw relationship numbers are not newly exposed in the battle UI.

## 2. Existing combat regression
- Target-first controls still work.
- Action-first controls still work.
- Hand-sign casting still works.
- Proficiency failure / Chakra instability still work.
- Items still work.
- Tactics still work.
- Mission HP / Chakra / projectile / item persistence still works.
- Routine and dangerous mission combat still route back to their correct mission state.

## 3. Command Confidence
Use a Genin with a stronger Genin → Jonin relationship.

- Normal personality impulses can still occur.
- When an impulse would occur, the relationship can sometimes suppress it.
- A successful suppression executes the originally selected command instead.
- The battle log clearly says `COMMAND CONFIDENCE`.
- Low-trust relationships do not receive the same suppression rate.
- High friction reduces the command-confidence benefit.

## 4. Rivalry Inspiration
Use a directional pair with meaningful rivalry + respect.

- Have the observed Genin land a decisive hit or knockout.
- The observing rival can receive `RIVALRY INSPIRATION`.
- The battle log names both Genin.
- The observing Genin's next enemy-target attack receives the intended accuracy bonus.
- The temporary effect is consumed after that action.
- The bonus does not permanently modify the Genin's technique definition or attributes.

## 5. Competitive Overreach
Use a Competitive / Proud / Ambitious Genin under Rivalry Inspiration or a Genin with high relationship friction.

- Overreach remains occasional rather than constant.
- When it triggers, the selected command is replaced with a stronger usable enemy-target action.
- The battle log clearly says `COMPETITIVE OVERREACH` and identifies the move chosen.
- If no different stronger usable attack exists, no fake overreach is produced.

## 6. Trusted Follow-Up
Use a pair with high directional trust + familiarity but without rivalry dominating the response.

- A decisive attack by the trusted teammate can produce `TRUSTED FOLLOW-UP`.
- The next attack receives the smaller accuracy / Resolve benefit.
- The effect is consumed after the next action.
- It does not become a free extra attack.

## 7. Protective Instinct
- Damage a Genin from above 35% HP to at or below 35% HP.
- A trusted or naturally Protective / Loyal teammate can receive `PROTECTIVE INSTINCT`.
- A knockout can also trigger the reaction.
- The log identifies the endangered teammate.
- The reaction does not automatically force the protector to use Protect.
- If the protector chooses another action, the temporary instinct is consumed / expires normally.

## 8. Relationship-aware Protect
Compare Protect with a weak relationship and with a strong relationship.

- Baseline Protect still provides the original cover behavior.
- High trust / familiarity can show an enhanced cover description.
- Protective Instinct can improve Protect specifically toward its endangered teammate.
- Enhanced Protect reduces the covered clean hit more than baseline Protect.
- The enhanced portion is consumed with the covered hit.
- It does not permanently reduce all future damage to that target.

## 9. Delayed casting + temporary effects
- Trigger Rivalry Inspiration or Trusted Follow-Up on a Genin with a delayed jutsu.
- Commit the delayed jutsu while the relationship effect is active.
- The temporary effect is consumed at commitment.
- The committed cast still carries the intended relationship-adjusted accuracy when it later resolves.
- Hand-sign delay / interruption behavior remains unchanged.

## 10. Mission relationship memory
Complete a mission combat containing at least one M4.2B reaction.

- Combat telemetry contains the reaction event.
- The run relationship graph receives the corresponding lightweight memory once combat completes.
- Open Squad Bonds and confirm the new event can appear in recent memory.
- Reprocessing the same combat report does not duplicate the relationship growth.
- Standalone Combat Test does not persist M4.2B reaction memories.

## 11. Directionality
- A → B relationship strength governs A's reaction toward B.
- B → A can produce a different result.
- Improving one direction does not silently make the reverse direction identical.

## 12. Balance boundary
- M4.2B does not add flat relationship damage multipliers.
- Rivalry is useful but can carry overreach risk.
- Trust is safer / more reliable but gives smaller offensive spikes.
- Relationships do not overwhelm jutsu proficiency, attributes, equipment, or elemental matchups.

## Pass condition
M4.2B is accepted when relationship reactions are visible, directional, modest, and understandable; Protect and command behavior react to relationships without breaking the existing combat timeline; and completed mission combat writes reaction memories exactly once.
