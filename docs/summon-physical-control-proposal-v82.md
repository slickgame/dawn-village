# v82 — Physical Pull / Bind numerical proposal

**PROPOSED — AWAITING USER APPROVAL — NOT ENABLED IN NORMAL COMBAT.**

Date: October 3, 2026. Basis: `b493d29fff9ee286e808f3557a3d351c9245746c`, the validated v81 handoff. This is the requested numerical design decision, not another delivery adapter. No `src/` or workflow file changes are part of this proposal.

## Recommendation

Use one modest, opposed physical-control calculation for Gamae's Tongue Pull/Tongue Snare and Seki's Constricting Coil. The summon supplies its own Strength, Agility and Taijutsu; the actual recipient resists with Strength and Agility. Size supplies a bounded positional modifier. Bind strength is a separate, target-independent value used to compare physical holds, not the probability of applying them.

All new weights, the physical application formula, size adjustment, resistance-point interpretation and Bind-strength formula below are proposals. Existing locked bases, costs, durations, raw-stat blocks, resource pools and summon tempo remain unchanged. This does not repurpose the Fuinjutsu resistance formula or remove Resolve from the game.

## 1. Existing inputs retained

| Technique | Base application | Summon Chakra | Cooldown | Existing effect |
| --- | ---: | ---: | --- | --- |
| Tongue Pull | 75 | 2 | 1 Gamae turn, shared with Rescue Tongue | Pull one enemy band toward Front; successful application uses Delay 10 when a shift cannot occur |
| Tongue Snare | 70 | 4 | 2 Gamae turns | Bind for 1 target turn; Ranged |
| Constricting Coil | 80, or 90 against a Poisoned recipient | 3 | 2 Seki turns | Bind for 1 target turn; normal Contact/Front access |

Use the existing effective-value curve once on each raw input:

`a = clamp(0, 100, raw)`

`E(raw) = min(a,60) + 0.5 × min(max(a−60,0),20) + 0.25 × min(max(a−80,0),20)`

Thus E(60)=60, E(80)=70 and E(100)=75. Apply E before the weighted sum, not again to a completed score. No summon-specific diminishing-returns curve is introduced.

## 2. Proposed control pressure and resistance

`Pressure P = 0.50 × E(summon Strength) + 0.20 × E(summon Agility) + 0.30 × E(summon Taijutsu)`

`Base Resistance R = 0.60 × E(recipient Strength) + 0.40 × E(recipient Agility)`

Strength supplies physical leverage, Agility represents securing/avoiding the restraint, and Taijutsu rewards the summon's own bodily technique. The weights on each side sum to 100%, preserving the same score when all inputs are equal. Do not use the owner's attributes or Summoning proficiency, HP, remaining Chakra, rank multiplier, weapon quality, or damage-only bonuses.

This is a proposed **summon-specific** profile. The older Working generic Grapple / Restraint row uses Strength/Agility/Resolve; it is not being rewritten. The locked sealing profile remains independent. Omitting Resolve here creates no new stat and requires no decision about removing it elsewhere.

## 3. Proposed final application chance

For an otherwise legal, nonimmune recipient after delivery defenses:

`Application % = clamp(10, 95, Base + 0.25 × [P − (R + N)] + S + M − D)`

- `Base` is the existing 75 / 70 / 80. Coil adds its existing +10 when the **actual recipient** is Poisoned, once, before the clamp.
- `N` is an explicitly applicable resistance-score bonus. Adhesive Body contributes its listed forced-movement resistance to Pull only; it is not Bind resistance. Any future explicitly authored Bind resistance contributes only to Bind.
- `S` is the proposed relative-size modifier below.
- `M` is an explicitly authored control-application modifier, otherwise zero.
- `D` is the existing direct-disguise accuracy penalty supplied by the delivery bridge, proposed to subtract once from this combined control contest; normally zero, 15 in the current fooled-observer case.

The **0.25 coefficient and 10–95 bounds are new for physical summon control**, chosen to match the modest scale already used by the locked medical/sealing application formulas. Four points of pressure advantage yield one percentage point of reliability. This is not the retired ordinary-hit formula.

Generic hit-only Accuracy Up/Down, Agility-derived Base Evasion and ordinary attack execution are not applied again. Damage-only Attack Down/Guard/armor/weapon modifiers do not change these control scores. A future effect that explicitly changes control application can enter M; it must be shown in the preview.

### Resistance points: explicit proposed unit convention

The old Adhesive Body entries list resistance points but do not specify their conversion for this missing formula. This proposal adds those points to **N before the 0.25 coefficient**, not as a direct percentage-point subtraction. Mitsu's +15 therefore reduces a non-clamped Pull chance by 3.75 percentage points; Yura's +20 would reduce it by 5. This conservative conversion is a design choice awaiting approval, not a previously locked implementation. It does not implement the rest of Yura's kit.

### One application roll, not two attack rolls

These zero-damage controls use this one opposed application roll. There is no new ordinary damage-attack accuracy roll before it. Existing interception, disguise routing, Clone diversion and authored barriers still resolve first. A 69.8% application behind a 50% Clone diversion has 34.9% overall chance to reach and apply to the real recipient, absent other blockers.

The 10% floor never overrides an invalid target, explicit effect immunity, or blocked delivery. Those yield no applicable effect outside the clamp. An unsuccessful committed application still pays its existing action, Chakra and cooldown; invalid input/target rejection remains before commitment.

## 4. Proposed size adjustment

Assign Small=0, Medium=1, Large=2, Giant=3, then:

`S = clamp(−20, +20, 10 × [summon size index − recipient size index])`

For a Medium Gamae or Seki: Small recipient +10; Medium 0; Large −10; Giant −20 percentage points. Proposed ordinary human-shinobi default: Medium. Named summons use their existing authored size. Other nonhumans require an explicit size; do not guess it from HP, rank or artwork.

This modifies only this physical-control contest. It does not alter raw Agility, stat budgets, size-tempo multipliers, damage, action timing, or Bind duration. Size alone does not grant blanket boss immunity. Explicit immovable/anchored traits remain meaningful: a successfully applied Pull can fail to shift and use its existing Delay 10 fallback. Anchored negates an actual attempted hostile shift, not Bind or Delay. No second application roll is made for the fallback.

## 5. Independent Bind strength

`Bind Strength = 0.70 × E(summon Strength) + 0.30 × E(summon Taijutsu)`

Keep computation precision; display to one decimal. This score is on 0–75 for normal raw 0–100 inputs. It is **not** application chance, target resistance, Poison bonus, random roll margin, target size, or duration. A Poison-assisted Coil is easier to apply but not a stronger or longer hold.

Using the current catalogue gives **Gamae 37.0** and **Seki 41.2**, so Seki wins a physical-hold strength comparison while Gamae keeps Ranged access and rescue utility. The current foundation already compares strengths and preserves an existing longer duration; this proposal does not rewrite those replacement rules or add stacks. A weaker attempt must not replace a stronger active Bind. The preview should identify when an existing stronger Bind would be retained.

These are short one-target-turn restraints: prevent voluntary Formation Shift and required Contact auto-advance, not an entire action. An already-in-range attack or legal Ranged action remains available; the target is not automatically stunned. Existing forced movement can still affect a Bound target unless separately prevented. No new Escape button, free retry every turn, maintenance cost, or universal source-break rule is introduced. Existing explicitly authored removal/source-break and expiry rules apply; longer maintained restraints can define their escape contest separately later.

## 6. Worked examples using existing summon stats

Gamae raw Strength 34 / Agility 40 / Taijutsu 44 gives P=38.2 and Bind Strength=37.0. Seki raw Strength 40 / Agility 42 / Taijutsu 44 gives P=41.6 and Bind Strength=41.2.

The human examples extend the existing neutral raw 24 / 39 / 60 calibration centers to the required Strength and Agility inputs and propose Medium size. They are hypothetical neutral opponents, not measured campaign squads. No defense, trait, disguise or extra modifier applies unless listed. The Giant raw-68 row is a synthetic comparison, **not Daigoro's actual stat block**.

| Recipient | Pull (Gamae) | Snare (Gamae) | Coil (Seki) | Coil with Poison |
| --- | ---: | ---: | ---: | ---: |
| Fresh Genin neutral, raw 24, Medium | 78.55% | 73.55% | 84.40% | 94.40% |
| Chūnin neutral, raw 39, Medium | 74.80% | 69.80% | 80.65% | 90.65% |
| Starting Jōnin neutral, raw 60, Medium | 69.55% | 64.55% | 75.40% | 85.40% |
| Hypothetical raw-39 Large recipient | 64.80% | 59.80% | 70.65% | 80.65% |
| Hypothetical raw-68 Giant recipient, E=64 | 48.55% | 43.55% | 54.40% | 64.40% |
| Mitsu, actual raw 12 Strength / 14 Agility, Small, +15 Adhesive resistance to Pull | 87.60% | 86.35% | 95.00% | 95.00% |

Example: Gamae Pull against Fresh Genin = 75 + 0.25×(38.2−24) = 78.55%. Seki's Poisoned Coil = 80+10+0.25×(41.6−24) = 94.4%.

Mitsu remains easier to physically control than a strong adult shinobi under this proposal because she is Small and has low Strength/Agility. Adhesive Body reduces her Pull chance from 91.35% to 87.60%; it does not create immunity and does not resist Bind. This is a visible tuning tradeoff, not evidence that the roster is already balanced.

## 7. Delivery policy boundaries for eventual integration

Use the already built v81 delivery path, not a new general adapter. A damage-only shield/Guard/cover effect must not become universal control immunity. A barrier blocks physical control only when its authored delivery/geometry rules say so; barrier integrity is not reduced by a zero-damage control. Protect routing must follow the actual effect's eligibility rather than giving every Protect effect the same behavior. The numerical calculation always uses the resolved recipient's stats, size, Poison and applicable resistance.

These are integration requirements, not a claim that all Protect/barrier policies or named defensive summon kits are finished. The current fail-closed boundaries remain until the concrete policies are connected and tested. Preview must distinguish conditional application, Clone diversion and actual movement/Bind outcome rather than labeling every percentage ordinary hit accuracy.

## 8. Validation and decision

`node scripts/proposals/check-summon-physical-control-v82.mjs` runs the standalone numerical model and prints the machine-readable examples. **16 named assertion groups passed locally, zero failed**: effective-stat boundaries, equal-score anchors, catalogue scores, worked examples, size bounds, Poison/clamps, scoped resistance, disguise, monotonicity, independent strength, excluded owner/damage inputs and malformed inputs. See `summon-physical-control-examples-v82.json`.

These are numerical assertions, **not new production-engine tests, CI, Monte Carlo battles, browser tests, visual approval or user approval**. The latest prior engine evidence remains v81's 152 tests on `6cf1bd7`; this proposal does not inflate that count. SUM-SIM-001 remains blocked by its separate formula/reference mismatch.

**Decision requested:** approve this physical-control profile, including its explicit size and resistance-point conventions, for the three named controls. Until approval, normal commands remain disabled and Hold stays available. After approval: use the existing bridge to integrate the named profile, test ordinary player/enemy commands and concrete defenses, then inspect desktop/mobile targeting, confirmation, animations and reload before retiring Hold. Keep PR #38 draft and unmerged.

## Source map: read live before drafting

Planning workbook: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit

- Summoning Rebuild A50:F60 and A159:F168: locked Gamae/Seki move packages, costs, size and resources.
- Summoning Rebuild A527:F528: existing Gamae/Seki raw stats and Taijutsu 44. A522:F522: Mitsu raw stats. A241:F241: her +15 forced-movement resistance; rows 258/276/295/313 hold later Slug resistance values.
- Summoning Rebuild A494:F506: effective-stat compatibility, existing rank centers, no extra global size/Agility penalty, and no owner-proficiency copying.
- Combat Calibration A2:L11: neutral human centers and the effective-value curve. Neutral Strength/Agility and Medium body assumptions for the comparison are stated above.
- Scaling Rules A6:H6: hit/application routing; A13:H13: Working generic grapple profile; A125:H125 and A143:H144: existing medical/sealing 0.25 application examples and sealing-specific restraint resistance. These motivate, but do not already authorize, this new physical profile.
- Status Effects A14:O14 and A53:O53: movement-only Bind and Anchored behavior.
- Repository basis `b493d29fff9ee286e808f3557a3d351c9245746c`: `src/summoningCore.js`, `src/summonControl.js`, `src/summonHostileCommands.js`, and `docs/START_NEXT_CHAT.md`. Existing implementation is preserved.
