# Phone combat and five-mission playtest — v55

PR #38 remains draft and unmerged. Balance remains provisional.

[Drive handoff](https://drive.google.com/file/d/1e6OXLmJTPwj00gROopIYdWxg6usm3IGQ/view).

## Implementation

Phones up to 500px now use a horizontally scrollable timeline above the battlefield, a separate enemy row and two rows of two allied fighters. Cards grow with names and conditions rather than overlap. Original poses, scenery, navy panels, gold borders and cream text are retained. The taller phone scene requires vertical scrolling to reach the command panel. Confirming an action brings the battlefield into view immediately on phones so its animation is visible. Tablet/desktop formation remains unchanged. Single-enemy encounters receive a centered, wider card.

Shuriken Fan now uses one windup/release/recovery with two simultaneous projectile paths. The resolved hit, miss, Guard, Substitution, damage and KO results remain individual. Both target names and their separate results appear in the action banner. Reduced-motion users retain results without projectile motion. Presentation never rolls combat randomness or spends resources. Single-target use remains a single path.

No inventory, learning, growth-cap, encounter-retirement or combat-balance rules are changed. The new code consumes already-resolved results; it does not resolve the attack again.

## Actual-game visual review

Reference: [approved participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view), re-read with the linked mission and combat planning. It establishes the shared navy/gold/cream presentation and readable individual rows. It is not an approved phone battlefield composition.

The initial 320px check caught a remaining overlap from legacy explicit grid coordinates; resetting grid areas and rows corrected it. A later capture timeout was confined to the test harness and resolved by using direct capture of the requested rectangle. Layout and animation assertions then passed in run 35854529477; its broader checks were superseded by the final source run below.

Current source: `be0e9c13402b77c5380cd1047420c631ee45d248`. Final [workflow 35854802798](https://github.com/slickgame/dawn-village/actions/runs/35854802798) includes 183 gameplay/animation tests, loot calibration, the production-API five-mission playthrough, production build, phone scrolling, original-art browser checks at 1440/768/390/320, and the existing broader screen checks. The complete workflow passed, including every broader browser stage. Final phone evidence: artifact `10746888974`; optimized WebP copies are retained below, with full PNGs in the CI artifact. Evidence commit `5e973912ff7fab8dcdbb8e2e93d6f94ed3932edc` contains documentation and captures only.

Visual findings: at 390px and 320px all seven fighter cards have separate space. At 320px enemy names and some meter values wrap inside their cards rather than intersect adjacent fighters. Conditions remain visible. The two simultaneous projectile paths start at the acting Jōnin and end at the two selected enemies; the banner identifies both and their individual damage. Desktop retains the wider original formation. The phone scene is intentionally taller, with vertical travel between battlefield and commands; this is a readability improvement, not a claim that the complete interface fits on one phone screen.

| Reviewed actual-game screen | Evidence |
| --- | --- |
| Desktop battlefield · 1440 | [Capture](visual-review-v55/battlefield-1440.webp) |
| Tablet battlefield · 768 | [Capture](visual-review-v55/battlefield-768.webp) |
| Phone battlefield · 390 | [Capture](visual-review-v55/battlefield-390.webp) |
| Narrow phone battlefield · 320 | [Capture](visual-review-v55/battlefield-320.webp) |
| Two paths during one release · 390 | [Capture](visual-review-v55/fan-release-390.webp) |
| Independent impact results · 390 | [Capture](visual-review-v55/fan-impact-390.webp) |
| Phone targets, cost and confirmation | [Capture](visual-review-v55/fan-battle-390.webp) |

[Browser assertions](visual-review-v55/checks.json) verify selection/reload preservation, nonoverlapping phone cards, reachable confirmation without horizontal overflow, two simultaneous effect targets and outcome popups, and exactly one ammo payment retained on reload. Unit coverage also includes hit/miss pairs, two misses, Guard/Substitution, KO and single-target fallback. Presentation does not mutate the resolved battle or roll randomness.

## Five consecutive missions

Reproduce: `node scripts/playtest-five-missions.mjs`. Detailed evidence: [five-missions.json](visual-review-v55/five-missions.json).

This is a scripted playthrough of the production mission/combat APIs, not a demand spreadsheet or manual browser play. One continuing save, five complete twelve-stage routes, real generated drops and a resolved Nao battle. JSON save/reload occurs after decisions. The seed `five-missions-v55-4` was selected to cover a peaceful Nao encounter first and another natural encounter on mission five; no event, reward or combat result was replaced. Missions alternate herb/cat. The Jōnin has Medical foundations. Start with default supplies, no keys and zero ryō. No shop purchases, quest claims or free inventory resets.

Policy: pack two aid kits, one ration and one smoke bomb; prefer chest, key, supply, rest and hand-sign nodes. Follow visible cat clues and safe recovery. Study once after each of missions 1–4; prepare and pack one Herbal Pouch before mission 5. In combat, heal below 65% HP, use a ration below 35% chakra, and use available attacks. The first peaceful resolution gives Nao the dose; the later fight deliberately covers the combat route and correctly changes her recorded stance to Wary.

| Mission | Result | Chests opened / locked | Learning after study | End ryō |
| --- | --- | --- | --- | ---: |
| 1 · Herb | Humanitarian aid | 0 / 1 | 25 | 25 |
| 2 · Cat | Success | 2 / 2 | 50 | 92 |
| 3 · Herb | Success | 0 / 1 | 75 | 152 |
| 4 · Cat | Success | 0 / 1 | 100, usable | 219 |
| 5 · Herb | Combat victory, full harvest | 0 / 2 | Already learned | 414 |

Findings:

- No desired loadout shortage or capacity rejection in this sample. Four quiet missions and one short battle did not require a recovery consumable. This does not establish harder-mission sufficiency.
- Nine chest encounters: two opened and seven remained locked. End keys: zero Bronze, two Silver. A key surplus can coexist with a missing required tier. Keep matching rules/rates provisional; this sample is too small for a probability change.
- Four lessons cost 40 ryō and 32 fatigue in total, spread across four real mission-day advances. Route rests recovered fatigue. One pouch cost 15 ryō, occupied a packed slot and was consumed once by Herbal Irritant in the nine-command final battle. No silverleaf was spent on preparation.
- End stock: five First Aid Kits, three Chakra Rations, three Stabilizing Salves, eight Smoke Bombs, three Explosive Tags, two Concentrated Rations, one Poison Dose, zero Herbal Pouches.
- Save/reload preserves the carried ledger, keys, costs and learning. Filing/reward settlement cannot repeat rewards; combat growth is recorded and replay-protected. Previously known Jōnin techniques remain known.

The 55-ryō combined learning/first-pouch cost was affordable in this sample, but represents a substantial share of one ordinary mission's squad pay. Keep costs unchanged pending a less loot-focused path and a longer, supply-consuming fight. Do not add another training menu.

## Continuation

Completed in [v56](supply-pressure-v56.md): eight paired five-mission scenarios, including practice/rest routes and real aid-kit use during natural mutant-cat containment. Rates and costs remain provisional. Next: the catalogue’s physical-only Heel Pivot counter through existing sparring learning. Preserve draft status, current saves and retired encounter outcomes.
