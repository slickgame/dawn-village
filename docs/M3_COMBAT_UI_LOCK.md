# M3 Combat UI — Locked Direction

Approved visual/interaction direction as of 2026-08-19.

## Battlefield presentation

- Premium illustrated battlefield presentation rather than characters trapped inside large stat cards.
- One player Jonin + exactly three Genin. Never duplicate the Jonin in the formation.
- Jonin is the visual anchor/leader, centered toward the front of the player formation.
- Genin flank/recede behind the Jonin while remaining individually readable.
- Enemy group remains across the upper/far side of the encounter.
- Existing curated battle-character image libraries remain the runtime source of truth; presentation should adapt to those assets rather than requiring a complete new pose library for every UI revision.
- Future illustrated location backgrounds should follow the approved roadside concept: readable terrain, soft painterly detail, and enough visual quiet behind UI overlays.

## Persistent battle HUD

- Encounter title/rank/round in the upper-left.
- Compact turn-order strip near the top center.
- Collapsible battle log on the right.
- Unit HP/Chakra remain readable on the battlefield.
- Bottom-left active-unit portrait/status block.
- Bottom interaction area should stay dense but economical and should not require a dedicated confirmation column.

## Primary command navigation

Top-level commands are locked to:

1. **Fight**
2. **Items**
3. **Tactics**

`Other` is retired.

### Fight drawer

Fight uses an in-place tabbed drawer rather than replacing the battlefield with a full modal.

`Basic` is retired as a permanent category. Fight categories are dynamic and only appear when the current ninja has at least one usable technique in that family.

Primary combat families:

- **Taijutsu**
- **Ninjutsu**
- **Genjutsu**
- **Weapon Arts**
- **Medical**
- **Special**

More specialized classifications such as Kenjutsu, Bukijutsu, Juinjutsu, Fūinjutsu, Kinjutsu, Senjutsu, Dōjutsu, Summoning, Barrier Arts, Puppetry, and similar systems are primarily technique tags/sources rather than mandatory top-level tabs. A specialized discipline may be promoted to a visible tab later only when a character's move list is large enough to justify it.

The currently selected action shows a compact detail pane beside the learned-action list.

### Equipment-gated weapon actions

Weapon-based actions require compatible equipment to be equipped before they appear as usable combat actions.

Examples:

- **Kunai Throw / Kunai Slash** require an equipped or available kunai, depending on the eventual ammunition model.
- **Basic Slash / sword techniques** require an equipped sword/blade compatible with that technique.
- **Staff techniques** require an equipped staff.
- **Senbon techniques** require senbon access/equipment.
- Other Weapon Arts follow the same rule through explicit equipment requirements.

A ninja's proficiency or learned technique does **not** create the weapon from nothing. Knowing Kenjutsu without a sword means the sword technique is unavailable until a valid sword is equipped.

Zero-Chakra baseline attacks still live inside their natural combat family rather than a `Basic` tab. For example, a free Straight Punch is Taijutsu, while a free Basic Slash is Weapon Arts and remains equipment-gated.

### Items

Items uses the same lower interaction region and the same selection/targeting rules as Fight. Recovery items, chakra items, consumable ninja tools, and tactical field items can be previewed before commitment.

### Tactics

Tactics is the home for non-attack decisions such as Wait, Guard, Focus/Charge Chakra, Analyze, formation or squad commands, Protect/Assist, and eventually retreat/flee when mission rules allow it.

## Action Preview

The bottom-right region is reserved for **Action Preview** rather than a separate Confirm Target button.

For targeted actions it may show, based only on information the player reasonably knows:

- selected target
- estimated damage range
- chakra/resource cost
- hit chance
- debuff/status chance
- known status interactions
- later: likely KO, guard break, counter risk, elemental observations, or uncertainty indicators

Unknown information should remain unknown or be expressed as an estimate rather than exposing hidden generator truth.

Action Preview is the preview for the **command the player selected**. If a Genin personality override changes the resolved action, the UI must make that distinction clear rather than making the forecast look inaccurate.

## Target and command confirmation interaction

There is **no dedicated Confirm Target button**, and no combat action should fire on its first selection click.

The interaction model is deliberately symmetric: the player may choose the **action first** or the **target first**.

### Action first

1. Click/tap an action once to select it and show its details.
2. Click/tap a valid living target once to hold/preview that target.
3. Click/tap the same target again **or click/tap the already-selected action again** to commit.

### Target first

1. Click/tap any living battlefield character to hold that target before choosing an action.
2. Browse Fight categories, Items, or Tactics.
3. Selecting an action keeps the held target if that target is valid for the newly selected action.
4. If the held target is not valid for that action, the target is cleared rather than silently retargeted.
5. Once action + valid target are selected, click/tap either the same target or the already-selected action again to commit.

### Persistent targeting while comparing actions

A valid held target should remain selected while the player cycles through compatible actions. This allows, for example, selecting Roadside Scout once and then comparing Straight Punch, Wind Cutter, Kunai Throw, or Analyze without repeatedly reselecting the Scout.

Changing to an action with an incompatible target type clears the held target. Switching tabs or top-level command families without yet choosing a new action should not unnecessarily discard the held target.

### Self-target actions

Self-target actions do **not** execute immediately on first click.

- First click selects the self action and shows its details.
- Second click on the selected action commits it.
- Alternatively, the player may click the acting ninja as the target and confirm through the same target interaction.

This applies consistently to self jutsu and self Tactics such as Guard, Wait, and Charge Chakra.

### Battlefield focus

During an allied turn, living battlefield characters may be selected as a held target even before a command is chosen. Valid targets for the currently selected command receive stronger target affordance; an already-held target remains visibly distinct.

## M3 implementation boundary

The current sandbox validates command navigation, previewing, targeting persistence, equipment/items/tactics, and Bingo Book intelligence before combat becomes fully mission-persistent. The full illustrated battlefield composition can continue to be introduced incrementally without discarding this interaction model.
