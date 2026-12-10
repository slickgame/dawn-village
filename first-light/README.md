# Dawn Village: First Light

A from-scratch, browser-playable prototype built by Claude using the original Dawn Village repo and the
"Dawn Village – Game Planning" Drive docs as reference. It shares the setting (a young village, a Jonin with three
new Genin, permadeath, the founding clans) but none of the original code.

**Play:** open `index.html` in any modern browser. No build step, no dependencies. Progress saves to `localStorage`.

## The loop

* **Ten weeks, then the Chunin Exam.** Each week you take one mission *or* spend the week in the village.
* **Missions (D/C/B)** have a field decision (you pick *who* handles it; their stat sets the odds) and one or two
  turn-based engagements. Higher ranks unlock with reputation.
* **The village:** Genta's practice courts (XP, may uncover a hidden trait), Chie's Shared Pot (bonds), Shiori's
  hospital (pay to skip recovery), Ritsu's market (supplies), and a memorial stone.
* **The exam:** Genin only, two bouts against rival squads. Promotion is a judgment on knockouts, rescues,
  teamwork and results, not just winning.

## Combat

* Front/back rows. Melee only reaches the enemy front row while it stands; Gale Shove can push an enemy back.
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
* `combat.js`: turn-based battle engine and battle UI
* `style.css`: navy-and-gold "field gear" look
