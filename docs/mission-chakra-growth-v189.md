# Mission Chakra growth

A deployed squad member can earn one Chakra mark per mission by spending Chakra on an individual jutsu that removes enemy HP or immediately restores missing allied HP. An instant action uses the Chakra actually deducted. A delayed jutsu earns evidence at release from its matching paid reservation.

## What earns a mark

| Action result | Chakra evidence |
| --- | --- |
| A paid hit takes enemy HP after defenses | The caster earns a mark. Multi-hit and area techniques still earn one. |
| A paid heal restores missing HP | The caster earns a mark. Direct healing, Wound Closure, Triage Pulse, group healing, and the initial heal of Regenerative Mending qualify. |
| Ground Shift or a newly placed Static Field takes enemy HP immediately | The caster earns a mark. Overlapping Static Fields credit only damage from the field just placed. |
| A miss, Substitution, full absorption, full-health heal, a status or barrier by itself, or a failed or interrupted cast | No mark. |
| Free techniques, item HP changes, friendly-fire damage, recurring condition or terrain ticks, or prepaid combination settlements | Outside this rule. |

The test for a jutsu follows the game's proficiency categories and also covers Chakra-costing Taijutsu techniques such as Chakra-Driven Palm. The report carries one flag per caster across encounters and saves. After Success, Partial success, or Humanitarian aid, mission filing awards up to 0.5 raw Chakra to an eligible deployed squad member. The rank ceiling and D-rank diminishing returns still apply. Replaying a report or earning another mark on the same mission adds no further award.

## Verification

Run the targeted checks with `node --test scripts/test-mission-chakra-v189.mjs` and the selected regression suite with `node --test $(cat v189-test-manifest.txt)`.

## Next update

Prototype the Vitality evidence rule first. Evaluate a deliberate Guard against genuine hostile HP damage and survival as the first candidate, including mission availability and incentives. The v188 audit explains how fractional Vitality affects maximum HP. Complete a mobile-device playthrough and present visual concepts for approval before redesign.
