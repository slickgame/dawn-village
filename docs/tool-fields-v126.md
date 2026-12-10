# Smoke Screen and Caltrop Scatter — v126

Live source: Ninja Tools Simple Pool A1:T8, snapshot tool-fields-source-v126.json. Prior locked physical/Item Force scaling snapshot remains ninja-tools-source-v125.json. Workbook balance is unchanged.

Two D-rank purchases (PLN-TOOL-002/003), each1TP,0 Chakra,0 signs,cooldown2. Together2TP/two purchases; all four v125/v126 Tools choices total5TP/four purchases. No automatic grants to existing characters. Four mapped Tools rows are not all Tools or all creator content.

## Authored behavior and implementation

Smoke Screen consumes one personally packed, ready Smoke Bomb. Choose side/band in Fight. The field imposes−10 Accuracy on direct attacks into that band unless explicitly ignoring smoke; area attacks bypass this direct-target penalty. Ordinary attack and damaging-item previews/execution agree. Equivalent penalties use the strongest value. Smoke blocks direct observation but never grants Hidden automatically; ordinary stealth requirements and Reveal still apply. Moving out or field expiry restores observation. Clearing Gust can clear a selected target's smoke band while preserving unrelated illusions, injuries and other fields.

Caltrop Scatter consumes one personally packed, ready Caltrop Pouch. Select an enemy band. Placement does not hit occupants already there. The first enemy entry per target turn deals Item Force Power4 and checks60-base Slow−20% gauge speed for1 target turn. Voluntary movement, contact approach, forced Sealing/Wind pushes/pulls and intermediate-band travel trigger it. No-op/blocked travel does not. A saved field/target-turn token prevents reload/re-entry rerolls. Travel stops at a lethal entry, and the pending approach attack does not execute.

Item Force has no Strength multiplier or critical roll. Temporary Barrier absorbs the packet; the independent Slow check still occurs while alive. Damage-triggered Substitution is not consumed by this ground hazard. Slow has its own expiry/source, uses the strongest speed penalty, respects a physical Slow ward, and is removable with ordinary physical Slow treatment without deleting an illusion.

Fields last through two subsequent owner turns; creation is not counted as one of those turns. Side, band, placement proficiency, expiry and trigger tokens survive checkpoint JSON. The Fight panel lists active fields and provides band/side choices.

## Stock and compatibility

Both materials use the carrier ownership/retrieval ledger from v125. Other carriers, unassigned pooled stock and still-sealed contents cannot pay. Retrieve first, then use the normal action. Reports retain remaining ordinary/sealed ownership. Caltrop Pouches are paid preparations after learning their move. Smoke Bomb preparation is available after Smoke Screen; the existing standalone Smoke Bomb action remains distinct and, on ownership-aware battles, spends the same owner's ready stock. Legacy pooled battles retain their old standalone item behavior; they receive no new field technique or usable ownership allocation automatically.

## Working implementation choices — not newly locked source rules

- Fields expire at owner conditionTurn+3 when placed before the current action ends. Fields are inactive while their owner is incapacitated; the revival/paused-clock limitation remains tracked below.
- One active field of each kind per owner; re-placement replaces that owner's older same-kind field. Different owners' smoke does not stack Accuracy penalties. Independently paid caltrop fields have independent trigger tokens. General field stacking/terrain cleanup requires playtesting.
- Caltrop damage currently rounds4×(1+0.004×E(Tools)) with no variance, no crit and baseline equipment multiplier1.00. Barrier absorption is integrated. Broader attributed environmental damage/armor/global defense ordering remains on the retained checklist.
- Slow chance = clamp10–95(60+0.25×[mean E(Perception)/E(Tools) at placement−E(target Agility)]); explicit control/caltrop Slow immunity blocks it. The authored base and magnitude are preserved; these contest coefficients are working.
- Ordinary pack weight is one slot per bomb/pouch. Both preparations cost10 ryō per unit. Prices/weights remain working economy values; no free caltrop stock is added.
- Smoke overrides ordinary direct observation; sensory detection/reveal follows existing rules. Global smoke interaction with every special contest, other field-clearing moves, mission stealth, persistent hazards after owner incapacitation and mixed environmental packets remains OPEN.
- Current field owner clocks pause if incapacitated, and fields are inactive while owner HP is0. Revival before the saved expiry could reactivate them; full post-KO terrain lifecycle is retained for reconciliation, not claimed source-locked.

## Verification

22 new focused tests pass. Cumulative selected suite:637 tests,634 pass,3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Manifest/raw results included in the package. Four older v89/v10 failures remain separately documented.

CombatSandbox JSX changed only for functional field controls/readout. No fresh local JSX compile or full production build is claimed; exact-commit Vercel is checked after publication. No fresh live campaign or final visual review. Earlier automatic approval rejected Create new assignment due to save overwrite; it is not bypassed. Adult Genin18+/intro-age and Actions startup failures remain tracked.

## Next

Quick Swap with real ready-carried Priority Weapon selection and once/own-turn action-free switching, followed by Layered Trapline and Kill Zone with wire/anchors/tag costs and crossing triggers. Then projectile, confirmed weapon and Arsenal Scroll chains, eligible B/A Summoning and remaining canonical moves/aliases.

Keep ALL retained integrations:Fire Wall/Cinder Mine, alternatives, environments, combos, Thread links/objects/ammo; Sensory mission/range/confidence/clones; storage medium/economy and other mission/gear/ammo adapters; Seal Break/Reserve/wall provenance; prepared Dampening/upkeep/prep strain; ongoing/mixed damage and older accuracy/global defense order/floor. Full checklist remains authoritative. Core30/30,Sensory21/21,Sealing23/23 are separate mapped-row counts.

Finish ALL content and five-step creator verification, then multiple UI concept art examples for approval BEFORE redesign. Preserve14TP/seven paid purchases,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,approved anime artwork/full LFS tree. Six disputed weapon families remain unconfirmed. PR38 remains DRAFT/UNMERGED; never force-push.
