# Attribute HP and Damage Calibration Baseline

Project: Village in the Dawn / Dawn Village  
Status: Recommended planning calibration companion. Not implemented gameplay and not a claim of completed balance testing.  
Branch: `feature/mission-routes-v33`; keep draft PR #38 unmerged.

This companion turns the approved attribute framework into concrete HP, damage and test targets before proficiency design. It does not replace the approved shared diminishing-return curve or redefine technique rank as pure damage.

## 1. Decision

Keep the approved Vitality formula unchanged:

`Maximum HP = round(40 + 2 × E(Vitality))`

Normal raw Vitality remains capped at 100, so normal playable shinobi and ordinary human NPCs cap at **190 HP** from Vitality. Encounter-specific bosses, transformations or exceptional states may use an explicit HP modifier instead of breaking the normal attribute cap.

Keep the approved offensive structure:

`Damage before situational modifiers = move power × attribute multiplier × proficiency multiplier`

`Attribute multiplier = 1 + E(relevant attribute) / 100`

`Proficiency multiplier = 1 + 0.004 × E(relevant proficiency)`

Recommended first-pass resolver convention:

`Final damage = round(base scaled damage × situational modifiers × mitigation × variance × critical multiplier)`

- Damage variance: uniform **0.90–1.10**.
- Default critical chance: **5%**.
- Default critical multiplier: **×1.5**.
- A landed damaging move with positive power deals at least 1 HP after mitigation unless an explicit defense cancels the hit.
- Round maximum HP and maximum chakra to the nearest whole number.
- Round final damage and healing to the nearest whole number.
- Round the final payable chakra cost **up** so low Control inefficiency is not erased by rounding.
- Display final hit/effect chances as whole percentage points after the full formula.

The exact final resolver can be tuned after automated comparison, but these conventions are the recommended baseline.

## 2. HP checkpoints

| Raw Vitality | Effective Vitality | Max HP |
| ---: | ---: | ---: |
| 0 | 0 | 40 |
| 20 | 20 | 80 |
| 40 | 40 | 120 |
| 50 | 50 | 140 |
| 60 | 60 | 160 |
| 70 | 65 | 170 |
| 80 | 70 | 180 |
| 90 | 72.5 | 185 |
| 100 | 75 | 190 |

This gives meaningful early Vitality investment while the 60/80 diminishing-return points prevent late investment from scaling HP without limit.

## 3. Reference Genin damage check

Use a neutral calibration Genin with raw Vitality 50, relevant offensive attribute 50 and relevant proficiency 50.

- Max HP: **140**.
- Attribute multiplier: **×1.50**.
- Proficiency multiplier: **×1.20**.
- Combined pre-mitigation damage multiplier: **×1.80**.

The current catalogue therefore lands in a useful range without rewriting its base powers:

| Current move | Power | Mean pre-mitigation damage | ±10% damage band | Approx. clean hits to 140 HP |
| --- | ---: | ---: | ---: | ---: |
| Straight Punch | 7 | 12.6 → 13 | 11–14 | 11 |
| Sweeping Kick | 9 | 16.2 → 16 | 15–18 | 9 |
| Projected Strike | 11 | 19.8 → 20 | 18–22 | 7 |
| Driving Strike | 12 | 21.6 → 22 | 19–24 | 7 |
| Ember Shot | 13 | 23.4 → 23 | 21–26 | 6 |
| Chakra Burst | 14 | 25.2 → 25 | 23–28 | 6 |
| Crosscut | 15 | 27.0 → 27 | 24–30 | 6 |
| Mutant Cat Form: Swipe (C) | 24 | 43.2 → 43 | 39–48 | 4 |

A 20,000-trial planning simulation per move, using the current listed move accuracies, 5% critical chance, ×1.5 critical damage and the recommended ±10% variance, produced these median actions to KO the 140-HP reference target:

- Straight Punch: 12 actions.
- Sweeping Kick: 9 actions.
- Projected Strike: 8 actions.
- Driving Strike: 7 actions.
- Ember Shot: 7 actions.
- Chakra Burst: 6 actions.
- Crosscut: 6 actions.
- Mutant Cat Form: Swipe: 4 actions.

These are analytical planning results only, not production-resolver validation.

## 4. Reference offensive power bands

Technique rank still represents difficulty, execution and utility rather than pure damage. The following bands are **reference offensive bands**, not mandatory rank definitions or hard ceilings:

| Technique tier | Typical damaging power |
| --- | ---: |
| E/basic attack | 6–10 |
| D | 8–15 |
| C | 14–24 |
| B | 20–32 |
| A | 28–42 |
| S | 38–55 |

Overlap is intentional. A high-utility move can sit below its tier's normal damage band or deal zero damage. A pure-damage move can sit near the top. Strong status attacks should normally trade damage for utility through lower power or an explicit damage scale.

At capped raw attribute 100 and proficiency 100, the combined offensive multiplier is ×2.275. A power-55 attack averages about 125 damage before mitigation against a 190-HP capped target. With the default critical and ±10% variance, an equal-cap one-shot is possible only in a small high-roll critical tail (about 2.3% of landed raw damage rolls in the planning model), so high-rank attacks can feel lethal without making equal-rank full-health one-shots routine.

## 5. Hits-to-KO balance gates

Use these as tuning targets for matched attacker/defender profiles before special vulnerabilities, elemental advantages, setup bonuses or Guard:

- Free/basic E attack: roughly **8–12 landed hits**.
- Ordinary D pure-damage attack: roughly **5–7 landed hits**.
- D attack carrying a meaningful status or control effect: roughly **7–10 landed hits**, unless the status chance/effect is intentionally weak.
- Ordinary C damaging attack: roughly **3–5 landed hits**.
- Ordinary B damaging attack: roughly **3–4 landed hits**.
- Ordinary A damaging attack: roughly **2–3 landed hits**.
- S-rank damaging attack: generally **2–3 landed hits** against an equal-rank healthy target; a one-shot should normally require a critical, setup, vulnerability, exceptional move rule or a substantial rank mismatch.

These are reference gates, not universal move requirements. Area attacks, multi-hit techniques, summons, damage-over-time, delayed casts and setup moves need their own total-value accounting.

In four-person combat, matched D-rank focus fire should usually threaten a normal Genin in about two to three coordinated team cycles rather than one unavoidable opening volley.

## 6. Chakra and healing cross-checks

At raw Chakra 50, the approved reserve formula gives **70 maximum chakra**.

At raw Control 50, the approved efficiency formula plus ceiling rounding gives:

| Base chakra cost | Payable cost | Full casts from 70 chakra before recovery |
| ---: | ---: | ---: |
| 8 | 10 | 7 |
| 10 | 12 | 5 |
| 12 | 14 | 5 |

This keeps D-rank jutsu repeatable but not free. High Control improves efficiency while never reducing a technique below its listed base cost, so the Chakra attribute retains a distinct reason to exist.

Current Healing Palm's fixed 20 HP is about 14% of the 140-HP reference Genin and about 11% of a 180-HP high-Vitality shinobi. That is a reasonable D-rank starting heal before Control + Medical Arts proficiency scaling is added.

## 7. Other attribute sanity checks

The approved Agility curve remains restrained enough to test rather than redesign immediately:

- Raw Agility 40: speed 116, evasion contribution 6 percentage points.
- Raw Agility 100: speed 130, evasion contribution 11.25 percentage points.

That is about a 12% speed increase from raw 40 to the normal cap, plus 5.25 additional evasion points. It improves both action economy and defense without automatically doubling turns.

The approved Resolve/Genjutsu application formula also stays bounded. Even the maximum normal effective-value gap contributes at most 11.25 percentage points from Resolve and 7.5 from Genjutsu proficiency before the move's base chance and clamp, so matchup stats matter without replacing technique identity.

## 8. Required balance testing before implementation is called balanced

Do the following when the new formulas are actually wired into the production resolver:

1. Deterministic table tests at raw 20, 40, 50, 60, 80 and 100 for HP, chakra, effective values, damage multipliers, speed, evasion and Control efficiency.
2. At least 10,000 resolver trials per representative attack profile to compare previewed hit/damage ranges with observed outcomes.
3. Same-rank and cross-rank matchups for Genin, Chūnin and Jōnin reference profiles.
4. Four-person focus-fire tests, including Guard, cover, Substitution, healing, status control and elemental modifiers.
5. Damage-per-chakra comparisons for pure-damage, high-accuracy, status and defensive jutsu.
6. Verify that Agility does not dominate total actions, Control does not replace Chakra investment, and high Vitality does not make support/healing trivial.
7. Verify old saves and existing above-ceiling values are preserved without destructive normalization.

The current catalogue does not need a wholesale base-power rewrite before this test. Start with current powers and retune only moves that fail the gates.

## 9. What remains open

The attribute framework is solid enough to move on to proficiency design. Remaining attribute-adjacent items can be finalized alongside the relevant proficiency/system rather than blocking that work:

- exact Perception mission-check coefficients and DC presentation;
- general non-Genjutsu debuff resistance coefficients;
- difficult/incompletely-mastered technique execution formula and failure costs;
- exact healing scaling with Control + Medical Arts;
- explicit boss/exceptional HP modifiers and any above-100 exceptional rules;
- migration/feature-gating details when implementation begins.

Next design task: define the proficiency families, their 0–100 progression, diminishing-return interaction, accuracy/status contributions, learning-by-use gains, training gains, rank expectations and specialization ceilings.
