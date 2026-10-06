# Genjutsu creator chains — v103

Adds six canonical prerequisite moves and unlocks the two previously tested A-rank expansion techniques. Core expansion is now **25/30 playable**. This is a combat/creator implementation, not a claim that every narrative or future specialty extension is complete.

Source: planning workbook Moves!A27:AU32, read October 6, 2026, preserved in `genjutsu-source-v103.json`. Source costs, ranks, cooldowns and base contest chances are retained. The old rows describe many effects qualitatively and label signs only Fast/Normal/Slow (with Immediate classifications in later columns). **All exact sign counts, effect magnitudes, fixed durations, bind margin/immunity, fear trait modifiers, and sensor stability mapping below are working implementation decisions**, not previously locked spreadsheet rules. No workbook numerical rules were overwritten.

| Technique | Rank / TP | Chakra | Signs | Cooldown | Zero-damage effect |
|---|---|---:|---:|---:|---|
| False Opening | D / 1 | 6 | 1 | 1 | Caster-only +10 accuracy before caps on next damaging attempt against recipient; two target turns |
| Echoing Footsteps | D / 1 | 5 | 2 | 1 | Perception −10; Analyze inconclusive; two target turns |
| Blurred Distance | C / 2 | 8 | 3 | 2 | Ranged accuracy −15; voluntary formation recovery +10 per band; two target turns |
| Binding Image | C / 2 | 10 | 3 | 2 | Low margin: Slow 20%, one target turn. Margin 25+: movement-only Bind, one target turn |
| Dread Reflection | B / 3 | 16 | 5 | 3 | Resolve −10, accuracy −10, HP damage output −15%, two turns; margin 25+ adds Delay 10 |
| Sensory Static | C / 2 | 10 | 3 | 2 | Perception −15 and unreliable Analyze, two turns; new application checks active cast stability |
| Fractured Battlefield | A / 5 | 27 | 8 | 4 | 1–3 enemies in one band; independent contest each; accuracy −15 and Slow 20%, two turns |
| Hollow Victory | A / 5 | 24 | 7 | 4 | One enemy; damage output −20% for two turns and instant Delay 15 |

## Creator chains

- False Opening → Echoing Footsteps → Sensory Static → Fractured Battlefield: **9 TP / 4 purchases**.
- False Opening → Binding Image → Dread Reflection → Hollow Victory: **11 TP / 4 purchases**.
- Dread alternatively accepts Blurred Distance, after False Opening → Echoing Footsteps: complete Hollow chain **12 TP / 5 purchases**.
- D/C/B minimum Genjutsu 20/35/50; A requires Primary Genjutsu 65. Existing 14 TP/seven-purchase limits remain. The OR prerequisite is validated during finalization, so removing either dependency cannot bypass the other required chain.
- New entries hydrate from saved purchased techniques; old characters are not automatically granted moves.

## Combat and counterplay

One cast contest per recipient, without an extra ordinary hit roll. Hidden targets still require squad detection. Clone behavior, costs, cooldowns, and shared Delay cap use the existing engine. Misses do not apply a package. Genjutsu Release removes all ongoing effects from the selected illusion group, never rewinds instant Delay. Stronger same-family penalties remain in place instead of being downgraded.

Perception is projected for physical/weapon accuracy, Genjutsu resistance and gauge speed without editing saved base stats. Dread projects Resolve for Genjutsu resistance and Release. Analyze explicitly previews and logs inconclusive results under either sensory interference move; it does not record or expose new enemy profiles or erase previously learned ones. Penalties are visible in status text.

Binding Image never skips an entire action or prevents Release. Strong success prevents formation movement only; attacks from a legal current band remain available. A saved `illusionBindReadyAt` prevents refreshing or immediately reapplying the bind until two target turns after application. Protected targets receive Slow instead. Release does not erase this protection.

Dread records repeated attempts per target/move: −10 points each up to −30. `fearless` / `Fearless` trait means immunity; `fearResistant` / `Fear Resistant` trait subtracts 30 chance points. No hidden memories or forced commands are generated.

New Sensory Static on a target forming signs invokes a separate stability roll through the normal timeline interruption path. Working chance: clamp(40 − .15×(Resolve−50) − .15×(Control−50) − .1×proficiency, 10, 65), combined by maximum with simultaneous existing hit/control interruption pressure. Existing reserved-chakra refund and gauge-recovery rules apply. A failed cast contest does not trigger stability. Noncasting targets do not take this extra roll.

## Explicit remaining source integration

The current encounter engine has no ambiguous-auditory-target selection model, mission infiltration dialogue hooks, or generic maintained-technique/sensor confidence tiers. Echoing Footsteps does not force random legal/illegal targets; future ambiguous-target encounters and full Sensory Arts integration remain open in the full checklist. Static currently checks hand-sign casts, not a fictional maintained-technique registry. Single-target versions satisfy the source's single/area alternative; there is no unlisted area variant. Source margin-scaled magnitudes are resolved as fixed working values except the explicitly implemented Binding/Dread tiers. These limitations are not silently marked finished.

## Validation and remaining work

214 focused/regression tests pass, including nine new Genjutsu chain tests and the existing A-rank group/Release tests. New tests cover creator/save hydration, one contest and zero damage, read-only preview, opening consumption, sensory projection, voluntary movement penalties, bind recovery after Release, fear resistance, inconclusive Analyze, and actual timeline cast interruption with exact chakra refund. Relevant JSX compilation passes. No fresh live campaign/browser verification was performed; earlier automatic review blocked potentially overwriting a campaign.

Remaining five core expansion entries: Chakra Tether Rescue, Flamebreak Wave, Crosswind Screen, Vacuum Spear, Gale Front, with real prerequisite lines. Then full Puppetry including Medical coating delivery, remaining Sensory/Sealing/confirmed Tools, and eligible B/A Summoning. The complete source checklist remains authoritative. UI concepts require approval after content closure; no redesign in this release. PR #38 stays draft/unmerged. Existing unrelated CI startup, adult-Genin intro-age and older formula discrepancies remain open.

Additional formation, summon-tactics and timeline suites: 40 pass, four fail. Running the failing suites against the untouched v102 source reproduces the same four failures: three v89 JSON comparisons differ only on an undefined toxinCoating key (introduced before v103); the older v10 live-countdown fixture expects a pending cast that is absent. These are tracked baseline test failures, not claimed fixed. Total checks across both runs: **254 pass / 4 baseline failures**. Formation and v90 summon control suites pass.
