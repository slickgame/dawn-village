# Medical content completion — v98

The original Medical Simple Pool is now fully purchasable when eligible:19 paid choices and2 free foundations. This does not include the eight newer Toxins expansion rows, later-only Medical techniques or S rank. The full creator is NOT complete; see creator-content-checklist-v98.md.

| Newly playable move | Rank / TP | Base Chakra | Signs | Cooldown | Exact package |
|---|---|---:|---:|---:|---|
| Nerve Tap | C /2 |6|1|1|Power8 contact,55-base Medical application chance for Slow20%,2 target turns |
| Precision Palm | C /2 |7|1|1|Power16 contact,45-base Medical application chance for Damage Down10%,2 target turns |
| Chakra Scalpel | B /3 |10|3|1|Power24 hybrid contact,40-base Medical chance for Bleed;20% of positive post-defense damage per tick,3 target-turn starts |
| Trauma Guard | B /3 |12|5|3|Reduce the next positive direct hit by30%; survives until consumed |
| Regenerative Surge | A /5 |20|9|4|Base32 heal, then20% of the final nominal initial heal at each of3 target-turn starts; requires Cellular Mend |
| Recovery Wave | A /5 |22|10|4|Base22 heal to all conscious allies, across bands |
| Battle Stimulant | A /5 |22|8|4|All conscious allies gain Damage Up10% and Speed Up15% for2 own turns |

## Numerical integration

Effective curve from Combat Calibration row7: E(a)=min(a,60)+0.5*min(max(a−60,0),20)+0.25*min(max(a−80,0),20), clamped raw0–100.

Medical Potency=0.35*E(Control)+0.65*E(Medical Arts). Creator Medical healing now uses base*(1+potency/100), with self80%, Poison reduction and final integer rounding. This intentionally increases older creator heals that previously used flat base values. All creator Medical heals share this rule.

Medical Effect Score=0.40*E(Control)+0.60*E(Medical Arts); physiological application=clamp10–95(base+0.25*(score−E(target Vitality))). Nerve Tap/Precision Palm use Strength and Taijutsu for damage. Chakra Scalpel uses70% effective Control/30% Strength and70% effective Medical/30% Taijutsu in the canonical multiplicative base-damage formula. Existing combat variance and defense layers still apply; unrelated older damage paths have not been globally rewritten.

Working creator decision: selecting Medical Arts supplies70 Medical proficiency, matching the prior framework's proposed creation cap. This is a balance calibration choice, not a claim the old approximate plan fixed exactly70. It is saved explicitly; legacy Medical Jōnin without a stored score use the same fallback. It leaves room to100. Primary/secondary Taijutsu access gates remain for offensive medicine, and ordinary A-rank specialty gates remain. No new attribute-budget controls were added in this content pass.

## Effects and persistence

Bleed and this Regeneration use persisted start-of-own-turn processing. Reopening a save or repeating action/preview queries cannot give extra ticks. A Bleed KO prevents the action and cannot be reversed by Regeneration. They do not tick again at turn end. Existing summon Regeneration keeps its authored old timing. Stronger/longer Bleed/Regeneration is preserved.

Trauma Guard consumes only on positive direct damage after barriers. Damage-over-time and fully absorbed hits do not spend it. When Pain Suppression also exists, the stronger Trauma Guard applies to that hit; the two reductions do not compound and Pain Suppression remains for later hits. The status UI says next hit rather than an invented long duration.

Party support excludes enemies and incapacitated actors. Touch techniques still require the same band. Healing never revives, stabilizes, erases injuries or silently adds techniques to existing characters. All attacks retain positive-HP rider gates, normal casting reservations and cooldowns.

## Validation and scope

166 regression tests pass, including10 focused v98 cases: creator grants/gates, source formulas, positive-damage rider checks, three start ticks, protection consumption, party targeting, Bleed KO, same-band rejection and an A-rank cast through save/reload with one payment. Both edited JSX components compile. Existing tests for flat healing were updated to independently calculated potency results.

No fresh live visual campaign test performed. Vercel status is recorded after commit. PR38 stays draft/unmerged. The upcoming UI redesign is deferred until the entire source-row completion checklist is closed; this release only adds content and accurate effect/proficiency text.

Source reads: Medical Simple Pool A1:T45; Medical Arts Calibration A1:R35; Scaling Rules rows123–125,104–106; Combat Calibration A1:L8. Prior Medical framework: docs/medical-arts-specialty-framework-2026-09-27.md. No source numerical workbook cells edited.
