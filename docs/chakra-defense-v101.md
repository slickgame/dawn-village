# Defensive Ninjutsu creator chain — v101

Implemented Chakra Guard→Layered Chakra Guard→Chakra Shelter. Core expansion20/30 playable; the full creator checklist is still open. No UI redesign or concept-art approval is implied.

| Technique | Source | Rank / TP | Base chakra | Signs | Cooldown | Target / effect |
|---|---|---|---:|---:|---:|---|
| Chakra Guard | NIN-012 | C /2 |9|0|2|Self: arm scaled one-hit flat mitigation until next own-turn start |
| Layered Chakra Guard | PLN-NIN-702 | B /3 |16|5|3|Self or conscious same-band ally:40 Barrier,2 recipient turns |
| Chakra Shelter | PLN-NIN-711 | A /5 |28|8|4|Select1–3 conscious allies in one friendly band:30 Barrier each,2 recipient turns |

The full chain costs10 TP/three purchases. Layered requires Chakra Guard and Ninjutsu50; Shelter requires Layered and Primary Ninjutsu65. Chakra Guard uses a working Ninjutsu35 threshold. Normal existing efficiency/proficiency rules can modify paid chakra; table values are base costs. No automatic grants to saved characters.

## Guard interpretation and working numeric conversion

Moves row150 explicitly describes a main preparation that arms an automatic one-hit reaction before the caster’s next turn. The engine implements it as a main action with0 signs (Immediate source timing), not a free extra action or a manual interruption modal. Positive direct damage triggers flat reduction with spill-through; zero damage and damage-over-time do not spend it. Clone/Substitution resolve before guard absorption and do not waste the guard on a cancelled impact. Ordinary Guard reduction runs first, then Chakra Guard flat absorption, then ordinary Barrier, then remaining direct protection. Chakra Guard and an ordinary Barrier are distinct defenses; ordinary Barriers themselves never add together.

Scaling Rules row22 specifies40% Vitality/35% Resolve/25% Control for Guard/Barrier, but points to a legacy output multiplier. Explicit working replacement: GuardValue=round(18×[1+WSS/100]), WSS=.40E(Vitality)+.35E(Resolve)+.25E(Control), using the current effective-stat curve. At raw60 in each stat, mitigation is29. This numerical conversion is a working implementation decision, not a falsely claimed locked source formula. Layered/Shelter retain their explicitly fixed40/30 values. Specialized Heavy/penetrating mitigation modifiers and generalized effect-intensity reduction are not invented here; the current guard reduces HP damage only, and source/global extensions remain open.

The guard stores its armed condition-turn index. It survives the preparation’s end-of-turn processing and checkpoint JSON, then expires when the caster next becomes current. The preview reads its value without consuming it. Multi-hit attacks consume the one-hit reaction on the first eligible packet, with later packets resolving normally. Ordinary direct item attacks use the same absorption path.

## Barrier and target rules

Ordinary barrier reapplication keeps the greater remaining integrity and greater remaining duration, across summon and chakra sources. It never adds integrity and never shortens an existing protection. Absorbed damage reduces the shared recipient condition; damage over time bypasses it as before. Duration ticks on recipient turns. Barrier does not grant Wet, interception, immunity, healing or a new action.

Layered rejects enemies, incapacitated recipients and other bands before payment. Shelter uses explicit1–3 target selection in any single friendly band, including a remote band. Each recipient receives its own30-point barrier; this is not a shared terrain-wall pool. Casting snapshots selected IDs and their band. Only still-conscious eligible committed recipients are protected at completion; no silent substitutions. Resources and cooldown apply once. Friendly selection no longer assumes every friendly multi-target technique costs Antidotes; Broad Antitoxin Treatment retains its per-recipient cost and caster-band restriction.

## Validation

Eight new defense tests plus187 regressions:195 passing. Legal creator chain/budget/gates, exact mitigation/spill-through, zero-damage handling, checkpoint/turn-start expiry, Poison bypass, non-additive refresh with duration preservation, same-band rejection, remote-band selection, no Antidote charge, read-only previews, and saved delayed Shelter casts with a recipient leaving the selected band are covered. CombatSandbox JSX compiles. No fresh live campaign/browser test is claimed; the previously blocked Create new assignment action was not retried. Unrelated GitHub Actions startup issues remain separate.

Next: remaining Water/Earth defensive prerequisites and shared wall behavior, Wind/Fire/Genjutsu chains, full Puppetry including coating modules, then remaining specialty/Tools/Summoning checklist closure. Preserve all planned content. After content verification, present creator UI concept-art options for approval before implementation. PR38 stays draft/unmerged.
