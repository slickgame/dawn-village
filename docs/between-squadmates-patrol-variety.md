# More variety within a patrol

The [ordinary-route audit](between-squadmates-route-pacing-audit.md) found two different Genin saying exactly the same aspiration on one Cat patrol, and a ration transfer and a loose strap sharing the same title on the Herb patrol. This change addresses those two problems without changing the route map weights or the order used to pick other ready stories.

## One ambition conversation per patrol

Either D-rank contract can open **What I Am Working Toward** once per outing. Opening that scene uses the patrol's slot even if the player chooses **Pass by**. Passing does not create a personal-ambition discovery or a relationship change. It leaves the conversation available for a later patrol. Existing goals are preserved, even when two students happen to have the same one.

In-progress saved scenes can still be answered. The patrol recognizes an older offer when its scene or a saved ambition memory still identifies that mission and node. A future patrol starts with a fresh slot, while previously confirmed disclosures still retain their normal campaign memory.

[Preview the ambition scene](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=ambition)

## A Loose Strap

**A Hand Without Asking** still requires a real pack handoff. **A Loose Strap** describes who noticed and secured the strap, with choices tailored to the repair. It does not move supplies or add fatigue.

| Response | Effect |
| --- | --- |
| Show a sturdier knot | A successful suggestion builds professional respect. If they stick with their usual knot, the repair proceeds without a relationship change. |
| Let them finish | The wearer thanks the helper for the catch and gains protective trust. |
| Call the squad onward | The squad moves on once the strap is secure. No relationship change. |

All saved response IDs, relationship calculations, and ordered paintings are unchanged. [View the strap painting and swap roles](https://dawn-village-playtest.vercel.app/design-reviews/squadmates-combat/index.html?concept=b&encounter=strap&from=nobu&to=kiko) · [Try the real pack handoff](https://dawn-village-playtest.vercel.app/?preview=mission-preparation&step=route&activity=handoff&contract=herb)

## Verify the comparison

The mission-route suite exercises both contracts, including a passed or confirmed ambition, reload, a later patrol, two Genin with the same unchanged goal, and older saved conversations. The strap coverage checks both outcomes of giving advice, natural help, and moving on without changing supplies or fatigue. All 115 mission-route tests and the production build passed.

Use the [pacing audit commands](between-squadmates-route-pacing-audit.md#run-it-again) to repeat the same 768-patrol sample. When reading a raw trace from the earlier build with the current summarizer, add `--legacy-help-title` to count a strap repair and a real handoff as the same title, as the player saw them then.

| Measure | Balanced, earlier → current | Story-seeking, earlier → current |
| --- | ---: | ---: |
| Patrols with more than one ambition conversation | 1 → 0 | 4 → 0 |
| Patrols with a repeated visible scene title | 13 → 8 | 41 → 28 |
| Total squadmate scenes | 298 → 298 | 686 → 686 |
| Witnessed jokes | 71 → 71 | 168 → 168 |

Each of the 768 paired reruns followed its original stage sequence and reached the same mission outcome. Five duplicate ambition openings were replaced by other eligible scenes. One of those replacement scenes was a disagreement that enabled a genuine reconciliation on that campaign's next patrol.
