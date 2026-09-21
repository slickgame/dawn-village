# D-rank loot, growth limits and basic techniques

Draft PR #38, branch `feature/mission-routes-v33`. Keep draft and unmerged. Implements the user's balance request after the initial illustrated treasure/field-practice review. Numbers below are a playable calibration for review, not a final balance lock.

## Planning and art

Consulted the [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), particularly persistent gains, eligibility, elemental inspiration, throwing/medical prerequisites, and chest/item boundaries. Continue comparing actual game screens with the approved [picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) and [outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view). This pass reuses original approved scenery and portraits; no character art regeneration.

## Mission generation and reward tables

New packed cat/herb routes use version 45. Stages 6 and 12 remain mission-specific. Each other stage offers three distinct events, drawn by weight without replacement. The percentages below describe the first draw, not a guarantee of visited encounters; subsequent draws, reachable lanes, player selection and eligibility adaptation affect actual frequencies.

| Event | Initial weight |
| --- | ---: |
| Hand signs | 8% |
| Elemental development | 12% |
| Recovery | 12% |
| Supply search | 8% |
| Sparring | 8% |
| Instruction | 8% |
| Squad moment | 8% |
| Key | 8% |
| Chest | 6% |
| Throwing | 8% |
| Chakra control | 10% |
| First aid | 4% |

New-route keys and chests independently use Bronze 80%, Silver 18%, Gold 2%. Matching-tier keys still open one chest and are spent once. Keys persist across missions. No higher-tier substitution or carrying unopened chests is introduced.

| Chest | Contents | Chance within tier | Slots |
| --- | --- | ---: | ---: |
| Bronze | First Aid Kit ×1 | 30% | 1 |
| Bronze | Chakra Ration ×1 | 30% | 1 |
| Bronze | Smoke Bomb ×1 | 20% | 1 |
| Bronze | Stabilizing Salve ×1 | 10% | 1 |
| Bronze | Explosive Tag ×1 | 10% | 1 |
| Silver | Field Medicine ×1 | 30% | 1 |
| Silver | Concentrated Ration ×1 | 30% | 1 |
| Silver | First Aid Kit ×1 + Chakra Ration ×1 | 20% | 2 |
| Silver | Smoke Bomb ×2 | 10% | 2 |
| Silver | Explosive Tag ×2 | 10% | 2 |
| Gold | Field Medicine ×1 + Concentrated Ration ×1 | 40% | 2 |
| Gold | Field Medicine ×2 | 25% | 2 |
| Gold | Concentrated Ration ×2 | 25% | 2 |
| Gold | Field Medicine ×1 + Concentrated Ration ×1 + Smoke Bomb ×1 | 10% | 3 |

The encounter holds one saved bundle. One carrier takes the whole bundle, makes an explicit swap, or leaves it. Capacities remain 6 per student and 8 for the Jōnin; quantities count individually. Equipment and scroll drops remain excluded until their own usable item rules exist.

| Ordinary reward source | None | Common | Rare | Epic | Legendary |
| --- | ---: | ---: | ---: | ---: | ---: |
| Field search | 65% | 30% | 4.5% | 0.45% | 0.05% |
| Combat victory | 0% | 65% | 27% | 7% | 1% |
| Full report | 0% | 75% | 20% | 4.5% | 0.5% |
| Partial report | 50% | 45% | 5% | 0% | 0% |

Within an ordinary item tier, entries are equally likely: Common = one First Aid Kit, Chakra Ration, Smoke Bomb or Stabilizing Salve; Rare = one Field Medicine, one Concentrated Ration or two Explosive Tags; Epic = two Field Medicines or two Concentrated Rations; Legendary = one Phoenix Medicine or Sage Ration. Existing special boss/completion insight substitutions and quest rewards are unchanged. All new field/search/chest rates and quantities are shown in Field Service → Drop chances.

### Whole-mission check

[Reproducible simulation](../scripts/audit-d-rank-loot.mjs), [results](visual-review-v45/loot-audit.json): 5,000 missions per strategy. Starts with zero keys, carries keys forward, assumes all events eligible, three midpoint searches and a successful report. It counts offered item units before consumption and ignores optional combat, quest rewards, pack rejection, and special insight-to-item exchanges. Loot-seeking uses visible event types, never hidden tier or contents.

| Strategy | Items per mission | Keys per mission | Chests visited | Chests opened | Largest item total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Random reachable path | 3.1886 | 0.8180 | 0.6148 | 0.6134 | 10 |
| Prioritize loot | 4.4032 | 1.7592 | 1.4920 | 1.4904 | 13 |

Long-run keys accumulate because key opportunities slightly exceed chests. These averages are not early-game opening probabilities or net profit. Monitor surplus keys and item reserves in playtesting before increasing rarity or quantity. The 26-slot full-party allowance is a capacity, not a promise that every find fits an already packed carrier.

## Raw attribute ceilings

Shared rules now apply to field Control, individual village attribute training, older training entry points and the Perception squad drill. Seven raw attributes use rank base + a fixed per-character/per-attribute innate offset + earned ceiling bonuses, with a hard maximum of 99. Proficiency and technique learning retain their separate 0–100 scales.

| Rank | Base | Ordinary innate range |
| --- | ---: | ---: |
| Genin | 58 | 54–63 |
| Chūnin | 75 | 71–80 |
| Jōnin | 90 | 86–95 |

The offset is `round((existing growth aptitude − 50) / 10)`, bounded −4 to +5 and saved once. Existing growth aptitudes already reflect rare traits/backgrounds, avoiding a second unrelated potential roll or double-counted trait bonus. Promotion raises available headroom without awarding free attribute points. This does not implement a new promotion system or power-threshold promotion rule.

Older saves hydrate deterministic potential and keep every existing attribute. If an attribute already exceeds its ceiling, further raw growth stops; its value never drops. Village training previews show the relevant rank ceiling. Field Control previews show the ceiling and reduced gain.

D-rank field raw growth uses 100% below 55, 50% from 55, 25% from 65, and 10% from 75, before limiting to remaining ceiling. This currently affects Control, the existing mission raw-attribute growth source. It does not reduce jutsu learning, technique proficiency, tool familiarity, nature proficiency, items, or retained rewards.

A student who completes five successful shallow crossings earns **Steady footing**, raising only their Control ceiling by 2, once. Ordinary slips do not count. The event is recorded in the save and cannot replay. The shared event-bonus mechanism permits at most +6 per attribute; only this +2 event is currently wired. It is a sustained practice milestone, not a random trait award.

## Basic technique pool

All five elemental field lessons add 25 percentage points, capped at 100. Existing partial progress is preserved; reaching 100 unlocks the defined technique, not mastery. Compatible known-jutsu practice remains separate. Costs remain 6 chakra and 4 fatigue for the lesson, with existing affinity/25 Control checks.

| Element | Technique | Base combat cost | Defined effect |
| --- | --- | ---: | --- |
| Fire | Ember Shot (existing) | 10 | Base power 13, accuracy 90, single-target flame |
| Water | Water Jet | 8 | Base power 9, accuracy 96, single-target stream |
| Wind | Focused Gust | 8 | Base power 8, accuracy 94; base 25% Off-Balance chance |
| Lightning | Static Touch | 7 | Base power 7, accuracy 94; base 30% Disrupted chance |
| Earth | Earthen Brace | 6 | Reduce the next clean incoming hit using the existing defensive effect; no chakra recovery |

Existing combat formulas, affinity, proficiency, hand signs and status rules modify these base values. Historical undefined research such as Water Jet at 90 now completes with its next eligible lesson and becomes usable. No automatic unlock on loading an old save.

Throwing offers **Study a throwing technique**. Requires at least 55 familiarity and real carried tools: one Kunai or Senbon, or three Shuriken. Teaches existing Kunai Feint, Shuriken Fan or Senbon Pin in 25-point steps; costs 2 chakra and 3 fatigue. Practice recovers the tools. Combat still consumes the existing ammunition costs (Shuriken Fan uses three). Shuriken Fan provides the existing multi-shuriken move instead of creating a duplicate technique name.

**Healing Palm** is a defined D-rank Medical technique: base combat cost 10, restores up to 20 HP to a conscious ally, cannot revive or remove lasting injury. Actual combat preview and timeline now support allied healing. New Medical Arts Jōnin starting packages include it; old characters do not silently gain it.

- Ordinary bandaging is unchanged: a real kit, ordinary Field Medicine practice, no jutsu.
- Known Healing Palm practice: 45 Control and 50 Medical Arts aptitude (or Medical Arts Jōnin), a conscious teammate missing 1–38 HP; restores up to 20 HP, +3 existing technique practice XP, −10 chakra, +3 fatigue, no kit.
- Supervised learning: student meets those medical foundations; teacher meets foundations, actually knows Healing Palm and has 70 proficiency. +25 learning, −4 chakra/+3 fatigue each. No healing while studying.
- Teammate instruction includes the new elemental, medical and existing throwing techniques with their prerequisites. Village instruction also checks medical/tool/elemental learning foundations.

## Compatibility and validation

Saved deployed routes keep their nodes. Existing treasure versions retain their old 70/25/5 tier and contents rules for future unopened nodes; any already generated treasure/find keeps its saved contents. Future ordinary search/report rolls use the revised global ordinary tables. Confirmed choices still use existing once-only resolution, capacity, withdrawal and report accounting.

Local validation: 89 gameplay/training tests passed, including eight new tests for five elemental unlocks, legacy research completion, ceilings/promotion/legacy preservation, milestone deduplication, throwing stock, medical prerequisites, actual combat healing/invalid targets, and loot table integrity. The [full validation workflow](https://github.com/slickgame/dawn-village/actions/runs/35664833249) passed at source commit `5b498ff827a6d4e0080722bc6f0849e81ef5bbe7`: all 89 tests, production build, original-art hydration, new learning and elemental browser checks, existing treasure/practice, full navigation, supply preparation and carried-supply checks. The following commit adds documentation and evidence only.

The actual-game visual gate caught an offscreen Continue action on elemental completion. Elemental outcomes now use a scrollable result panel and a fixed action footer above the squad HUD, matching the practice/treasure interaction pattern. Medical-study introductions no longer imply that a kit or wounded patient is required.

## Actual-game comparison and captures

Reviewed the final rendered desktop and phone captures against the approved picker/outcome direction: original anime scenery and portraits, navy panels, gold borders/actions, green gains, clear character roles and visible costs. Desktop retains a framed outcome; phone stacks the content in a scrollable panel while keeping Continue above the horizontally scrollable squad HUD. Browser checks also cover 768px tablet layouts, reload, outcome persistence and report accounting. These are real app screens with prepared eligible saves, not new concept renders.

The phone Drop chances tables retain horizontal scrolling so all probability and pack-slot columns remain available; the initial viewport does not show every column. Long-form tuning tables also appear above in this document.

| Actual game | Desktop | Phone |
| --- | --- | --- |
| Elemental technique unlocked | [Ember Shot](visual-review-v45/fire-learned-1440.webp) | [Water Jet](visual-review-v45/water-learned-390.webp) |
| Throwing technique unlocked | [Shuriken Fan](visual-review-v45/throwing-learn-outcome-1440.webp) | [Shuriken Fan](visual-review-v45/throwing-learn-outcome-390.webp) |
| Healing Palm study | [Preview](visual-review-v45/aid-learn-preview-1440.webp) | [Learned](visual-review-v45/aid-learn-outcome-390.webp) |
| Healing Palm field use | [Preview](visual-review-v45/aid-medical-preview-1440.webp) | [Outcome](visual-review-v45/aid-medical-outcome-390.webp) |
| Reward odds | [Tables](visual-review-v45/loot-tables-1440.webp) | [Scrollable tables](visual-review-v45/loot-tables-390.webp) |

[Practice check results](visual-review-v45/checks.json) · [Elemental check results](visual-review-v45/element-checks.json) · [Whole-mission loot simulation](visual-review-v45/loot-audit.json). Full-resolution screenshots for all five elements and the existing game reviews are in the workflow artifact.

## How to test this pass

Run the latest branch using the repository's usual install/dev commands. Keep your existing save. Start a new cat or herb mission to get version-45 event/chest odds; deployed missions retain their saved route. Open Mission Board → Quests & Rewards → Drop chances for the explicit tables. Eligible elemental practice adds 25 learning points; the fourth lesson from zero unlocks the move. Reload after an outcome and file the report to check persistence without repeated rewards.

Throwing study requires weapon familiarity 55 and the relevant carried tools. Healing Palm study needs a learner with 45 Control/50 Medical Arts aptitude and a qualified teacher who knows the technique at 70 proficiency. Known Healing Palm can treat a conscious teammate's minor wound without a kit. Village training and control practice show raw attribute ceilings. Rank changes raise ceilings, but this pass does not add a promotion flow.

Next: playtest gross rewards versus consumable use over repeated missions, then calibrate the provisional odds/ceilings. Expand special cap milestones and ordinary technique paths only after those observations.
