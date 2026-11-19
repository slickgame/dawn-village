# Mission Vitality growth

A deployed squad member who deliberately chooses Guard can earn one Vitality mark per mission. An individually resolved hostile attack must actually lose at least one point of its damage to that Guard, still take some of the defender's HP, and leave the defender standing when the whole attack finishes. A single qualifying defense is enough. Taking a bigger hit or guarding additional hits cannot raise the award.

| Combat result | Vitality evidence |
| --- | --- |
| Deliberate Guard reduces a direct physical or elemental attack and the ninja survives with some HP lost | One mark for the ninja who actually took the hit. |
| A second strike in the same action knocks the ninja out | No mark from that action. |
| A miss, diversion, Substitution, full absorption, or Guard bypass | No mark. |
| Automatic bracing, instinctive Guard, allied Protect or Brace Command, condition ticks, terrain damage, or prepaid combination damage | Outside this rule. |

The deliberate Guard marker and any earned evidence survive combat checkpoint reloads. A Guard saved before this release can provide its existing protection. A fresh Guard action during play establishes the provenance for Vitality.

Eligible mission filing awards up to **0.5 raw Vitality** once per deployed squad member. The current rank cap and D-rank diminishing returns apply, with the same one-time filing receipt as other attributes. Maximum HP uses raw Vitality when an actor's pool is next built. The v188 resource audit explains the rounding and carry rules.

## Early mission opportunity

On the mandatory Lantern Road Patrol roadblock, the standard Scout can use Kunai Throw without the squad needing to train a special defense. With the fixed forecast-0 fixture, the same normal Scout turn dealt 31 HP to Samira Senn when she chose Wait and 15 HP when she chose Guard. She finished the guarded hit at 138 of 153 HP. Uses of Guard follow normal AI target selection in live play.

## Verification and next update

Run `node --test scripts/test-mission-vitality-v190.mjs` or the selected regression suite with `node --test $(cat v190-test-manifest.txt)`.

Next, verify the mobile flow from squad setup through the Patrol roadblock, checkpoint reload, and filed debrief. Present visual concepts for touch targeting, the turn meter, or the debrief where that playthrough warrants changes. Get approval before redesign.
