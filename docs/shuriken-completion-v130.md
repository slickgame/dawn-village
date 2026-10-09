# Canonical Fan, Ricochet and Projectile Multiplication — v130

Source: Ninja Tools Simple Pool A10:T14, preserved in shuriken-completion-source-v130.json. PLN-TOOL-011/012/015 now map to creator/combat:13 Tools rows mapped, including all six Shuriken pool rows. This is NOT full Tools/content/integration completion. Workbook rules unchanged; no new moves automatically granted.

## Authored moves

| Move | Rank/TP | Chakra/signs | Cooldown | Supply | Behavior |
|---|---|---|---|---|---|
| Shuriken Fan | D/1 | 0/0 | 1 | 4 Shuriken | Up to3 visible enemies in one band; Power8/78-base Accuracy each |
| Ricochet Shuriken | C/2 | 0/0 | 1 | 1 Shuriken | Power16/80 base; requires valid hard-surface bank to target; ignores simple-cover accuracy only |
| Projectile Multiplication Technique | A/5 | 16/6 | 4 | 1 original Shuriken | Up to4 selected enemies across bands;3 Power8/82-base attempts each; copies use Control and50/50 Ninjutsu/Shuriken |

Shuriken Priority and equipped Shuriken capability are required. Multiplication requires Shuriken Storm plus Ninjutsu access/fundamentals. Creator access accepts Primary or Secondary Ninjutsu, not an invented Primary-only requirement. Volley→Storm→Multiplication costs9TP/three purchases. Adding Fan/Ricochet totals12TP/five; all six Shuriken moves total14TP/six purchases. No starting S rank.

Fan uses the existing band-target UI, clears decoys through ordinary area resolution and does not reveal hidden targets. Four ammunition are spent once. Creator-purchased Fan now receives the canonical action. Legacy learned Fan profiles and in-flight actions retain their previous two-target/three-ammunition behavior, costs and counters; no duplicate command is shown. The general legacy technique lookup intentionally remains legacy, while creator catalogue and purchased-profile resolution use the source definition. Later campaign canonical Fan acquisition/migration remains explicit work.

Ricochet checks side, source band, destination band, hard surface ID, active state and blocked state. Missing/destroyed/wrong-side/wrong-lane routes reject before payment; generic ground or cover is insufficient. Preview and execution check the same selected target path. It bypasses only the ordinary simple-cover accuracy field, never smoke, status penalties, Guard, Barrier or Substitution. Source cost is one personally carried shuriken.

Multiplication's original is the first selected target's first attempt. Other packets are chakra copies, using Control and the mean of effective Ninjutsu and Shuriken proficiency. The original uses physical Strength/Shuriken scaling; both use Power8. Per-packet physical/chakra formula classification follows defenses. Independent accuracy, criticals, defensive absorption and target knockout apply. No generated item, projectile inventory refill or cloned consumable.

The real shuriken and any prepared coating are reserved at cast commitment, alongside Chakra. Saved rolled actions retain paid-ammunition flag, target IDs and original target. Completing a cast with zero remaining ammunition works without a second payment. Interruption follows existing reserved-Chakra semantics; the physical ammunition/payload stays spent. If the original misses, is absorbed/cancelled, or its target is gone, the coating never transfers to a copy or a different target. Only positive HP damage from that original can deliver its one coating check.

## Working integrations and limits

- Ricochet uses encounter-authored formation-band paths, not continuous collision geometry. Explicit mission environment paths are carried into combat/save state. A working Stone Pass/Rocky Hills adapter declares only the allied Front→enemy Front bank off the exposed rock lane. Other terrain gets no inferred surface. Dynamic map authoring, obstruction/destruction triggers and other mission adapters remain OPEN.
- Ordinary simple-cover accuracy is an explicit per-target field, capped0–30 in this prototype, included in strongest direct ranged penalties. It is separate from physical Cover/Guard and smoke. Broader cover acquisition, item-attack cover and map rendering remain OPEN; no existing encounters are assigned free cover bonuses.
- Original-only coating is implemented. Arbitrary attached Explosive Tags/custom payloads and per-projectile payload assignment remain OPEN with future confirmed-tool integrations. Copies never consume or duplicate those inventories. No fictional automatic tag attachment was added.
- Hybrid damage averages effective proficiencies after soft caps. Source bases/costs/signs/cooldowns/50–50 weights are preserved. Execution coefficients, existing variance/critical handling, original Power8 physical packet and lane abstraction are working policies. Global older accuracy/defense-order reconciliation remains OPEN.
- Ninjutsu fundamentals use the existing discipline access model; Genin runtime fallback uses35 proficiency as a working threshold. Genin acquisition/background and later mastery training remain OPEN. Existing personal projectile counters/persistence are reused; ammo packing/acquisition/quality/weight and reserve gear adapters remain OPEN.
- ALL retained integrations remain:Fire Wall/Cinder Mine; alternatives/environment/combos; Thread links/objects/ammo; Sensory mission/range/confidence/clones; storage media/economy/other mission/gear/ammo; post-KO fields/special smoke contests; Seal Break/Reserve/walls; prepared Dampening/upkeep/prep strain; ongoing mixed damage and older global defenses.

## Verification

18 new focused tests pass. Cumulative selected suite710 tests/707 pass/3 unchanged baseline failures:accuracy-team checkpoint shape, Low Feint, Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover canonical/legacy Fan, geometry denial, cover/smoke/barriers, hybrid math, four recipients, original-only payloads, last-projectile reservation, delayed completion/JSON reload and removed original target.

No JSX edits in this batch; prior target controls are reused. No fresh local full build claimed; verify exact-commit Vercel after publication. No fresh live campaign/final visual review. Earlier automatic approval rejected Create new assignment due to possible save overwrite:NEVER bypass. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next

Senbon chain:Precision Needle, Senbon Barrage, Nerve Strike, Precision Point Cascade, Eight-Point Suppression. Read live source and batch compatible prerequisites/effects. Then Kunai, confirmed contact weapons and Arsenal Scroll chains, eligible B/A Summoning kits, canonical aliases/rows and all retained integrations. Core30/30,Sensory21/21,Sealing23/23 and13 Tools rows are separate counts.

Finish ALL creator content and five-step verification before multiple UI concept examples for approval, then redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs/scrollable techniques,no Leadership,approved anime art/full remote LFS. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED; never force-push.
