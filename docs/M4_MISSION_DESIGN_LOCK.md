# M4 Mission System — Design Lock

## Phase roadmap

### M4.0A — Mission Board + Mission Generation
Mission rank, archetype, route shell, briefing intelligence, hidden escalation chance, mission risk, and preliminary field-utility tags.

### M4.0B — Field Nodes + Utility Jutsu
Sensory checks, scouting, traversal, infiltration, rescue, environmental interactions, and technique-driven choices.

### M4.0C — Dangerous Encounters
Hidden mission escalation, elite enemy templates, ambush/preparation states, warning signals, and fights where the player Jonin is expected to take the lead.

### M4.0D — Mission Resource Persistence + Resolution
HP, Chakra, ammunition and consumables persist across encounters in the same mission, followed by mission rewards, discoveries, records, reputation, and injury groundwork.

After M3.3C–E + M4.0A–D, run one cumulative playtest before the true continuous-action-gauge rewrite.

---

## Locked pillar: incomplete intelligence

The posted mission rank represents Dawn Command's current intelligence, not omniscient truth.

A routine D-rank mission may occasionally contain a substantially more dangerous situation because:
- the client concealed information,
- the local situation changed after the posting,
- trained shinobi are secretly supporting ordinary criminals,
- the squad crosses into an unrelated ninja conflict,
- the objective is more strategically important than Dawn knew,
- intelligence is simply outdated or incomplete.

The player must never see the generator's hidden escalation roll or true threat rank before that information is discovered in the field.

M4.0A starts with a small escalation probability, generally in the rough 5–10% range depending on mission archetype/rank. M4.0C will turn that hidden state into actual encounters.

Dangerous escalation should not simply mean enemies with inflated HP. Higher-level threats should have better attributes, techniques, speed, Chakra, equipment, coordination, proficiency, and tactical behavior.

Good judgment must sometimes be a better answer than brute-force victory. Retreat, protecting the client, hiding the Genin, avoiding the elite enemy, requesting support, or completing the objective without defeating the threat can become valid outcomes later.

---

## Locked pillar: Jonin / Genin power gap

The starting player Jonin should feel dramatically stronger than a fresh Academy-graduate Genin.

Reference scale: the qualitative gap between Kakashi and early Naruto during the Land of Waves period.

This does **not** mean Genin are irrelevant. Ordinary missions are where the Jonin can protect, teach, observe, and allow students to handle appropriate threats. Dangerous escalation is where the Jonin may need to fight seriously to keep the squad alive.

The Jonin should ultimately have:
- much stronger baseline attributes,
- larger and more efficient Chakra use,
- broader technique knowledge,
- much higher starting technique proficiency,
- faster hand signs,
- stronger interruption resistance,
- better weapon fundamentals,
- superior tactical reliability.

M4.0C is the first milestone expected to tune elite opponents and encounter roles around this gap.

---

## Locked pillar: ninjutsu matters outside combat

Known techniques and specialties should alter mission navigation and event choices rather than functioning only as battle attacks.

Examples:
- Sensory Arts / sensory ninjutsu: detect enemies, chakra signatures, ambushes, traps, pursuit, alternate routes and hidden civilians.
- Clone techniques: scout, search multiple areas, test traps, distract guards.
- Transformation: infiltration, impersonation and checkpoint bypass.
- Fire: signaling, controlled clearing, warmth, obstacle destruction.
- Water: fire suppression, crossings, water access and environmental manipulation.
- Wind: smoke/gas dispersal, debris clearing, signaling, movement assistance.
- Earth: shelter, terrain stabilization, fortification, crossings and breaching.
- Lightning: mechanisms, sabotage, disruption and trap interaction.
- Medical ninjutsu: stabilize NPCs, diagnose conditions and reduce consequences.
- Genjutsu: distraction, deception, infiltration and interrogation support.
- Sealing: containment, securing objects, restraint and trap handling.
- Ninja Tools: climbing, wire routes, traps, signals and breaching.

M4.0A only establishes utility metadata and mission-requested capabilities. M4.0B makes those capabilities interactive.

---

## M4.0A generation rules

- Board contains 4 stable postings for the current village day.
- Early prototype is primarily D-rank with occasional C-rank work.
- Free rerolling is not exposed in normal UI.
- Each mission stores public briefing data separately from hidden escalation truth.
- Mission archetypes currently include Escort, Patrol, Delivery, Investigation, Rescue, and Bandit Suppression.
- Each mission has a generated route shell with known travel/objective nodes plus unresolved field nodes reserved for M4.0B.
- Accepting a mission persists the exact generated mission, hidden state, route, and a snapshot of documented squad field utility.
