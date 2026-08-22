# Playtest Cleanup Pass 3 — Mid-Combat Autosave / Resume

The cumulative playtest exposed a practical persistence problem: leaving or reloading during a fight could force the encounter to restart from the beginning even though the surrounding mission run was saved.

This pass adds a separate, versioned combat checkpoint in local storage.

## What is checkpointed

After combat telemetry is initialized, every stable in-progress battle update stores:

- the full combat state (HP, Chakra, statuses, guarding, casts, action timeline position, supplies, inventory, logs, relationship combat effects, enemy state)
- combat telemetry accumulated so far, so resuming does not discard earlier technique/item/tactic use records
- a timestamp
- a deterministic identity tying the checkpoint to the correct run and encounter

## Checkpoint identity

Mission combat uses:

`mission:<run seed>:<mission id>:<encounter id>`

Standalone Combat Test uses:

`sandbox:<run seed>:day-<village day>`

A checkpoint is restored only when its identity matches the combat the player is opening. Old checkpoints therefore do not silently leak into a different mission, a different encounter, a different run, or a later standalone test day.

## Resume behavior

Opening the same active mission encounter (or the same standalone combat test for that run/day) restores the last checkpoint instead of calling `restartCombat`.

The combat header adds `AUTOSAVE RESTORED` when a saved battle was resumed.

Closing an unfinished fight does **not** delete its checkpoint. Finishing a fight does: the normal combat report is applied/persisted first, then the completed checkpoint is cleared so the player cannot accidentally resume a battle that already paid out growth or mission consequences.

Replay Encounter in the standalone sandbox clears the previous checkpoint before creating the replacement encounter; the new fight then begins checkpointing normally.

## Storage separation

The existing run save remains `dawn-village-m1-save`.

Combat checkpoints use a separate key:

`dawn-village-m3-combat-checkpoint`

This keeps a potentially larger battle snapshot out of the core run save and makes stale checkpoint cleanup independent from ordinary squad/mission persistence.

## Boundary / future save UI

This pass is the reliability layer, not the final save menu. A later UX pass can expose explicit Save / Load / Discard Checkpoint controls, save-slot metadata, and a Resume Battle button on the village screen. The important underlying behavior now exists: an in-progress battle can be serialized with its telemetry and restored without rerolling/restarting the encounter.

No assistant-side local build pass is claimed while hands-on testing is intentionally paused.
