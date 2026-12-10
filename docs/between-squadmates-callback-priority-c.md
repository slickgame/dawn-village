# An older joke at the last connected stop

**Policy C** is the approved rule for **Missing Cat Recovery** and **Medicinal Herb Gathering**. When an eligible joke was witnessed before an eligible trail-knot drill, give the joke the slot only if no later squadmate stop is connected to the one the player opens.

Any later connected branch counts. The game does not guess which branch the player will take or whether its future cast will still be eligible. A drill that predates the joke still goes first. If there's a connected later stop, the earlier stop behaves as it did before. Other story priorities are not reordered.

## What the player sees

On either natural test route the squad sees the incident at Stage 1 and completes the knot drill at Stage 2. At a Stage 3 stop with no connected squadmate stop after it, **You Had to Be There** now opens instead of **Anything You Can Do**. On an otherwise comparable route with a connected stop ahead, the contest still opens first.

No artwork, response effects, map weights, or eligibility rules changed. There are no new save fields. A joke still requires two available shinobi who witnessed the actual Recovery incident. The drill still requires its available participants and room for fatigue. The swap leaves the drill unanswered and does not grant any contest rewards.

**Pass by** still completes the opened joke without a relationship change. Passing an opened contest still leaves its drill pending. A squadmate scene already open in an older save is not rerolled. The same saved receipt persists through reload and mission filing.

## Verification

The production implementation matched all 768 approved C prototype traces. Compared with the previous contest-first rule, the paired reruns opened 318 jokes instead of 239 and 138 contests instead of 217. All 768 retained their exact stage paths and filed outcomes, and the total number of squadmate scenes remained 984. Credit scenes and reconciliations stayed at 79 and 5.

On both natural last-connected checkpoints, confirming or passing by the joke survived a save round trip and all 12 stages of filing. The same newer drill stayed unanswered in all four cases. All 121 mission-route tests passed. The original comparison runner works against both the old and shipped code by swapping the selector only in its temporary copy.

[Current Vercel playtest](https://dawn-village-playtest.vercel.app/) · [The original policy comparison](between-squadmates-callback-priority.md)
