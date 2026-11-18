# Canonical creator reconciliation — v178

The live starting matrix captured on 2026-11-18 has **223 unique source IDs**. It marks **193 eligible for creation** (8 Free, 122 Yes, 63 Conditional) and 30 excluded. These counts use the full matrix once. The older 116-row supplement used a narrower scope. [Starting Eligibility Matrix](https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit#gid=1290879049)

| Creator-eligible rows | Count | Meaning |
| --- | ---: | --- |
| Exact source identity | 193 | The runtime declares the same source ID or summon ID. 193 have a verified legal starting build. |
| Alias review | 0 | Matching label/family or a documented overlap. Keep the source row open until effects and access are compared. |
| Conflicting matches | 0 | Multiple runtime options could claim the row. |
| Runtime only | 0 | A definition exists outside the current creator catalogue and its free equipment foundations. |
| No direct match | 0 | No exact source identity or defensible named candidate was found. Compare behavior before creating anything new. |

The named matches point to **193 distinct runtime IDs**. An exact ID and a creator test demonstrate lookup, prerequisites and handoff. Effects, mission availability, saved state and UI still require their own checks.

**Foundations and Body Flicker:** 9/9 rows have an exact source identity and legal starting build. Later Shadow Clone branches remain outside creation.

**Taijutsu and Bukijutsu:** 29/29 rows have an exact source identity and verified creator access at the listed rank and TP. See [the physical techniques crosswalk](./physical-creator-v176.md) for combat parity and tuning decisions.

**Genjutsu and Medical Ninjutsu:** 14/14 rows have an exact source identity and verified rank, TP and starting build. See [the Genjutsu and Medical crosswalk](./mind-medicine-creator-v177.md) for encounter mechanics and remaining integrations.

**General and elemental Ninjutsu:** 20/20 rows verify at the listed rank and TP. See [the Ninjutsu crosswalk](./ninjutsu-creator-v178.md) for the final batch and working tuning.

Every creator-eligible source row has a unique starting identity at its stated rank and TP. Campaign effects and the fresh-save playthrough follow.

Regenerate with `node scripts/generate-canonical-creator-audit-v178.mjs`. It reads the committed workbook snapshots, resolves source IDs and conservative alias candidates from the live catalogue, and runs each reported starting build through the creator’s own validation and finalization. No production state or workbook cells are changed.

## Foundations and Body Flicker

| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| `NIN-001` | Transformation Technique | E / Free | Exact source identity | `transformation` | 0 TP / 0 · universal curriculum | Verify effect, restrictions and persistence against the authored row. |
| `NIN-002` | Clone Technique | E / Free | Exact source identity | `clone-technique` | 0 TP / 0 · universal curriculum | Verify effect, restrictions and persistence against the authored row. |
| `NIN-003` | Substitution Technique | E / Free | Exact source identity | `substitution` | 0 TP / 0 · universal curriculum | Verify effect, restrictions and persistence against the authored row. |
| `TAI-001` | Straight Strike | E / Free | Exact source identity | `straight-punch` | 0 TP / 0 · universal curriculum | Verify effect, restrictions and persistence against the authored row. |
| `BUK-001` | Kunai Throw | E / Free | Exact source identity | `kunai-throw` | 0 TP / 0 · equipped starting kunai pouch | Verify effect, restrictions and persistence against the authored row. |
| `GEN-016` | Genjutsu Release | E / Free | Exact source identity | `genjutsu-release` | 0 TP / 0 · universal curriculum | Verify effect, restrictions and persistence against the authored row. |
| `NIN-004` | Body Flicker Technique | D / Yes | Exact source identity | `body-flicker` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire · body-flicker | Verify effect, restrictions and persistence against the authored row. |
| `NIN-013` | Body Flicker: Feint Step | C / Conditional | Exact source identity | `body-flicker-feint-step` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire · body-flicker → body-flicker-feint-step | Verify effect, restrictions and persistence against the authored row. |
| `NIN-014` | Body Flicker: Rescue Dash | C / Conditional | Exact source identity | `body-flicker-rescue-dash` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire · body-flicker → body-flicker-rescue-dash | Verify effect, restrictions and persistence against the authored row. |

## Taijutsu and Bukijutsu batch

| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| `TAI-002` | Low Sweep | D / Yes | Exact source identity | `sweeping-kick` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-004` | Guard Breaker | C / Yes | Exact source identity | `guard-breaker` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-005` | Counterstep | C / Yes | Exact source identity | `counterstep` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-007` | Whirlwind Kick | C / Yes | Exact source identity | `whirlwind-kick` | 4 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-008` | Chakra-Driven Palm | B / Yes | Exact source identity | `chakra-driven-palm` | 5 TP / 2 · Taijutsu/Ninjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-010` | Hook Strike | D / Yes | Exact source identity | `hook-strike` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-011` | Rising Knee | D / Yes | Exact source identity | `rising-knee` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-012` | Spinning Heel | C / Yes | Exact source identity | `spinning-heel` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-013` | Shoulder Throw | D / Yes | Exact source identity | `shoulder-throw` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-014` | Leg Reap | D / Yes | Exact source identity | `leg-reap` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-015` | Clinch Break | C / Yes | Exact source identity | `clinch-break` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-016` | Guard Counter | C / Yes | Exact source identity | `guard-counter` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-017` | Rush Combo | C / Yes | Exact source identity | `rush-combo` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-018` | Burst Step | D / Yes | Exact source identity | `burst-step` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `BUK-002` | Shuriken Volley | D / Yes | Exact source identity | `shuriken-volley` | 1 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Shuriken | Verify effect, restrictions and persistence against the authored row. |
| `BUK-003` | Wire Snare | D / Yes | Exact source identity | `wire-snare` | 1 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-004` | Explosive Tag Kunai | C / Yes | Exact source identity | `explosive-tag-kunai` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Kunai | Verify effect, restrictions and persistence against the authored row. |
| `BUK-005` | Senbon Barrage | C / Yes | Exact source identity | `senbon-barrage` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Senbon | Verify effect, restrictions and persistence against the authored row. |
| `BUK-101` | Sword Quickdraw | D / Yes | Exact source identity | `sword-quickdraw` | 1 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-102` | Crosscut | C / Conditional | Exact source identity | `crosscut` | 3 TP / 2 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-103` | Deflecting Guard | C / Conditional | Exact source identity | `deflecting-guard` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-011` | Ricochet Throw | C / Yes | Exact source identity | `ricochet-throw` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword, Perception 85 | Verify effect, restrictions and persistence against the authored row. |
| `BUK-013` | Explosive Tag Volley | C / Yes | Exact source identity | `explosive-tag-volley` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-014` | Senbon Nerve Strike | C / Conditional | Exact source identity | `senbon-nerve-strike` | 2 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Senbon, Senbon anatomy training | Verify effect, restrictions and persistence against the authored row. |
| `BUK-110` | Quickdraw Counter | B / Conditional | Exact source identity | `quickdraw-counter` | 4 TP / 2 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-112` | Guard Break Cleave | B / Conditional | Exact source identity | `guard-break-cleave` | 6 TP / 3 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `BUK-210` | Staff Sweep | C / Conditional | Exact source identity | `staff-sweep` | 3 TP / 2 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Staff | Verify effect, restrictions and persistence against the authored row. |
| `TAI-020` | Retreating Kick | D / Yes | Exact source identity | `retreating-kick` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `TAI-021` | Driving Shoulder | C / Yes | Exact source identity | `driving-shoulder` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |

## Genjutsu and Medical Ninjutsu batch

| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| `GEN-007` | Shattered Focus | B / Yes | Exact source identity | `shattered-focus` | 7 TP / 4 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-010` | False Footing | D / Yes | Exact source identity | `false-footing` | 1 TP / 1 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-011` | Phantom Double | D / Yes | Exact source identity | `phantom-double` | 1 TP / 1 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-012` | Distant Voice | D / Yes | Exact source identity | `distant-voice` | 1 TP / 1 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-013` | Looping Corridor | C / Yes | Exact source identity | `looping-corridor` | 3 TP / 2 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-014` | Fear Echo | C / Yes | Exact source identity | `fear-echo` | 2 TP / 1 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-017` | Ally Release | D / Yes | Exact source identity | `ally-release` | 1 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-001` | Field Stabilization | D / Yes | Exact source identity | `field-stabilization` | 1 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-002` | Mystical Palm Technique | C / Yes | Exact source identity | `mystical-palm-technique` | 3 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-003` | Chakra Scalpel | B / Conditional | Exact source identity | `chakra-scalpel-precision` | 7 TP / 4 · Ninjutsu/Taijutsu, Medical Arts, Fire, Control 90 | Verify effect, restrictions and persistence against the authored row. |
| `MED-010` | Chakra Diagnostic | D / Yes | Exact source identity | `chakra-diagnostic` | 1 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-011` | Wound Closure | D / Yes | Exact source identity | `wound-closure` | 2 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-012` | Hemorrhage Control | C / Conditional | Exact source identity | `hemorrhage-control` | 4 TP / 3 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `MED-014` | Pain Suppression | C / Yes | Exact source identity | `combat-pain-suppression` | 3 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |

## Final Ninjutsu batch

| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| `NIN-010` | Chakra Suppression | D / Yes | Exact source identity | `chakra-signature-suppression` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-011` | Chakra Pulse | D / Yes | Exact source identity | `chakra-pulse-scan` | 1 TP / 1 · Ninjutsu/Taijutsu, Sensory Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-017` | Chakra Burst | C / Yes | Exact source identity | `chakra-burst-shockwave` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-019` | Concealment Veil | C / Conditional | Exact source identity | `concealment-veil-squad` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-102` | Fire Release: Phoenix Ember Volley | C / Yes | Exact source identity | `phoenix-ember-volley` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-110` | Fire Release: Ember Shot | D / Yes | Exact source identity | `ember-shot` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-202` | Water Release: Flowing Guard | C / Yes | Exact source identity | `flowing-guard-current` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-210` | Water Release: Water Bullet | D / Yes | Exact source identity | `water-bullet` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-211` | Water Release: Water Whip | C / Yes | Exact source identity | `water-whip` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-214` | Water Release: Water Prison | B / Conditional | Exact source identity | `water-prison` | 6 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-301` | Earth Release: Stone Rampart | C / Yes | Exact source identity | `stone-rampart` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-302` | Earth Release: Ground Snare | C / Yes | Exact source identity | `ground-snare` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-310` | Earth Release: Stone Shot | D / Yes | Exact source identity | `stone-shot` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-312` | Earth Release: Mud Bind | C / Yes | Exact source identity | `mud-bind` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-313` | Earth Release: Stone Armor | C / Yes | Exact source identity | `stone-armor` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-510` | Lightning Release: Spark Needle | D / Yes | Exact source identity | `spark-needle-precision` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `NIN-511` | Lightning Release: Lightning Step | C / Yes | Exact source identity | `lightning-step` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `NIN-512` | Lightning Release: Static Field | C / Yes | Exact source identity | `static-field` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `NIN-215` | Water Release: Surging Current | C / Yes | Exact source identity | `surging-current` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-315` | Earth Release: Anchored Ground | C / Yes | Exact source identity | `anchored-ground` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |

## Other starting matrix rows

| Source | Technique | Rank / access | Match | Runtime ID | Verified build | Follow-up |
| --- | --- | --- | --- | --- | --- | --- |
| `NIN-012` | Chakra Guard | C / Yes | Exact source identity | `chakra-guard` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-018` | Chakra Thread | D / Yes | Exact source identity | `chakra-thread` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-111` | Fire Release: Flame Arc | C / Yes | Exact source identity | `flame-arc` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-112` | Fire Release: Fire Wall | C / Yes | Exact source identity | `fire-wall` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-113` | Fire Release: Cinder Mine | B / Conditional | Exact source identity | `cinder-mine` | 6 TP / 3 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Sword | Verify effect, restrictions and persistence against the authored row. |
| `NIN-114` | Fire Release: Furnace Wave | B / Yes | Exact source identity | `furnace-wave` | 6 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `NIN-212` | Water Release: Water Wall | C / Yes | Exact source identity | `water-wall` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-213` | Water Release: Slick Ground | C / Yes | Exact source identity | `slick-ground` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `NIN-311` | Earth Release: Earth Wall | C / Yes | Exact source identity | `earth-wall` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-314` | Earth Release: Ground Shift | B / Conditional | Exact source identity | `ground-shift` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `NIN-410` | Wind Release: Wind Blade | D / Yes | Exact source identity | `wind-blade` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `NIN-411` | Wind Release: Gust Step | C / Yes | Exact source identity | `gust-step` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `NIN-412` | Wind Release: Deflection Current | C / Yes | Exact source identity | `deflection-current` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `NIN-413` | Wind Release: Cutting Gale | B / Yes | Exact source identity | `cutting-gale` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `NIN-414` | Wind Release: Vacuum Pull | B / Yes | Exact source identity | `vacuum-pull` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `NIN-513` | Lightning Release: Nerve Shock | C / Yes | Exact source identity | `nerve-shock` | 3 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `NIN-514` | Lightning Release: Chain Arc | B / Yes | Exact source identity | `chain-arc` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `GEN-001` | False Opening | D / Yes | Exact source identity | `false-opening` | 1 TP / 1 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-002` | Echoing Footsteps | D / Yes | Exact source identity | `echoing-footsteps` | 2 TP / 2 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-003` | Blurred Distance | C / Yes | Exact source identity | `blurred-distance` | 4 TP / 3 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-004` | Binding Image | C / Yes | Exact source identity | `binding-image` | 3 TP / 2 · Ninjutsu/Taijutsu, Generalist, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-005` | Dread Reflection | B / Yes | Exact source identity | `dread-reflection` | 6 TP / 3 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `GEN-006` | Sensory Static | C / Yes | Exact source identity | `sensory-static` | 4 TP / 3 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `BUK-010` | Kunai Fan | D / Yes | Exact source identity | `kunai-fan` | 1 TP / 1 · Ninjutsu/Taijutsu, Ninja Tools, Fire, Kunai | Verify effect, restrictions and persistence against the authored row. |
| `FUU-001` | Storage Seal | D / Yes | Exact source identity | `storage-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Field or preparation use. Verify in its own UI and mission flow. |
| `FUU-002` | Minor Barrier Seal | D / Yes | Exact source identity | `minor-barrier-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-003` | Hindering Seal | D / Yes | Exact source identity | `hindering-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-004` | Disrupting Seal | D / Yes | Exact source identity | `disrupting-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-005` | Dulling Seal | D / Yes | Exact source identity | `dulling-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-006` | Fortifying Seal | D / Yes | Exact source identity | `fortifying-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-007` | Chakra Drag Seal | D / Yes | Exact source identity | `chakra-drag-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-008` | Repulsion Seal | D / Yes | Exact source identity | `repulsion-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-009` | Chakra Reserve Seal | D / Yes | Exact source identity | `chakra-reserve-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-010` | Expanded Storage Seal | C / Yes | Exact source identity | `expanded-storage-seal` | 3 TP / 2 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Field or preparation use. Verify in its own UI and mission flow. |
| `FUU-011` | Barrier Seal | C / Yes | Exact source identity | `barrier-seal` | 3 TP / 2 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-012` | Binding Seal | C / Yes | Exact source identity | `binding-seal` | 2 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-013` | Chakra Friction Seal | C / Yes | Exact source identity | `chakra-friction-seal` | 3 TP / 2 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-014` | Weakening Seal | C / Yes | Exact source identity | `weakening-seal` | 3 TP / 2 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-015` | Chakra Suppression Seal | B / Yes | Exact source identity | `chakra-suppression-seal` | 6 TP / 3 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-016` | Element Dampening Seal | B / Yes | Exact source identity | `element-dampening-seal` | 6 TP / 3 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-017` | Seal Break | B / Yes | Exact source identity | `seal-break` | 3 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-018` | Grand Storage Seal | A / Yes | Exact source identity | `grand-storage-seal` | 8 TP / 3 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Field or preparation use. Verify in its own UI and mission flow. |
| `FUU-019` | Barrier Array | A / Yes | Exact source identity | `barrier-array` | 8 TP / 3 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-020` | Lockdown Array | A / Yes | Exact source identity | `lockdown-array` | 7 TP / 2 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-021` | Chakra Lock Seal | A / Yes | Exact source identity | `chakra-lock-seal` | 11 TP / 4 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `SUM-001` | Summoning: Mito | D / Yes | Exact source identity | `call-SUM-001` | 1 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Frog | Verify effect, restrictions and persistence against the authored row. |
| `FUU-023` | Attraction Seal | D / Yes | Exact source identity | `attraction-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `FUU-024` | Anchoring Seal | D / Yes | Exact source identity | `anchoring-seal` | 1 TP / 1 · Ninjutsu/Taijutsu, Sealing Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-025` | Field Extraction | C / Yes | Exact source identity | `field-extraction` | 2 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-035` | Triage Pulse | B / Yes | Exact source identity | `triage-pulse` | 5 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-SEN-015` | Route Callout | D / Yes | Exact source identity | `route-callout` | 1 TP / 1 · Ninjutsu/Taijutsu, Sensory Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `SUM-002` | Summoning: Gamae | C / Yes | Exact source identity | `call-SUM-002` | 2 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Frog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-003` | Summoning: Numako | B / Yes | Exact source identity | `call-SUM-003` | 3 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Frog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-004` | Summoning: Buntao | A / Yes | Exact source identity | `call-SUM-004` | 5 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Frog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-007` | Summoning: Nagi | D / Yes | Exact source identity | `call-SUM-007` | 1 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Snake | Verify effect, restrictions and persistence against the authored row. |
| `SUM-008` | Summoning: Seki | C / Yes | Exact source identity | `call-SUM-008` | 2 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Snake | Verify effect, restrictions and persistence against the authored row. |
| `SUM-009` | Summoning: Moro | B / Yes | Exact source identity | `call-SUM-009` | 3 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Snake | Verify effect, restrictions and persistence against the authored row. |
| `SUM-010` | Summoning: Renga | A / Yes | Exact source identity | `call-SUM-010` | 5 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Snake | Verify effect, restrictions and persistence against the authored row. |
| `SUM-012` | Summoning: Mitsu | D / Yes | Exact source identity | `call-SUM-012` | 1 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Slug | Verify effect, restrictions and persistence against the authored row. |
| `SUM-013` | Summoning: Yura | C / Yes | Exact source identity | `call-SUM-013` | 2 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Slug | Verify effect, restrictions and persistence against the authored row. |
| `SUM-014` | Summoning: Nuri | B / Yes | Exact source identity | `call-SUM-014` | 3 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Slug | Verify effect, restrictions and persistence against the authored row. |
| `SUM-015` | Summoning: Kanna | A / Yes | Exact source identity | `call-SUM-015` | 5 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Slug | Verify effect, restrictions and persistence against the authored row. |
| `SUM-017` | Summoning: Kobu | D / Yes | Exact source identity | `call-SUM-017` | 1 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Monkey | Verify effect, restrictions and persistence against the authored row. |
| `SUM-018` | Summoning: Roku | C / Yes | Exact source identity | `call-SUM-018` | 2 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Monkey | Verify effect, restrictions and persistence against the authored row. |
| `SUM-019` | Summoning: Gaku | B / Yes | Exact source identity | `call-SUM-019` | 3 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Monkey | Verify effect, restrictions and persistence against the authored row. |
| `SUM-020` | Summoning: Tetsu | A / Yes | Exact source identity | `call-SUM-020` | 5 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Monkey | Verify effect, restrictions and persistence against the authored row. |
| `SUM-022` | Summoning: Maro | D / Yes | Exact source identity | `call-SUM-022` | 1 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Dog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-023` | Summoning: Rinbo | C / Yes | Exact source identity | `call-SUM-023` | 2 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Dog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-024` | Summoning: Kageo | B / Yes | Exact source identity | `call-SUM-024` | 3 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Dog | Verify effect, restrictions and persistence against the authored row. |
| `SUM-025` | Summoning: Gento | A / Yes | Exact source identity | `call-SUM-025` | 5 TP / 1 · Ninjutsu/Taijutsu, Summoning, Fire, Dog | Verify effect, restrictions and persistence against the authored row. |
| `PLN-NIN-701` | Focused Chakra Lance | B / Conditional | Exact source identity | `focused-chakra-lance` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-NIN-702` | Layered Chakra Guard | B / Conditional | Exact source identity | `layered-chakra-guard` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-NIN-703` | Chakra Tether Rescue | B / Conditional | Exact source identity | `chakra-tether-rescue` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-NIN-710` | Concentrated Chakra Cannon | A / Conditional | Exact source identity | `concentrated-chakra-cannon` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-NIN-711` | Chakra Shelter | A / Conditional | Exact source identity | `chakra-shelter` | 10 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-FIR-701` | Searing Bolt | B / Conditional | Exact source identity | `searing-bolt` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-FIR-710` | Flamebreak Wave | A / Conditional | Exact source identity | `flamebreak-wave` | 11 TP / 4 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-FIR-711` | White Ember Spear | A / Conditional | Exact source identity | `white-ember-spear` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WAT-701` | Pressure Jet | B / Conditional | Exact source identity | `pressure-jet` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WAT-702` | Flowing Bulwark | B / Conditional | Exact source identity | `flowing-bulwark` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WAT-710` | Crashing Current | A / Conditional | Exact source identity | `crashing-current` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WAT-711` | Deepwater Lance | A / Conditional | Exact source identity | `deepwater-lance` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Water | Verify effect, restrictions and persistence against the authored row. |
| `PLN-EAR-701` | Stone Hammer | B / Conditional | Exact source identity | `stone-hammer` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `PLN-EAR-702` | Bastion Shell | B / Conditional | Exact source identity | `bastion-shell` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `PLN-EAR-710` | Faultline Break | A / Conditional | Exact source identity | `faultline-break` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `PLN-EAR-711` | Rampart Enclosure | A / Conditional | Exact source identity | `rampart-enclosure` | 10 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Earth | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WIN-701` | Crosswind Screen | B / Conditional | Exact source identity | `crosswind-screen` | 6 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WIN-710` | Vacuum Spear | A / Conditional | Exact source identity | `vacuum-spear` | 9 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `PLN-WIN-711` | Gale Front | A / Conditional | Exact source identity | `gale-front` | 10 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Wind | Verify effect, restrictions and persistence against the authored row. |
| `PLN-LIT-701` | Thunderbolt Dart | B / Conditional | Exact source identity | `thunderbolt-dart` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `PLN-LIT-702` | Disrupting Current | B / Conditional | Exact source identity | `disrupting-current` | 6 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `PLN-LIT-710` | Thunderline Lance | A / Conditional | Exact source identity | `thunderline-lance` | 8 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `PLN-LIT-711` | Storm Circuit | A / Conditional | Exact source identity | `storm-circuit` | 9 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Lightning | Verify effect, restrictions and persistence against the authored row. |
| `PLN-TAI-701` | Driving Elbow | B / Conditional | Exact source identity | `driving-elbow` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-TAI-702` | Breaker Combination | B / Conditional | Exact source identity | `breaker-combination` | 3 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-TAI-710` | Crushing Advance | A / Conditional | Exact source identity | `crushing-advance` | 8 TP / 2 · Taijutsu/Ninjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-TAI-711` | Relentless Combination | A / Conditional | Exact source identity | `relentless-combination` | 8 TP / 2 · Taijutsu/Ninjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-GEN-701` | False Pursuit | B / Conditional | Exact source identity | `false-pursuit` | 3 TP / 1 · Ninjutsu/Genjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-GEN-710` | Fractured Battlefield | A / Conditional | Exact source identity | `fractured-battlefield` | 9 TP / 4 · Genjutsu/Ninjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-GEN-711` | Hollow Victory | A / Conditional | Exact source identity | `hollow-victory` | 11 TP / 4 · Genjutsu/Ninjutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-001` | Puppet Deployment | D / Free | Exact source identity | `puppet-deployment` | 0 TP / 0 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-002` | Puppet Strike | E / Free | Exact source identity | `puppet-strike` | 0 TP / 0 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-010` | Threaded Step | D / Conditional | Exact source identity | `threaded-step` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-011` | Puppet Brace | D / Conditional | Exact source identity | `puppet-brace` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-012` | Hooking Arm | D / Conditional | Exact source identity | `hooking-arm` | 1 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-020` | Needle Chamber | C / Conditional | Exact source identity | `needle-chamber` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-021` | Pincer Assault | C / Conditional | Exact source identity | `pincer-assault` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-022` | Field Rigging | C / Conditional | Exact source identity | `field-rigging` | 2 TP / 1 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-030` | Binding Frame | B / Conditional | Exact source identity | `binding-frame` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-031` | Shelter Frame | B / Conditional | Exact source identity | `shelter-frame` | 4 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-032` | Spiral Combination | B / Conditional | Exact source identity | `spiral-combination` | 5 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-040` | Grand Needle Array | A / Conditional | Exact source identity | `grand-needle-array` | 7 TP / 2 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-PUP-041` | Fortress Frame | A / Conditional | Exact source identity | `fortress-frame` | 9 TP / 3 · Ninjutsu/Taijutsu, Puppetry, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-070` | Venom Coating | D / Conditional | Exact source identity | `venom-coating` | 1 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-071` | Toxin Assessment | D / Conditional | Exact source identity | `toxin-assessment` | 1 TP / 1 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-072` | Numbing Coating | C / Conditional | Exact source identity | `numbing-coating` | 3 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-073` | Irritant Coating | C / Conditional | Exact source identity | `irritant-coating` | 3 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-074` | Debilitating Coating | B / Conditional | Exact source identity | `debilitating-coating` | 6 TP / 3 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-075` | Toxin Suppression | B / Conditional | Exact source identity | `toxin-suppression` | 4 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-076` | Concentrated Venom | A / Conditional | Exact source identity | `concentrated-venom` | 11 TP / 4 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |
| `PLN-MED-077` | Broad Antitoxin Treatment | A / Conditional | Exact source identity | `broad-antitoxin-treatment` | 8 TP / 2 · Ninjutsu/Taijutsu, Medical Arts, Fire | Verify effect, restrictions and persistence against the authored row. |

## Excluded in the workbook

| Source | Technique | Classification | Workbook note | Creator audit |
| --- | --- | --- | --- | --- |
| `NIN-005` | Shadow Clone Technique | Later Training | Requires Clone mastery, strong Chakra/Control, mentor/scroll. | Preserve workbook exclusion. |
| `NIN-006` | Multi Shadow Clone Technique | Restricted | Dangerous restricted technique; never normal creation. | Preserve workbook exclusion. |
| `NIN-015` | Shadow Clone Relay | Later Training | Cannot start without advanced clone route. | Preserve workbook exclusion. |
| `NIN-016` | Shadow Clone Guard Switch | Later Training | Advanced clone branch. | Preserve workbook exclusion. |
| `NIN-101` | Fire Release: Ember Shot | Duplicate Candidate | Legacy duplicate of NIN-110; retire from selection. | Preserve workbook exclusion. Compare the separate playable label match: ember-shot. |
| `NIN-103` | Fire Release: Flame Wall | Duplicate Candidate | Legacy higher-rank wall overlaps NIN-112; consolidate. | Preserve workbook exclusion. |
| `NIN-201` | Water Release: Water Bullet | Duplicate Candidate | Legacy duplicate of NIN-210. | Preserve workbook exclusion. Compare the separate playable label match: water-bullet. |
| `NIN-401` | Wind Release: Cutting Gust | Duplicate/Variant Review | Overlaps basic Wind projectile role with NIN-410; decide one canonical basic. | Preserve workbook exclusion. |
| `NIN-402` | Wind Release: Tailwind Step | Duplicate/Variant Review | Overlaps NIN-411 Gust Step; consolidate. | Preserve workbook exclusion. |
| `NIN-501` | Lightning Release: Static Needle | Duplicate/Variant Review | Overlaps NIN-510 basic Lightning projectile. | Preserve workbook exclusion. |
| `NIN-502` | Lightning Release: Flash Step | Duplicate/Variant Review | Overlaps NIN-511 Lightning Step. | Preserve workbook exclusion. Compare the separate playable label match: flash-step. |
| `TAI-003` | Rising Knee | Duplicate Candidate | Exact-name duplicate with TAI-011; retire one. | Preserve workbook exclusion. Compare the separate playable label match: rising-knee. |
| `TAI-006` | Shoulder Throw | Duplicate Candidate | Duplicate concept/name with TAI-013. | Preserve workbook exclusion. Compare the separate playable label match: shoulder-throw. |
| `TAI-019` | Limit Release: First Threshold | Restricted/Later Training | High injury risk; not creation. | Preserve workbook exclusion. |
| `GEN-008` | Mirror Feint | Later Training | Reaction technique should be earned later. | Preserve workbook exclusion. |
| `GEN-015` | Sleep Suggestion | Later Training | Too strong/control-heavy for creation. | Preserve workbook exclusion. |
| `BUK-201` | Staff Sweep | Duplicate Candidate | Duplicate of BUK-210. | Preserve workbook exclusion. Compare the separate playable label match: staff-sweep. |
| `BUK-012` | Wire Snare | Duplicate Candidate | Higher-rank duplicate of BUK-003; merge behavior. | Preserve workbook exclusion. Compare the separate playable label match: wire-snare. |
| `BUK-111` | Crosscut | Duplicate Candidate | Duplicate of BUK-102. | Preserve workbook exclusion. Compare the separate playable label match: crosscut. |
| `MED-004` | Poison Extraction | Later Training | Specialist treatment should be learned later. | Preserve workbook exclusion. |
| `MED-005` | Emergency Trauma Stabilization | Later Training | Too powerful/specialized for creation. | Preserve workbook exclusion. |
| `MED-013` | Antidote Infusion | Later Training | Depends on campaign materials/knowledge. | Preserve workbook exclusion. |
| `MED-015` | Emergency Stabilization | Later Training | Earned advanced rescue tool. | Preserve workbook exclusion. Compare the separate playable label match: emergency-stabilization. |
| `FUU-022` | Grand Containment Seal | Restricted | Approved restricted/endgame containment capstone; not creation. | Preserve workbook exclusion. |
| `SUM-005` | Summoning: Uru | Later Training | Approved earned Elder River Frog; not a creator purchase. Exact quest structure TBD. | Runtime definition is unavailable at creation. |
| `SUM-006` | Summoning: Daigoro | Restricted | Approved legendary Giant Frog apex; progression-only, once per mission, space-restricted. | Runtime definition is unavailable at creation. |
| `SUM-011` | Summoning: Sairen | Later Training | Approved earned Veiled Serpent Elder; progression-only and final normal Snake summon unless roster is explicitly reopened. | Runtime definition is unavailable at creation. |
| `SUM-016` | Summoning: Miyo | Later Training | Approved earned Great Slug Elder; whole-squad attrition control and contract mentorship; no stabilization/revival. | Runtime definition is unavailable at creation. |
| `SUM-021` | Summoning: Hakuzen | Later Training | Approved earned Elder Weaponmaster Monkey; broad accuracy drill, guarded retreat command, and contract mentorship. No S-rank apex planned. | Runtime definition is unavailable at creation. |
| `SUM-026` | Summoning: Sengo | Later Training | Approved earned Elder Trailmaster Hound; mark maintenance, three-ally pursuit positioning, one marked-threat redirect, and contract mentorship. No S-rank apex planned. | Runtime definition is unavailable at creation. |
