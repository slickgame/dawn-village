# M3 Targeting UX Cleanup — Status

## Implemented
- First click on Fight actions, Items, and Tactics is selection/inspection only; it no longer immediately spends the turn.
- Self-target actions such as Chakra Focus, Guard, Wait, Charge Chakra, and Substitution require confirmation by either clicking the selected command again or targeting the acting ninja.
- Any living battlefield character can be held as a target before an action is selected.
- A valid held target persists while cycling through compatible Fight actions, Items, Tactics, tabs, and top-level command families.
- Selecting a command with an incompatible target type clears the held target rather than silently retargeting.
- When action + valid target are both selected, the player can confirm by either clicking the same target again or clicking the selected action again.
- Battlefield target markers now say **TARGET** rather than implying an action has already been previewed.
- Active-unit HUD reports the currently held target.
- Non-projectile Action Preview no longer shows the generic projectile-consumption warning.
- Action Preview now explicitly notes that a Genin personality override may change the resolved action from the selected command.

## Interaction examples

### Target first
`Roadside Scout -> Wind Cutter -> Kunai Throw -> Straight Punch`

The Scout remains held throughout because all three actions can target that enemy. The player can compare previews without reselecting the Scout.

### Action first
`Wind Cutter -> Roadside Scout -> Roadside Scout again`

The first Scout click previews; the second commits. Alternatively, click Wind Cutter again after the Scout is held to commit.

### Self action
`Chakra Focus -> Chakra Focus again`

The first click shows details; the second commits. The player can alternatively select Chakra Focus and click the acting ninja through the battlefield interaction.

## Deliberately unchanged
- Damage formulas
- projectile/item consumption rules
- Genin personality override probability/behavior
- Bingo Book persistence
- equipment/loadout rules
- enemy AI

## Test
See `docs/M3_TARGETING_UX_PLAYTEST.md` for the focused regression checklist.
