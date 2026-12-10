# Control growth from casting under pressure

A deployed squad member can earn up to **0.5 raw Control** at eligible mission filing by completing a paid technique with at least two hand signs after surviving a hostile interruption roll on that same cast. For example, a Genin using Ember Shot can hold the hand signs through a bandit’s hit on Lantern Road Patrol and earn the mark when Ember Shot is released. The technique’s accuracy roll is separate from cast completion.

Both ordinary hostile interruption checks and a resisted Shattered Focus against an active cast can qualify. A delayed terrain combination qualifies when it resolves successfully. The provisional mark stays on the active cast through a checkpoint reload. A cast lost to interruption, invalid targeting, a proficiency breakdown or a cancellation clears the provisional mark with the cast.

The battle records the evidence for the actual caster. The mission report awards Control once to each eligible squad member, using the existing raw attribute ceiling and D-rank scaling. On a D-rank mission, the maximum per mark is 0.5 below 55 raw Control, 0.25 from 55, 0.125 from 65, and 0.05 from 75. The same one-time filing receipt covers this award and the existing mission rewards.

## Verification

The focused regressions exercise the combat timeline, hostile interruption, save and reload, valid and invalid cast releases, and mission filing. Existing tests also cover Resolve, Combination Drill, and terrain cast cancellation and refunds. Run the selected regression suite with `node --test $(cat v187-test-manifest.txt)`.

Next, audit how Chakra and Vitality gains affect maximum resources and how HP and Chakra carry into later encounters. Use that audit to choose a practical first Chakra growth trigger.
