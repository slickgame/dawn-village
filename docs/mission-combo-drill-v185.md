# Combination Drill in mission combat

A pair that already knows a combination can earn **+2 Drill**, up to 100, for a qualifying demonstration in a completed mission encounter. The battle recap names the pair, the technique, and the Drill gained. The pair keeps its progress after a victory or a defeat if it completed the qualifying actions.

| Combination | Qualifying demonstration |
| --- | --- |
| Firestorm Vortex | Successfully complete the coordinated cast. |
| Thunder Current | Complete the cast or land Chain Arc through the partner’s active Slick Ground. |
| Mudslide Shift | Complete the cast or resolve Ground Shift through the partner’s active Slick Ground with qualifying contact. |
| Shrapnel Cyclone | Complete the cast or land Kunai Fan and Cutting Gale in the same lane within the existing timing window. |
| Scalding Veil | Complete the cast or land Flame Arc in the partner’s active Water Wall lane with a wounded teammate who survives the encounter. |

The award applies to the two deployed ninja who supplied the components. The game checks their starting and ending combat roster records, the mission’s deployed roster, and the open encounter. An encounter can credit multiple pairs. Each pair earns Drill for one recipe, with a confirmed combined cast taking precedence over ordinary component practice. Firestorm, then terrain follow-ups, then queued fusions are checked in that order when more than one cast qualifies.

A saved encounter receipt covers the whole settlement, including when the encounter taught a new recipe. An encounter that first unlocks a recipe starts that recipe at zero Drill. Later encounters can build it. One-day Pair Practice and the existing Chemistry and discovery paths remain available. A cancelled or interrupted cast supplies no successful-cast evidence. Standalone Firestorm retains its previous practice behavior.

## Verification

The focused suite exercises real component actions and combined-cast settlements for all five recipes, serialization, exact-pair credit, missed participation, interrupted casts, alternate report IDs for the same encounter, and Pair Practice. Run the selected campaign and combat regressions with `node --test $(cat v185-test-manifest.txt)`.

Next, add a mission evidence path for Resolve using real hostile genjutsu resistance, with credit to the defending ninja at mission filing.
