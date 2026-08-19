# M3.3A — Combat Telemetry + Persistent Growth Writeback

## Goal
Connect the validated combat sandbox to persistent character growth without yet making HP loss, injuries, death, or consumable depletion permanent.

## Persistent now
- Completed battle count / victory / defeat telemetry.
- Participation for the player Jonin and all three Genin.
- Actual allied Fight-technique uses, including personality-overridden techniques rather than only the requested command.
- Item and Tactics usage telemetry.
- Ally projectile expenditure as telemetry.
- Ally KO/faint state at encounter end as telemetry only.
- Existing related-technique self-discovery checks now receive real recorded combat uses through `recordStudentTechniqueUse` / `recordJoninTechniqueUse`.
- Recent combat-growth summaries on the run.

## Still non-persistent
- HP/chakra depletion after leaving the sandbox.
- Injuries and permanent death.
- Actual armory/ammunition reconciliation.
- Actual field-item stock reconciliation.
- Enemy damage state.

## Writeback boundary
Growth writes back once when an encounter reaches Victory or Defeat. Closing an unfinished sandbox does not grant growth.

## Why this comes before proficiency
Jutsu proficiency needs trustworthy persistent use counts. M3.3A establishes those counters and the battle-result pipeline first; the next pass can safely make repeated use affect reliability, chakra efficiency, hand-sign time, and mastery.
