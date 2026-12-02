# When a witnessed joke and a contest are both ready

> This is the pre-release comparison. C was selected and is now the [campaign rule on both D-rank routes](between-squadmates-callback-priority-c.md).

Recommendation: **C · Older joke at the last connected squadmate stop**. It recovered 79 of the 90 additional jokes seen under strict oldest-first, without reducing the total number of credit or reconciliation scenes. It still trades away 79 contest scenes in this sample. This is a scheduling comparison, not a campaign rules change.

The [ordinary-patrol audit](between-squadmates-route-pacing-audit.md) found that an unfinished trail-knot drill could repeatedly get the next squadmate stop before a ready joke. The [approved planning rules, section 12](https://drive.google.com/open?id=1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz) require a real shared incident for the joke and an actual eligible drill for the contest. All three policies keep those prerequisites.

| Rule tested | What gets the contested slot |
| --- | --- |
| A · Current priority | The newest eligible unfinished trail-knot drill wins when both stories are ready. |
| B · Strict older-joke-first | A joke based on an earlier Recovery stop wins over a later eligible drill. A drill that's older than the incident keeps its priority. |
| C · Last connected stop | The older joke wins over the newer drill only if no later squadmate stop is connected to the current node. Otherwise the current priority stands. |

“Connected” tests whether the route map has **any** downstream path to a squadmate stop. It cannot predict which branch the player will take or whether the cast will still qualify. This is a deliberate limit of C.

## Paired results

The audit reran the same 768 patrols under each policy using isolated copies of the campaign engine at the audited build `555e6735e2878f16649ecbce59c9f9abe6171906`. The 96 starting seeds include both D-rank contracts in both orders and both balanced and story-seeking choice policies. The titles below count scenes that opened. This is a controlled comparison, not player telemetry.

| Scene | A · Current | B · Strict | C · Last connected |
| --- | ---: | ---: | ---: |
| You Had to Be There | 239 | 329 | 318 |
| Anything You Can Do | 217 | 136 | 138 |
| That Was My Idea | 79 | 73 | 79 |
| Can We Start Again? | 5 | 5 | 5 |
| A Hand Without Asking, actual handoff | 80 | 72 | 78 |
| All squadmate scenes | 984 | 984 | 984 |

All 768 patrols took the same sequence of route stages and filed the same mission outcome under all three rules. C recovered 9 jokes on balanced patrols and 70 on story-seeking patrols. Those 79 late swaps displaced the contest without another connected stop on that path. B swapped all 133 baseline older-joke collisions. Of those, 52 contests still found a later slot, and 43 jokes would already have found a later slot under A. B gives more jokes their moment, but its earlier swaps also displaced some credit and pack-handoff scenes downstream.

One limitation of the ordinary audit is that it schedules at most one knot drill per patrol and answers a contest with the cooperative choice. Separate real-route checkpoints cover repeat drills and Pass by. Under the current rules, passing by an opened joke finishes that callback with no relationship gain. Passing by a contest leaves its drill pending. Neither trial policy changes those rules.

## Before and candidate review

The desktop comparison uses the same naturally generated route checkpoint and existing story artwork. The squad first witnesses the harmless incident during regular Recovery and then completes a real trail-knot drill at a later clearing. At a node with no connected later squadmate stop, the current scheduler opens the contest and the candidate opens the joke. The candidate is local, not the live campaign build.

[Open the current Vercel playtest](https://dawn-village-playtest.vercel.app/) · [Play a witnessed joke by itself](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=banter&contract=herb&state=source) · [Play a trail-knot contest by itself](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=contest&contract=herb)

## Reproduce

From the repository root:

```sh
node scripts/patrol-pacing/priority-audit.mjs 96
```

The script prints the output location and writes JSON tapes and a paired summary. It copies the engine to a temporary directory for the comparison and does not edit the product source. The ordinary 115 mission-route tests passed on the unchanged campaign build.

For the adopted rule and live behavior, see [the implementation notes](between-squadmates-callback-priority-c.md).
