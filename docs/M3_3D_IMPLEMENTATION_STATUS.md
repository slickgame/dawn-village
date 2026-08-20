# M3.3D — Technique Practice + Hand Sign Training

Status: **Implemented; hands-on verification deferred with the M3.3C timeline test.**

## What this milestone adds

### Advanced five-day mastery block
M3 now exposes a dedicated **Mastery Training** planner that advances the same run calendar by five days.

Each Genin can choose one of:
- Technique Practice
- Hand Sign Drills
- Rest & Recovery

The player Jonin chooses one of:
- Mentor Squad
- Technique Practice
- Hand Sign Drills

### Technique Practice
Technique Practice is only available for a jutsu the character already knows and that participates in the M3.3B proficiency system.

Practice writes to a new persistent per-technique `techniquePracticeXp` map rather than pretending the training session was a combat use.

M3.3B proficiency now uses both:
- real field-use count (`techniqueUsage`)
- weighted practice experience (`techniquePracticeXp`)

This preserves combat-use discovery thresholds while still allowing focused training to improve execution quality.

Practice gains consider:
- current proficiency / diminishing returns
- relevant hidden aptitude for Genin
- fatigue
- technique rank difficulty
- natural elemental affinity where relevant
- whether the active mentoring Jonin knows the same technique
- Jonin primary/secondary discipline and Mentor Style bonuses

High proficiency becomes progressively harder to improve through routine practice.

### Hand Sign Drills
Hand Sign Drills improve persistent general `handSignSpeed` rather than one specific jutsu.

Gain is influenced by:
- Control
- Agility
- Ninjutsu aptitude for Genin
- current Hand Sign Speed / diminishing returns
- fatigue
- active Jonin mentorship

The player Jonin can also sacrifice the active squad-mentor bonus for the block and train their own Hand Sign Speed.

### Mentor tradeoff
If the Jonin selects **Mentor Squad**, student mastery gains receive active correction bonuses.

If the Jonin selects personal Technique Practice or Hand Sign Drills, the Jonin improves personally but the squad does not receive that active-mentor bonus for the block.

### Persistence / calendar
Completing a Mastery Training block:
- advances `run.day` by 5
- increments the existing `trainingBlock`
- updates student fatigue / block counts
- persists practice experience and Hand Sign Speed
- records a compact mastery-training history

This intentionally shares chronology with the existing M2 five-day training system instead of creating a second independent clock.

## UI
A new **M3.3D Mastery Training** launcher opens the advanced planner.

The planner shows:
- current Hand Sign Speed
- current fatigue
- known proficiency-eligible jutsu
- current proficiency tier / score
- real field-use count
- accumulated practice experience
- before/after results when the block completes

## Scope boundaries
Still deferred:
- Casting Under Pressure as a dedicated training focus
- specialized one-handed seal training
- signless-casting traits
- NPC mentor / scroll proficiency training
- mastery breakthroughs requiring rare conditions
- merging the advanced mastery planner visually into the original M2 training page
- formal anti-grind encounter weighting beyond proficiency diminishing returns

## Important verification dependency
M3.3C changed the combat timeline and is still awaiting its deferred hands-on test. M3.3D should therefore be tested together with M3.3C before either is treated as fully validated.
