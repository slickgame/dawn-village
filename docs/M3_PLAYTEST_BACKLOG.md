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
- [ ] Do the dynamic Fight categories (Taijutsu / Ninjutsu / Genjutsu / Weapon Arts / Medical / Special) feel clearer than a permanent Basic/Jutsu/Tools/Defense structure?
- [ ] Do only relevant Fight categories appear for the active ninja?
- [ ] Is Guard best kept under Tactics, or should some defensive techniques still appear in their natural Fight family?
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
- [ ] Are current prototype action labels understandable while the full technique database is still being built?

## M3.2A — Personal Genin Combat Loadouts

### Known techniques become real combat identity
- [ ] Each Genin's Fight list reflects that student's **Known Techniques**, plus only the universal/prototype field basics they are supposed to have.
- [ ] Two Genin with different Academy technique lists actually present different combat options.
- [ ] A Genin does not gain a Ninjutsu, Taijutsu, or Genjutsu move merely because their hidden aptitude is high; they must actually know the technique.
- [ ] Changing active fighters resets the drawer to a sensible category/action without carrying over a technique the next ninja does not know.
- [ ] The old permanent **Basic / Jutsu / Tools / Defense** tabs no longer appear.
- [ ] Fight tabs appear dynamically and in a predictable order: Taijutsu, Ninjutsu, Genjutsu, Weapon Arts, Medical, Special.
- [ ] A category disappears when the active ninja has no combat-usable techniques in it.
- [ ] **Transformation** remains on the student record but does not appear as a usable combat move yet.

### Prototype technique behavior
- [ ] **Straight Punch** works as a zero-Chakra Taijutsu fallback.
- [ ] **Chakra Focus** restores the intended amount of Chakra and feels meaningfully different from Wait.
- [ ] **Clone Technique / Minor Veil / Substitution** are clearly communicated as prototype defensive effects rather than final implementations.
- [ ] Taijutsu stance-breaking moves can apply **Off-Balance** at believable rates.
- [ ] Genjutsu moves can apply **Disrupted** at believable rates.
- [ ] Status labels shown on the battlefield match the effect that actually landed.
- [ ] Damage/hit/debuff estimates in Action Preview remain reasonably close to resolved results for the new personal techniques.

### Equipment-gated Weapon Arts
- [ ] The active-unit panel clearly shows currently equipped combat gear.
- [ ] The prototype standard kunai makes **Kunai Throw** available to field-ready Genin/Jonin.
- [ ] Weapon Arts display their exact required equipment in Move Details.
- [ ] A known weapon technique that lacks its required equipment is visibly disabled instead of disappearing or being silently usable.
- [ ] The disabled technique explains the missing equipment requirement.
- [ ] High weapon aptitude/proficiency never bypasses the physical equipment requirement.
- [ ] Personality overrides never select a weapon action the character cannot actually use.

### Enemy role loadouts
- [ ] Roadside Scout meaningfully prefers its kunai/Weapon Arts options.
- [ ] Roadside Bruiser meaningfully prefers heavy Taijutsu/Driving Strike behavior.
- [ ] Roadside Trickster meaningfully uses Genjutsu/Ninjutsu rather than behaving like a generic attacker.
- [ ] Enemy role differentiation remains readable without making their AI feel perfectly optimized.

### Deferred until equipment-management UI exists
These rules are already locked, but cannot be fully hands-on tested until the player can change equipment before combat.

- [ ] A ninja with **no sword equipped** cannot use Basic Slash or learned sword/Kenjutsu techniques.
- [ ] Equipping a compatible sword immediately enables eligible sword techniques.
- [ ] Unequipping the sword disables those actions without deleting the learned techniques.
- [ ] Kunai availability follows the eventual inventory/ammunition model when prototype infinite-use kunai is replaced.
- [ ] Staff, senbon, and other weapon-specific techniques follow the same equipment rule consistently.
- [ ] Action Preview incorporates the equipped weapon's eventual stats/effects.

## M3.2B — Elemental Affinity & Nature Techniques

### Elemental technique presentation
- [ ] Fire / Water / Wind / Earth / Lightning techniques remain under **Ninjutsu** rather than creating five extra permanent tabs.
- [ ] Move Details clearly shows the technique element and rank without cluttering the action list.
- [ ] The Jonin receives the small prototype technique package tied to the affinity chosen during creation.
- [ ] Nature-release utility moves (Cinder Veil, Flowing Guard, Gale Step, Earthen Guard, Flash Step) feel meaningfully different from simply adding more damage buttons.

### Affinity rules
- [ ] A confirmed matching natural affinity gives the intended modest power boost and Chakra-cost reduction.
- [ ] Untested Genin affinity is displayed as **Untested** and is not directly leaked by the command UI.
- [ ] Having a natural affinity does not automatically create a learned elemental technique.
- [ ] Knowing an elemental technique is not presented as proof that the same element is the ninja's natural affinity.

### Five-nature cycle
- [ ] Fire > Wind, Wind > Lightning, Lightning > Earth, Earth > Water, Water > Fire resolve correctly.
- [ ] Favorable elemental interactions feel noticeable at 1.25x without dominating every other combat decision.
- [ ] Unfavorable interactions feel noticeable at 0.80x without making the technique useless.
- [ ] Neutral element pairings remain neutral.
- [ ] Battle-log messages make an advantage/resistance understandable without revealing hidden enemy affinity by name.

### Action Preview and information discovery
- [ ] Before an enemy nature relationship is known, the damage estimate widens instead of exposing hidden affinity.
- [ ] After landing an elemental technique, the game remembers that attacking element's observed relationship to that specific enemy.
- [ ] Later previews show **Observed Advantage / Observed Resistance / Observed Neutral** correctly.
- [ ] Switching targets does not incorrectly carry elemental observations from one enemy to another.
- [ ] The wider unknown-element estimate still feels useful rather than too vague.
- [ ] Affinity synergy is labeled only when the player's affinity is actually confirmed.

### Fresh-squad/content note
- [ ] When nature-technique acquisition is connected to Genin generation/training, verify it does not make elemental jutsu too common among fresh Academy graduates.
- [ ] Verify a newly learned nature technique immediately appears in the correct personal Ninjutsu loadout without changing the top-level combat-menu architecture.

## M3.2C — Technique Instruction & Discovery

### Player Jonin teaching restriction
- [ ] **Technique Instruction** only lists techniques the player Jonin personally knows.
- [ ] A student cannot be directly taught a technique absent from `jonin.knownTechniques`.
- [ ] High aptitude, matching affinity, or repeated attempts never bypass the teacher-knowledge requirement.
- [ ] The training UI makes the restriction understandable rather than feeling like techniques are arbitrarily missing.
- [ ] Existing saves hydrate a sensible player-Jonin known-technique list from the Jonin's creation build.

### Progress-based learning
- [ ] One five-day instruction block normally produces partial progress rather than instant mastery.
- [ ] Continuing instruction resumes from the previous stored percentage.
- [ ] Reaching 100% adds the technique to **Known Techniques** exactly once.
- [ ] A newly learned combat technique automatically appears in the correct Fight category on that Genin's next combat loadout.
- [ ] Partial technique progress is visible in the Genin record without exposing hidden aptitude numbers.
- [ ] Learning speed feels meaningfully affected by fatigue, relevant aptitude, mentor expertise/style, and rank.

### Elemental instruction
- [ ] Matching natural affinity improves elemental learning speed.
- [ ] An **Untested** matching affinity can improve learning internally without the UI naming or confirming that affinity.
- [ ] Off-affinity elemental learning remains possible but noticeably harder.
- [ ] Fast progress alone does not formally mark an untested affinity as confirmed.

### Multiple learning sources
- [ ] Technique source history can distinguish **Jonin Instruction / NPC Mentor / Quest / Scroll / Self Discovery**.
- [ ] Generic progress grants from a future quest or scroll can advance the same technique without erasing Jonin-instruction progress.
- [ ] Multiple sources stack toward the same 100% learning threshold cleanly.

### Related-technique self-discovery
- [ ] Technique-use counters are stored separately for each technique.
- [ ] A related-technique breakthrough cannot occur before its minimum-use threshold.
- [ ] After the threshold, breakthroughs remain occasional rather than guaranteed every use.
- [ ] A breakthrough grants progress/insight rather than automatically mastering every related technique.
- [ ] The same source technique does not repeatedly 'discover' a technique after it is already learned.
- [ ] Prototype chains such as Projected Strike → Chakra Burst and nature starter → utility technique behave coherently.

### Deferred until persistent combat/mission writeback
- [ ] Actual battle uses increment Genin technique-use counters after combat resolves.
- [ ] Actual battle uses increment the player Jonin's technique-use counters.
- [ ] Mission/gameplay-condition discoveries can grant progress based on contextual achievements rather than only raw use count.
- [ ] Player-Jonin techniques learned from NPCs/quests/scrolls/self-discovery become usable in combat and then become eligible for squad instruction.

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

These are intentionally **not** ready for final evaluation in M3.2C:

- Persistent injuries or death.
- XP / progression rewards from battle.
- Mission-state writeback.
- Final balance numbers.
- Full roster of learned jutsu.
- NPC trainer/mentor characters and their quest chains.
- Scroll inventory/use UI.
- Persistent post-battle technique-use writeback.
- Player-Jonin technique-learning UI.
- Player equipment-management screen.
- Consumable/ammunition rules for kunai, senbon, tags, etc.
- Final enemy art.
- Final Jonin art.
- Final battlefield presentation and animation polish.

## Future M3.x Additions

Add new test items below this heading as features are built. The goal is to perform one larger cumulative combat playtest rather than interrupt development after every small milestone.
