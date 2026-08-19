# M3 Playtest Backlog

Status: **Deferred for one larger playtest session.**

This document is the running checklist for combat-related things that still need hands-on testing. New M3.x work should add its test questions here so we do not lose track while development continues.

## M3.0 — Core Combat Sandbox

### Readability and control
- [ ] Is action -> target -> result readable without explanation?
- [ ] Does direct control of the Jonin + 3 Genin feel manageable?
- [ ] Are turns too slow, too fast, or about right?
- [ ] Are HP and Chakra values easy to understand at a glance?
- [ ] Is the battle log useful, or too text-heavy?
- [ ] Does the turn order make upcoming actions easy to anticipate?

### Combat feel
- [ ] Does Guard feel useful enough to spend a turn on?
- [ ] Does Genjutsu/disruption feel meaningfully different from raw damage?
- [ ] Do Ninja Tools feel distinct enough from ordinary attacks?
- [ ] Do the three Genin feel mechanically different enough from one another?
- [ ] Does the occasional personality override feel interesting rather than irritating?
- [ ] Are enemy Scout / Bruiser / Trickster roles distinct enough in practice?

### Presentation
- [ ] Do the curated Genin battle-side assets feel like the correct long-term direction?
- [ ] Does the battlefield remain readable once characters change poses for attacks, hits, and KO states?
- [ ] Does the Jonin + 3 Genin formation feel visually correct and balanced?

## M3.1 — Command Navigation + Action Preview

### Main menu flow
- [ ] Do **Fight / Items / Tactics** feel like the right top-level combat commands?
- [ ] Does selecting **Fight** and then a category feel fast enough?
- [ ] Do **Basic / Jutsu / Tools / Defense** make sense as Fight sub-tabs?
- [ ] Is Guard best kept under Fight > Defense, moved to Tactics, or available in both?
- [ ] Are Items and Tactics easy to understand even while still lightly populated?

### Targeting flow
- [ ] Choose an action, then tap/click an enemy once: does previewing the target feel obvious?
- [ ] Tap/click the same enemy a second time: does confirming the action this way feel natural?
- [ ] Tap/click a different enemy after previewing: does switching the prospective target work intuitively?
- [ ] Is it always clear which enemy is currently being previewed?
- [ ] Does two-tap targeting work equally well with mouse and touch?

### Action Preview
- [ ] Is the Action Preview useful without feeling overloaded?
- [ ] Is estimated damage range understandable?
- [ ] Is hit chance understandable and believable?
- [ ] Is debuff/status chance useful when shown?
- [ ] Is Chakra cost visible enough before committing?
- [ ] Does the preview update correctly when changing actions or targets?
- [ ] Are preview estimates close enough to actual resolved results to feel trustworthy?

### Navigation and HUD
- [ ] Does the compact turn-order strip improve planning?
- [ ] Is the collapsible battle log useful?
- [ ] Does the active-unit portrait/status block contain the right amount of information?
- [ ] Does the bottom command drawer use screen space efficiently?
- [ ] Is the menu still readable at smaller desktop/laptop resolutions?

### Prototype mechanics introduced in M3.1
- [ ] Does real hit chance improve combat or add frustrating misses?
- [ ] Does **Wait** have a useful tactical purpose as a Chakra-recovery action?
- [ ] Are prototype labels such as Strike, Chakra Burst, Shadow Feint, Ninja Tool, Guard, and Wait understandable?

## Design Lock Verification

During the larger playtest, confirm that implementation still matches the approved M3 visual/UX direction:

- [ ] Exactly one Jonin + three Genin on the player's side.
- [ ] Jonin centered slightly forward of the Genin formation.
- [ ] Enemies presented across the opposite side of the field.
- [ ] Turn order remains visible near the top.
- [ ] Battle log remains collapsible on the right.
- [ ] Fight / Items / Tactics remain the primary bottom commands unless playtesting gives us a reason to change them.
- [ ] No permanent Confirm Target button; target confirmation remains direct character interaction.
- [ ] Bottom-right information space is reserved for Action Preview / contextual combat information.

## Deferred Scope — Do Not Judge Yet

These are intentionally **not** ready for final evaluation in M3.1:

- Persistent injuries or death.
- XP / progression rewards from battle.
- Mission-state writeback.
- Final balance numbers.
- Full roster of learned jutsu.
- Final enemy art.
- Final Jonin art.
- Final battlefield presentation and animation polish.

## Future M3.x Additions

Add new test items below this heading as features are built. The goal is to perform one larger cumulative combat playtest rather than interrupt development after every small milestone.
