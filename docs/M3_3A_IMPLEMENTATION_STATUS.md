# M3.3A — Combat Telemetry + Persistent Growth Writeback

Status: **implemented; focused playtest pending**.

## What now persists after a completed encounter

- one battle result (Victory or Defeat), guarded by a unique report id so the result cannot be applied twice;
- participation/combat-record totals for the player Jonin and all three Genin;
- actual allied Fight-technique uses rather than only the originally requested command;
- personality-overridden technique use, when a Genin acts on instinct;
- item-use and Tactics-use telemetry as separate categories;
- allied projectile expenditure as telemetry;
- ally KO state at encounter end as a combat-record statistic;
- related-technique discovery checks driven by real battle use counts;
- recent combat-growth summaries on `run.combatGrowth`.

Existing `recordStudentTechniqueUse` / `recordJoninTechniqueUse` are now the writeback destination, so repeated real combat use can increment the same usage counters already used by related-technique discovery rules.

## Intentionally still sandbox-only

The following are **not** written back yet:

- HP or Chakra depletion;
- injuries;
- permanent death;
- actual field-item stock depletion;
- actual armory/projectile stock reconciliation;
- enemy damage state.

Projectile and item expenditure are measured so later mission persistence has the data it needs, but the current milestone does not remove those resources from the long-term run.

## Writeback boundary

Growth is committed only after the encounter reaches Victory or Defeat. Closing an unfinished combat does not grant technique uses or combat growth. Replaying and completing a second encounter creates a new report and can award growth again.

## Player-facing confirmation

The result screen now displays a Combat Growth Recorded summary containing technique-use count, item/tactic usage, projectile telemetry, and any related-technique insight triggered by the encounter.

## Next milestone

M3.3B should implement **jutsu proficiency** on top of these persistent use counts: reliability, Chakra-efficiency variance, execution/hand-sign speed, and readable mastery tiers can now advance from real field experience rather than temporary sandbox state.
