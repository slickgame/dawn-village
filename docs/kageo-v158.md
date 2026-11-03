# Kageo — v158

Parent06d74a36e59e878b8142e33e0ae74fe63dcac08f. PR38 DRAFT/UNMERGED;no merge/force-push. Live locked kit:Summoning Rebuild!A439:F454;working tempo cap:Scaling Rules!A67:H67. Snapshot:kageo-source-v158.json. Workbook unchanged.

## Implemented

SUM-024 Kageo:Dog B3,call16Chakra/5numeric signs,104HP28Chakra,Medium×.70. Three commands plus Pack Momentum. Dog3/4,overall19/20 eligible named summon kits playable. NOT full creator content/integration completion. No automatic grants;Gento remains next,restricted Sengo stays later-only.

- Double Scent:5Chakra,CD2;select up to2 currently targetable enemies across bands,Mark Prey2 target turns,no damage/Revealed/extra information. One payment;committed IDs survive delayed casts/JSON,may change bands,no replacement targets. Shared mark visibility now retains ordinary Hidden targetability for the marking squad without granting chakra/stat intelligence.
- Pack Fang:free Contact Power13/Accuracy86. Against Marked Prey,+10Accuracy and first required one-band auto-advance waives10 ordinary recovery. Second band still10;normal frontmost screening,blocked paths and authored crossing hazards apply.
- Pack Momentum:first other conscious ally's positive direct damage against Marked Prey between Kageo turns advances Kageo15 gauge points,subject to shared cap/current-time floor. No free attack. Multi-hit/area packets trigger once,not per hit. Own attacks,misses,Substitution,full absorption,DoT,environmental/fixed secondary damage and zones do not trigger. Conscious Kageo required.
- Hounding Rush:4Chakra,CD2,Contact Power10/Accuracy88. Optional retreat1 band Back after attacking a premarked legal target,even on miss;default off. Choice retained through casting/save. Bind,blocked boundary,turn movement limit and hazards apply. No Guard/Evasion bonus.
- Keen Nose15 authored scent-check metadata. Generic mission tracking adapters remain OPEN;not automatic Sensory access.

## Source rules versus working implementation

Source leaves raw stats open;existing factory stats retained. Commands0signs,PackFangCD0. Normal weapon/physical scaling,Guard/Barrier/critical formulas remain existing working rules.

Scaling Rules row67 explicitly labels35 total external instant Advance/Delay points per target between turns as WORKING,not locked. A shared budget now covers Pack Momentum,external Medical tempo,Tactical Advance,Coordinated Opening and existing Delay. Self-advance uses its existing separate scheduling behavior;global self-advance/recurring-timeline formula reconciliation remains OPEN. Cap usage persists through summon saves/recall;conditionTurn changes reset eligibility. Shift cannot move earlier than current resolution time. Medical regression expectation was updated to this time floor,not weakened to hide a failure.

Momentum requires positive HP damage and consumes its opportunity even if remaining cap/floor grants0. It checks the actual routed damaged recipient;landed lethal damage qualifies. Direct offensive items and ordinary attack counters use the hook;generic custom damage adapters remain OPEN. Area direct attacks qualify,lingering zones do not. Existing shared damage event classification and reaction arbitration remain working policies.

Hounding snapshots whether the intended target is marked when the attack resolves;retreat choice is captured at commitment. Mark need not survive the hit. Reaction KO prevents retreat. Ordinary formation allowance is not reset. General custom entry/exit reaction routing,distortion/Oil recovery on free retreats and AI move selection remain retained integration work,not silently closed.

Preserve ALL earlier scope:Fire Wall,Cinder Mine,alternative prerequisite routes,environment/combos,canonical aliases/global formulas/Resolve,mission Sensory,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts,Nimble/Clinging terrain,Numako Oil after exit,Kanna critical/nominal-turn/Ward environmental/Dispel adapters,Tetsu Guard/reaction limitations. Six disputed weapon families UNCONFIRMED.

## Verification and next

16 focused tests pass. 1177 selected tests:1174 pass/3 unchanged failures (enemy support invalid snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Functional CombatSandbox selection/retreat labels changed;local full build unavailable;check exact-commit Vercel after publishing. No fresh live campaign;prior automatic save-overwrite rejection remains binding. Three known selected-suite failures,four older v89/v10 failures and unrelated Actions startup failures remain tracked.

NEXT:live-source Gento SUM-025 A Dog:Leader's Scent,Alpha Fang,Pursuit Order,shared one-charge Pack Guard. Then remaining canonical rows and ALL retained integrations. Complete content,verify five-step desktop/mobile creator without overwriting saves,then multiple UI concept examples for approval BEFORE redesign.

Keep14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+ (old intro bug tracked),approved art and full remote Git LFS tree.
