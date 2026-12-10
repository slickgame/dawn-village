# Water and Earth defensive content — v102

Five connected techniques now have creator/runtime support. Core expansion23/30 playable. This is not full creator completion.

| Technique | Source | Rank / TP | Base chakra | Signs | CD | Protection |
|---|---|---|---:|---:|---:|---|
| Water Wall | NIN-212 | C /2 |10 with source;16 created|0|2|32 shared integrity in one friendly band |
| Flowing Bulwark | PLN-WAT-702 | B /3 |17|5|3|36 individual Barrier to one conscious ally in any friendly band,2 turns |
| Earth Wall | NIN-311 | C /2 |12|0|2|40 shared integrity in one friendly band |
| Bastion Shell | PLN-EAR-702 | B /3 |18|5|3|44 individual Barrier to self or conscious same-band ally,2 turns |
| Rampart Enclosure | PLN-EAR-711 | A /5 |30|8|4|34 individual Barrier each for1–3 selected conscious allies in one friendly band,2 turns |

Walls require their affinity and working Ninjutsu35 threshold for basic shaping. Bulwark requires Water Wall/Ninjutsu50. Bastion requires Earth Wall/Ninjutsu50; Rampart requires Bastion/Primary Ninjutsu65. Water chain5 TP/two purchases; Earth chain10 TP/three purchases. No automatic additions to saved learned moves.

## Shared wall behavior

Choose friendly Front/Mid/Back, including an empty band, using the combat wall-band selector. One shared pool protects current occupants: entering gains protection, leaving loses it. It is not32/40 Barrier per ally. Every eligible impact spends the same pool, including different targets in a multi-target action. Misses and Clone diversions do not spend it. Incoming eligible damage hits the wall before personal Guard, Chakra Guard and individual Barrier. Substitution then checks spill-through; a completely absorbed hit does not spend Substitution. Direct damaging items share the same path. Previews simulate copied pools without mutating battle state; per-target previews assume current remaining wall integrity, so later area hits may face a depleted wall.

Water protects against Fire, ranged/projectile commands and direct damaging items; ordinary contact and ongoing zones bypass it. Earth protects eligible direct pressure. Explicit bypassWall or Bypass Wall tags bypass either wall. These flags are mechanical hooks, not a claim that climbing, terrain destruction, tunneling or every future ability is implemented. Existing global combos/environmental objectives remain separate checklist work.

Working numerical modifiers where the old source is qualitative: Water Wall spends0.5 integrity per Fire damage,1.5 per Earth/Lightning/Heavy damage,1 otherwise. Earth Wall spends1.5 per Lightning damage,1.25 per Heavy damage,1 otherwise. Highest named modifier in the implemented branch applies; no multiplicative weakness stacking. A broken wall spills remaining damage through. Neither wall adds Wet or changes allied outgoing attacks. Individual Bulwark/Bastion/Rampart barriers are fixed36/44/34 without wall weaknesses or water application.

One ordinary wall pool per side/band. Reapplication keeps the greater current integrity and later deadline; weaker recasts retain the stronger wall’s element. Different elements do not add multiple pools. Personal Barrier remains a separate defense and follows its existing max-integrity/max-duration refresh rule.

## Explicit working environment/lifetime decisions

Source rows give Immediate timing, implemented as0 signs/main action, but omit a numerical lifetime, dry-water surcharge and elemental multipliers. The working lifetime is200 divided by the caster’s unmodified Agility+0.35Perception, measured on the existing combat gauge clock: two nominal caster turns. This saved deadline remains finite if the caster is incapacitated and is unaffected by later speed changes. No upkeep or hidden duration extension. Expired pools remain inert in the checkpoint and are omitted from the wall display.

Water Wall adds6 base Chakra when waterSource is not explicitly true; ordinary proficiency/affinity adjustments still apply to the action’s existing cost path. Unknown terrain never invents free source water. Mission environment flags transfer to new combat state. Earth requires suitable ground; groundAvailable:false or an airborne/non-grounded caster blocks it before payment. Existing ordinary ground scenes retain their ground assumption. Richer terrain classification and visual terrain-picker previews do not silently change mechanics.

Cost preparation is recalculated after proficiency hydration so repeated casts/reloads cannot lose or double-charge the water surcharge. Committed casting stores its selected band. No automatic retargeting to another allied band.

## Verification and remaining scope

Ten new tests plus195 regressions:205 passing. Creator chains/budgets/affinities, one pool across multiple occupants, entry/exit, exact elemental costs, contact/bypass/zone exclusions, expiry through reload/caster incapacitation, non-additive recasts, preview/payment consistency, unsuitable ground rejection, actual incoming attacks, read-only previews, individual descendants, empty-band production casting and repeated-cost hydration are covered. CombatSandbox JSX compiles. No fresh live campaign/browser verification is claimed; the previously blocked new-assignment operation was not retried. Existing unrelated GitHub Actions startup failures are not represented as passing CI.

Remaining core expansion: Chakra Tether Rescue, Flamebreak Wave, Crosswind Screen, Vacuum Spear, Gale Front, Fractured Battlefield, Hollow Victory and their prerequisite lines. Then continue full Puppetry/coating modules and all remaining Sensory, Sealing, confirmed Ninja Tools and eligible higher Summoning entries. Preserve the complete source checklist. UI concept-art options require user approval after content verification and before redesign implementation. PR38 stays draft/unmerged.
