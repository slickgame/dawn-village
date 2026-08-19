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

Initial subcategories:

- Basic
- Jutsu
- Tools
- Defense

The currently selected action shows a compact detail pane beside the learned-action list.

### Items

Items opens in the same lower interaction region. It will later contain recovery items, chakra items, consumable ninja tools, and mission utility items.

### Tactics

Tactics is the home for non-attack decisions such as Wait, situational Guard behavior, Inspect/Read, formation or squad commands, and eventually retreat/flee when mission rules allow it.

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

## Target confirmation interaction

There is **no dedicated Confirm Target button**.

For mouse/touch:

1. Choose an action.
2. Click/tap a living target once.
3. Action Preview updates for that target.
4. Click/tap the same target again to commit the action.
5. Clicking/tapping a different target changes the preview instead.

Self-targeted actions such as Wait/Guard may execute directly from the command drawer because no enemy target confirmation is needed.

## M3.1 implementation boundary

M3.1 should first prove the command-navigation and preview flow inside the existing combat sandbox. The full illustrated battlefield composition can be introduced incrementally after the interaction model is validated, without discarding the approved UI architecture.
