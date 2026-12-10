# Dawn Village: First Light

A from-scratch, browser-playable prototype built by Claude using the original Dawn Village repo and the
"Dawn Village – Game Planning" Drive docs as reference. It shares the setting (a young village, a Jonin with three
new Genin, permadeath, the founding clans) and, since v2, the original's own art (genin sets, the Jonin, bandits,
painted battlefields, title gate, village overlook, technique icons) converted to compact WebP in `assets/`.
None of the original code is used.

**Play:** open `index.html` in any modern browser. No build step, no dependencies. Progress saves to `localStorage`.

## Creating your Jonin

A five-step creator modeled on the original's (Identity & Attributes, Disciplines & Specialty, Chakra Nature,
Starting Techniques, Final Review):

* **Attributes:** point-buy over seven stats (base 50, cap 85, points above 72 cost double), with quick builds.
* **Training:** primary and secondary discipline, a specialty (Medical, Sensory, Ninja Tools or Generalist) and a
  background (hospital volunteer, Academy instructor, border watch, caravan guard), each with a small perk.
* **Chakra nature:** shows starting techniques and which combination jutsu that nature can start.
* **Techniques:** spend 8 Technique Points on techniques your training unlocks; locked ones say why.
* **Review:** pick a mentor style, then meet the graduates.
* **Academy roster:** five graduates, one per element; choose three. Their hidden traits stay hidden.

## The loop

* **Ten weeks, then the Chunin Exam.** Each week you take one mission *or* spend the week in the village.
* **Missions (D/C/B)** have a field decision (you pick *who* handles it; their stat sets the odds) and one or two
  turn-based engagements. Higher ranks unlock with reputation.
* **The village:** Genta's practice courts (XP, may uncover a hidden trait), Chie's Shared Pot (bonds), Shiori's
  hospital (pay to skip recovery), Ritsu's market (supplies), and a memorial stone.
* **The exam:** Genin only, two bouts against rival squads. Promotion is a judgment on knockouts, rescues,
  teamwork and results, not just winning.

## Combat

* **Tile grid (4 × 7)** drawn in perspective over painted battlefields, in the spirit of the original's Hoshino
  Crossing fight. Each turn: move (teal tiles, water costs double), then act. Reach is measured in tiles.
* Rocks and trees block movement and give cover against ranged attacks. Area jutsu hit a plus-shaped blast;
  Chain Bolt arcs to a nearby foe; Gale Shove pushes enemies back.
* **Combination jutsu (Follow-Up model from doc 12):** an elemental hit *Primes* the target. Another shinobi hitting
  it with a different element before the end of the next round triggers one of 10 named combos, scaled by bond.
* **Hidden / Detected (doc 09):** hidden enemies can't be single-targeted until detected (Perception, Chakra Pulse,
  Natural Sensor, field intel). Area jutsu still hit them. Their first attack is an ambush.
* **Downed, not dead:** a shinobi at 0 HP bleeds out in 3 rounds unless stabilized. If the Jonin dies, the run ends.
  Withdrawal is always available and counts as a justified withdrawal.
* **Hybrid control:** personalities occasionally act on instinct (Reckless charges in, Cautious raises a guard).

## Discovery

Every Genin has hidden traits (Natural Sensor, Fine Chakra, Glass Bones, Stage Fright…) that reveal themselves the
first time they matter in play. Clan Genin carry a dormant bloodline (Firstlight Eye, Emberheart, Resonance Release,
Veilblood, Pulseweave, Imprint Sense) that can awaken at level 3–4.

## Files

* `data.js`: techniques, combos, traits, enemies, events, missions
* `game.js`: campaign layer (generation, hub, missions, debrief, exam, ending)
* `creator.js`: Jonin creator and Academy roster
* `combat.js`: grid battle engine, enemy AI and battle UI
* `assets/`: WebP conversions of the original repo's art
* `style.css`: indigo, gold and parchment theme
