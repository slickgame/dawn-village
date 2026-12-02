# Between Squadmates on ordinary patrols

The clearest pacing problem was repetition, not a universal shortage of relationship nodes. On the same live Cat patrol, two different Genin delivered the identical ambition line two stages apart. On the Herb patrol, a real pack transfer and a later loose-strap repair both used the title **A Hand Without Asking**, even though their choices and consequences should read differently.

Audited gameplay build: `39e770f6a123e0dc01efbe22c8d23cbea56c94fa`. No game behavior changed in this audit. Both desktop playthroughs began at [the normal title screen](https://dawn-village-playtest.vercel.app/) and used New Game, ordinary squad assignment and packing, and the actual route map. No special preview query, seeded save, altered node, or progress injection was used. The approved encounters and agency rules in [Mission node rework, section 12](https://drive.google.com/open?id=1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz) remain the pacing constraints.

## Live patrols

| Contract | Between Squadmates stops actually played | Other observations |
| --- | --- | --- |
| Missing Cat Recovery | Stage 2 Jun Senn ambition, Stage 4 Rika Senda ambition, Stage 10 Mira Voss and Jun's witnessed joke. | Jun and Rika both said “I want to travel beyond the northern valleys.” The Stage 10 joke cited the rice-pot incident seen at the authored Stage 7 Recovery and recorded the decision to bring the squad in. |
| Medicinal Herb Gathering | Stage 5 Aya of Dawn helped Taro Tesh share his pack load, Stage 10 Tsubaki Hale fixed Taro's loose strap. | The first offer drew on Taro's actual 8 fatigue and two packed rations. Splitting the load moved one. The later strap repair reused the same title and showed generic conflict-oriented options, despite being a benign repair. No chosen Recovery stop meant no witnessed joke. |

Both contracts succeeded and were filed at 12/12 on Day 2. Cat recovered the animal unharmed with no property damage and paid 77 ryō to the squad. The Stage 7 → 10 joke and response were still attached to the Cat report after a cold reload. Herb brought home all four verified leaves with the roots intact and paid 70 ryō to the squad. The one-ration handoff was still listed in the filed Herb report. No page or HTTP errors were recorded on either run.

## How often did stories surface?

The production mission APIs ran 768 additional deployment-to-filing patrols. The batch used 96 generated starting seeds. Each policy played both orderings of the two contracts from a fresh campaign and carried the honest first report and state into the second patrol. All 768 reached Stage 12 and were filed, including partial completions and objective failures. This is a controlled comparison of two choice policies, not player telemetry or a reliability estimate for arbitrary play.

| Chosen-path measure | Balanced choice policy | Story-seeking choice policy |
| --- | ---: | ---: |
| Patrols that entered at least one squadmate scene | 217/384 (56.5%) | 338/384 (88.0%) |
| Mean scenes per patrol | 0.78 | 1.79 |
| Median first scene stage, among patrols with a scene | 5 | 3 |
| Median first approved story stage, among patrols that saw one | 7 | 5 |
| Patrols that saw the witnessed joke | 71/384 (18.5%) | 168/384 (43.8%) |
| Patrols that repeated a scene title | 13/384 | 41/384 |
| Patrols that repeated exact opening text | 1/384 | 11/384 |

The balanced policy varied choices, favored rest as fatigue built, and reduced the weight of back-to-back squadmate stops. The story-seeking policy favored real Recovery sources and reachable relationship stops. The same seed and campaign order was used in both comparisons. Among balanced runs, Cat reached a scene in 124/192 patrols and Herb in 93/192. None of these counts guarantee a scene for a particular player.

| Approved story | Balanced patrols containing it | Story-seeking patrols containing it |
| --- | ---: | ---: |
| What I Am Working Toward | 25 | 47 |
| You Had to Be There | 71 | 168 |
| Anything You Can Do | 31 | 186 |
| That Was My Idea | 31 | 44 |
| A Hand Without Asking, actual pack handoff | 40 | 41 |
| Can We Start Again? | 0 | 4 |

The expected prerequisites mattered. Seventy-seven of the 384 runs that began with both rations in the same pack saw a pack handoff, versus 4 in the group that spread the rations. Seventy-five patrols saw a credit scene in the group that shared investigation duties, versus none in the group that assigned the most capable actor to each check. These are contrasts between scripted seed groups with other correlated differences, not causal estimates. All four reconciliations occurred on the second patrol, after there was a previous patrol to remember.

The witnessed joke paid off after a median of three stages among patrols that saw it. In balanced play, 285 patrols recorded the harmless Recovery incident. Of the 214 that never called it back, 92 had no connected downstream relationship node, 89 did not choose a later relationship stop, and 33 entered an eligible stop where a higher-priority story appeared instead. In story-seeking play, higher-priority stories displaced 106 eligible callbacks that never paid off. A pending contest was the most common competing story at eligible stops.

## What the map can offer

Separately, the audit walked every legal path through 1,024 freshly generated packed maps per contract. This measures structural availability, not the player's selection or the squad's eligibility.

| At least one legal path has… | Missing Cat Recovery | Medicinal Herb Gathering |
| --- | ---: | ---: |
| A squadmate stop | 970/1,024 (94.7%) | 970/1,024 (94.7%) |
| Two squadmate stops | 768/1,024 (75.0%) | 764/1,024 (74.6%) |
| A squadmate stop before Stage 6 | 780/1,024 (76.2%) | 782/1,024 (76.4%) |
| A squadmate stop after Stage 6 | 791/1,024 (77.2%) | 781/1,024 (76.3%) |
| Recovery followed by a squadmate stop | 840/1,024 (82.0%) | 841/1,024 (82.1%) |

The remaining 54 maps per route had no squadmate stop on any path. All sampled maps had a legal path that omitted squadmate stops, so map availability and the player's route choice are separate.

## Recommended next pass

1. Open no more than one ambition conversation per patrol. Keep everyone's actual saved ambition intact. Resurface the others on later patrols.
2. Reserve **A Hand Without Asking** for the real pack handoff. Give the loose-strap repair its own title and practical-help choices that match the outcome.
3. Re-run this audit beside that version. If witnessed jokes still routinely lose later eligible stops, test age-aware ordering for ready sources before increasing the overall squadmate-node weight.

No rules, weights, story priorities, or artwork changed in this audit. The 112 existing mission-route tests passed.

### Run it again

```sh
node scripts/patrol-pacing/run.mjs 96 > /tmp/dawn-patrols.json
node scripts/patrol-pacing/summarize.mjs /tmp/dawn-patrols.json > /tmp/dawn-patrol-summary.json
node scripts/patrol-pacing/route-map.mjs > /tmp/dawn-route-topology.json
```
