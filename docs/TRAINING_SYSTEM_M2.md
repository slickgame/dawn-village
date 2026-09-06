# Dawn Village — Training & Progression System Lock

Status: **M2 foundation locked for implementation**

## Core progression layers

1. **Attributes** — slow, broad physical/chakra growth.
2. **Proficiencies** — trainable combat and technique skills.
3. **Jutsu Mastery** — per-technique execution, efficiency, reliability, and power.
4. **Team Synergy** — squad-wide teamwork plus pair familiarity.
5. **Field Experience** — mission-earned progression that safe training cannot fully replace.

Overall level, if retained later, is a development/promotion indicator and must not directly multiply combat damage.

## Seven attributes

- **Vitality** — HP, endurance, recovery, injury/status resistance.
- **Strength** — heavy taijutsu, grappling, weapon force, guard breaking.
- **Agility** — initiative, movement, dodging, fast attacks.
- **Chakra** — chakra reserves and raw ninjutsu output.
- **Control** — chakra efficiency, precision, healing, complex technique stability.
- **Perception** — accuracy, reactions, counters, sensing, traps.
- **Resolve** — concentration, morale, genjutsu resistance, performance under pressure.

Combat actions should normally scale from multiple pieces: a primary attribute, a secondary attribute, relevant proficiency, and where applicable jutsu mastery.

## Core disciplines

- Ninjutsu
- Taijutsu
- Genjutsu

## Universal proficiencies

Initial M2 foundation:
- Hand Signs
- Guard
- Evasion

Additional weapon, element, medical, sensory, sealing, summoning, etc. proficiencies can layer onto this framework.

## Locked specialty set

- Sensory Arts
- Medical Arts
- Sealing Arts
- Summoning
- Weapon Arts
- Puppetry
- Barrier Arts
- Stealth & Infiltration

Tracking belongs mainly under Sensory. Kenjutsu/projectiles/tools belong under Weapon Arts. Elemental mastery is an elemental proficiency, not a specialty. Hand Signs and Chakra Control are universal systems rather than specialties.

## Training categories

### Attribute training
- Endurance / Vitality
- Strength
- Agility
- Chakra Capacity
- Chakra Control
- Perception
- Resolve

### Proficiency / discipline training
- Hand Signs
- Guard
- Evasion
- Ninjutsu
- Taijutsu
- Genjutsu
- Weapon Arts
- Specific Technique Mastery

### Recovery / discovery
- Affinity Testing
- Rest & Recovery

## Training methods

### Solo
Flexible and safe. Does not consume Jonin attention. Lower efficiency.

### Jonin Supervised
Higher gains, better evidence/discovery, mentor-style modifiers, and specialty/discipline bonuses. The Jonin may personally supervise only one individual Genin session per day.

### External Trainer
Later progression system. Requires an unlocked trainer and can provide specialist instruction while freeing the Jonin.

## Intensity

- **Light** — reduced gain, much lower fatigue/risk.
- **Standard** — baseline.
- **Hard** — faster development with sharply higher fatigue and injury risk.

Extreme intensity is not part of the initial M2 implementation.

## Time model

Training uses a **five-day planner**.

Each in-world day represents one major development block, not every waking hour. A Genin gets one primary activity for that day. Squad drills can consume the primary activity for all three Genin.

Missions and recovery also consume in-world time.

## Fatigue

0–29 Fresh  
30–49 Tired  
50–69 Fatigued  
70–84 Exhausted  
85–99 Dangerously Exhausted  
100 Forced Recovery

Fatigue reduces training efficiency and will also influence combat performance. High fatigue increases training-injury risk.

## Injury

Fatigue and injury are separate. Training can create minor injuries when a character is pushed too hard; missions can create more serious injuries. Recovery rules will distinguish exhaustion from physical injury.

## Diminishing returns

Safe training has soft ceilings. Ordinary training is effective on low/mid stats and becomes increasingly inefficient as the character approaches advanced thresholds. Higher advancement should increasingly require harder training, better facilities/trainers, rank progression, and field experience.

This prevents indefinitely safe village grinding from producing endgame-level shinobi.

## Mission vs. training balance

Training is:
- safe
- targeted
- predictable
- time-consuming
- subject to diminishing returns

Missions provide:
- field experience
- money/resources
- reputation
- promotion progress
- real combat proficiency growth
- technique mastery through use
- rare trainers/jutsu/equipment
- story/world progression

Missions carry combat, injury, and permadeath risk.

The intended management loop is:

**Train → Mission → Recover → Adapt → Harder Mission**

## Teamwork and synergy

Track:
- squad-wide **Teamwork**
- pair synergy for each Genin pair

Initial squad drills:
- Formation Drills
- Defensive Coordination
- Combination Practice
- Cover & Interception
- Rescue Drill
- Survival Exercise
- Squad Sparring
- No Squad Drill

Planned teamwork unlocks:
- Cover Ally
- Rescue
- Follow-Up
- Guard Formation
- Combo Attack

These should become real combat behaviors rather than cosmetic bonuses.

## Discovery philosophy

Training is also how the player learns who their students are.

Aptitudes should not all be exposed at character generation. Repeated training creates evidence, moving reads from Unknown → Suspected → Confirmed. This applies naturally to attribute growth, disciplines, proficiencies, specialties, and affinity.

## Training UI direction

The Training screen should become a five-day planner rather than one focus for an entire week.

For each day:
- three Genin assignments OR a squad-wide drill
- method selection
- intensity selection
- Jonin supervision assignment
- projected fatigue
- expected focus/growth
- warnings

A bottom projection summarizes the entire five-day block before confirmation.

The current one-focus-per-five-days M2A screen is temporary and should be replaced with this planner while preserving the old resolver only for backward compatibility during migration.
