# Illustrated treasure and simple field practice

Latest follow-up: [D-rank balance and basic techniques](d-rank-balance-review.md) adds version-45 loot tables, attribute ceilings, and usable elemental/medical/throwing learning. This document records the earlier baseline.

Draft PR #38 on `feature/mission-routes-v33`. Nothing merged.

## References consulted

- [Current mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), especially sections 2–5, 9–11, 25–26 and 36.
- [Approved participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view).
- [Approved outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view).
- Latest branch handoff and [live treasure review](live-treasure-review.md), starting from `6786a73e9ca4c39c0f989bd092f6dd8c7212e994`.

## Six individual illustrations

Each image contains one object only, on genuine transparency. No sheets, grids or collages. The three closed chests share the same wooden construction, dark anime linework, flat cel shading and navy cloth accent. Copper-bronze, cool silver and yellow gold distinguish the tiers. The three keys share the same round bow and two-tooth silhouette.

The built-in image generator produced six individual PNGs. The game uses six 640 × 640 WebPs, preserving alpha, under `public/images/treasure/`. Their total size is about 314 KiB. The generation originals remain separate. No existing character art was regenerated. See [prompt set](treasure-art-prompts.md).

The encounter shows its tier's chest or key. Key counts and spent-key feedback use the matching key art. The illustration is decorative alongside explicit tier labels and counts, so color is not the only cue. The opened-content screen uses the spent key rather than pretending that a closed-chest image depicts an opened chest.

The first complete run passed all original 66 tests, asset integrity, production build and browser steps: [35629478048](https://github.com/slickgame/dawn-village/actions/runs/35629478048), source `47bdd3c89978c13a78dbca90c6864462ca0818f2`. Manual capture review still found two problems: the introduction paragraph occupied a narrow grid column and pushed the illustration above the visible area, and the outcome's hero-image rule enlarged the small key-ring images. The follow-up groups the introduction text beside the illustration, places the opener alongside the rule on desktop, and scopes hero sizes separately from compact icons. Phone content scrolls with actions fixed above the squad HUD. The final capture pass also includes Silver/Gold chest views and a phone key outcome. Throwing and first-aid route symbols now depict a target and medical kit.

## Simple events

These reuse the route, blank participant slots, searchable eligible roster, cost preview and saved outcome flow. They do not add a training-hub section or time system.

| Event | Playable choices | Existing progression and costs |
| --- | --- | --- |
| The Target Still Stands | Accuracy, alternating throws, friendly contest | Student tool familiarity; requires actual carried Kunai, Shuriken or Senbon for each participant. All tools retrieved, no ammunition loss. Fatigue disclosed. Contest result is deterministic. |
| One More Step | Safe edge, short shallow crossing, qualified coaching | Student Control attribute, capped at the existing 99 limit, with the live actor updated too. Chakra and fatigue disclosed. A coach needs at least 70 Control and must exceed the learner. Jōnin or qualified peers can coach. Ordinary slips cause no HP loss. |
| A Small Wound, a Steady Hand | Ordinary first aid | Distinct helper and conscious teammate with 1–38 missing HP. Spends one packed First Aid Kit; reconciles carried packs; restores the actual missing HP up to the existing kit amount. Helper gains existing Field Medicine practice and fatigue. |

All values are provisional calibration. Throwing/control learners are students because their existing permanent familiarity/attribute progression is supported; a qualified Jōnin can coach Control or provide ordinary first aid. Changing the first participant clears dependent choices. Confirmation revalidates eligibility and resources. All browsing is free; completion/skip consumes the route opportunity once. If no option remains usable on entry, the stop adapts to rest.

New packed cat/herb departures use route version 44, adding these three categories to the draft pool. Existing deployed routes retain their saved nodes. Midpoint stage 6, finale stage 12, cat escalation and Nao behavior remain intact. Adding categories changes the provisional encounter mix, not chest-tier weights or contents.

First-aid medicine practice is written both to the actual helper and the live field actor; report filing does not award it again. Spent kits stay spent after withdrawal or failure. Existing chest matching, key spending, fixed contents, carrier/swap/leave, village reserves and legacy deployment behavior are preserved.

## Scope boundaries

- Medical technique practice/learning waits for defined combat techniques and prerequisites. Ordinary bandaging never grants medical ninjutsu.
- The throwing event does not add a Multi-Shuriken discovery rule or modify existing combat technique-evolution rules. That branch still needs a defined target and approved eligibility work.
- No new relationship reward or rivalry is guaranteed by throwing together. The contest awards only the disclosed familiarity and fatigue.
- Existing courtyard, riverland and woodland scenery is reused; it is not newly approved dedicated event art.
- Matching-key rules, key-ring carrying, tier distributions, encounter frequency, 6/8 capacities and all new exercise calibration remain provisional. Scroll/equipment chest contents remain undefined.

## Validation and final captures

The first combined gameplay/art run passed in [35630792681](https://github.com/slickgame/dawn-village/actions/runs/35630792681), source `6c2ac3b0c8d34b046623b7c7edee76fa17838ff2`. Its desktop/phone captures confirmed the treasure fixes and all seven exercises, plus herb-route first aid. Manual comparison prompted a final visual-only pass: larger result headings, framed participant result cards, centered Continue actions and removal of zero-cost outcome rows. Target and medical-kit route pictograms now identify their events. The final pass also captures Silver/Gold chests and the phone key outcome.

Final workflow [35632102062](https://github.com/slickgame/dawn-village/actions/runs/35632102062) **passed**, testing source `31003db2a40f7890bf5cfd57bc4c144b716f4389`: all 74 tests, production build, original-art integrity, and every existing and new browser-review step. Desktop (1440), tablet (768) and phone (390) checks passed. Final captures were manually inspected against the linked concepts: tier art remains visible and compact icons stay compact; practice outcomes use cream headings, framed real participants, green gains, amber costs and centered fixed Continue actions. On phones, long outcome content scrolls above the fixed action and horizontally scrollable squad HUD. These are actual game captures with original portraits and scenery. This evidence-only commit does not change the tested gameplay. Eight additional tests cover tools/caps, deterministic outcomes, duplicate/stale decisions, control-to-combat integration, invalid coaches/resources, first-aid kit reconciliation, report accounting, no medical unlocks, withdrawal/failure retention and rest adaptation. Together with the existing suite, all 74 tests pass locally.

## Concept comparison criteria

| Approved reference feature | Current adaptation |
| --- | --- |
| Navy inset panel with thin gold border and scenery around it | Illustrated treasure panels and fundamental previews/outcomes retain the shared palette and framing. |
| Blank slots, searchable portrait rows | Real eligible deployed participants; distinct paired/helper/patient roles; changing the first selection clears dependent choices. |
| Cream headings, green development, amber expenditure | Actual before/after values, kit use and costs; no sample numerical labels or example portraits. |
| One Continue action on results | Saved outcome returns to the route, with the squad HUD and actions visible on desktop/tablet/phone. |
| Artwork supports the choices | Separate chest/key illustrations and original environment art; role labels, tier names and counts remain readable without relying on color. |

## Saved actual-game captures

[Treasure checks](visual-review-v43/checks.json) · [Practice checks](visual-review-v44/checks.json). Full-resolution PNGs are in the workflow artifact; the repository keeps WebP review copies. The browser fixture seeds a pre-existing wound only for the first-aid scenario; treasure tiers and exercise stops are generated through the real route constructors.

### Bronze encounter — desktop

![Bronze encounter — desktop](visual-review-v43/cat-collect-locked.webp)

### Bronze encounter — phone

![Bronze encounter — phone](visual-review-v43/cat-swap-mobile.webp)

### Silver chest — desktop

![Silver chest — desktop](visual-review-v43/silver-chest-1440.webp)

### Gold chest — phone

![Gold chest — phone](visual-review-v43/gold-chest-390.webp)

### Key outcome — phone

![Key outcome — phone](visual-review-v43/key-outcome-mobile.webp)

### Paired throwing preview — desktop

![Paired throwing preview — desktop](visual-review-v44/throwing-pair-preview-1440.webp)

### Throwing outcome — phone

![Throwing outcome — phone](visual-review-v44/throwing-accuracy-outcome-390.webp)

### Coached Control outcome — desktop

![Coached Control outcome — desktop](visual-review-v44/control-coached-outcome-1440.webp)

### Ordinary first aid — desktop

![Ordinary first aid — desktop](visual-review-v44/aid-bandage-outcome-1440.webp)

### Herb-route first aid — phone

![Herb-route first aid — phone](visual-review-v44/aid-bandage-herb-outcome-390.webp)

Additional views: [searchable picker](visual-review-v44/throwing-accuracy-picker.webp), [phone coached preview](visual-review-v44/control-coached-preview-390.webp), [Gold desktop](visual-review-v43/gold-chest-1440.webp), [Silver phone](visual-review-v43/silver-chest-390.webp), [opened contents](visual-review-v43/cat-swap-opened.webp), [swap outcome](visual-review-v43/cat-swap-outcome.webp), [leave outcome](visual-review-v43/herb-leave-outcome.webp).
