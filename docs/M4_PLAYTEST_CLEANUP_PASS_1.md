# M4 Playtest Cleanup — Pass 1

This branch is a stabilization pass created from the completed hands-on cumulative playtest rather than a new feature milestone.

## Included fixes

### Routine encounter readability
Routine encounter reveal, combat-ready, and victory cards now own explicit light-on-dark text colors instead of inheriting the Mission Board's dark text color. This addresses the nearly unreadable routine-contact screens seen during testing.

### Field warning reconciliation
The M4.1B field wrapper now:
- deduplicates repeated identical warning strings,
- stops adding new dangerous-escalation warnings after that hidden dangerous threat has already been resolved,
- removes a newly generated stale warning from the current field outcome/log when the dangerous threat was already cleared.

Warnings that genuinely preceded an escalation remain part of the mission record as historical intelligence.

### Suppression objective state awareness
Bandit Suppression objective choices now recognize when the expected routine mission opposition has already been cleared and swap to post-fight wording such as securing the position, covering straggler routes, and searching the defeated position. Objective result text is also rewritten so it no longer claims the confrontation is still about to begin.

A separate dangerous escalation does not incorrectly count as clearing the Bandit Suppression objective force.

### Relationship-memory deduplication
Repeated Genin field applications can still count separately as development evidence, but near-identical field relationship hooks are consolidated by directional pair/type instead of producing several duplicate relationship-memory cards in the same mission.

### Mission combat chrome
Mission combat now passes through a small presentation adapter around the existing validated CombatSandbox.
- The header is replaced with the actual mission encounter title and expected/dangerous context instead of `Roadside Interception / D-rank field test`.
- Mission victory/defeat copy now says HP, Chakra, items, and projectile stock carry back into the field mission.
- `Replay Encounter` is hidden for mission combat.
- `Return to Game` becomes `Return to Mission`.

Standalone Combat Test keeps its existing sandbox presentation and replay button.

### Viewport / scrolling cleanup
Desktop modal-style prototype screens are constrained to the visible viewport and use tighter spacing. Mission Board, Field Mission, Development Records, and Squad Bonds keep their important controls inside the modal frame, with long logs/memory lists using internal scrolling instead of forcing the entire browser page to become extremely tall.

## Still intentionally deferred

The following playtest findings are not part of Pass 1:
- weapon-art vs unarmed damage balance,
- combat revival / KO stabilization,
- autosave / save / load robustness,
- merging Mastery Training into the normal five-day training planner.

These are deeper combat/system changes and should be handled after the low-risk presentation/state fixes are validated.

## Validation target

Use an existing save if desired. Confirm:
1. routine encounter screens are readable,
2. a dangerous escalation warning is not repeatedly added after the dangerous encounter is cleared,
3. repeated identical warning text does not stack in the warning list,
4. a Bandit Suppression objective reached after its expected routine fight uses post-combat wording,
5. repeated Clone/scouting field applications do not create multiple identical relationship-memory cards,
6. mission combat shows mission-specific header/copy, hides Replay, and returns to the mission,
7. standalone Combat Test still shows the normal sandbox header and Replay button,
8. Mission Board / Field Mission / Development Records / Squad Bonds remain inside the desktop viewport with less page-level scrolling.
