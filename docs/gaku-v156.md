# Gaku — v156

Parent d47b803d12fea5ccabd1a01f68422a94f4723dfe. PR38 stays DRAFT/UNMERGED. No merge or force-push. Live source: Summoning Rebuild, captured in gaku-source-v156.json on 2026-11-03.

## Implemented kit

SUM-019 Gaku: separate Monkey B3 purchase; call16 Chakra/5 numeric signs,108HP24Chakra,Medium×.70. Own resources and cooldowns; no automatic call grants. Monkey3/4,overall17/20 eligible named summon kits, NOT all content/integrations complete.

- Heavy Staff Smash: free Reach Power15/Accuracy84, no rider. Mid avoids Contact auto-advance; Back uses ordinary movement.
- Linked Assault:4 own Chakra,CD2,Reach Power10/Accuracy88. A landed hit applies one Linked Opening until target's next turn begins. Another ally's next Contact/Reach attempt against that recipient gains10 Accuracy and15% final damage if it lands. Attempt consumes marker on hit,miss,Clone diversion or Substitution. Gaku cannot consume his own marker. Reapplication refreshes,never stacks.
- Warstaff Sweep:4 own Chakra once,CD2,select up to2 enemies in the opposing frontmost occupied band. Independent Reach Power9/Accuracy82 hits, no Push/Bind/debuff. Selected IDs survive delayed casting/save reload; invalid selection rejects before payment.
- Nimble Climber passive identity retained. Authored minor-terrain and size-appropriate route adapters remain OPEN; no reduced ordinary movement recovery or impassable/barrier bypass.

## Working implementation rules and retained limits

Exact raw attributes remain existing factory values because source leaves them open. Commands use0 signs;SmashCD0. Existing physical/weapon scaling,accuracy caps,Guard/Barrier and critical formulas remain working engine rules,not newly locked source rules.

Linked Accuracy participates in existing strongest-only accuracy bonuses. Final damage is applied after ordinary damage defenses. Multi-hit attacks consume once for their attack attempt and apply the final bonus to their eligible packets. A fully Barrier-absorbed landed Linked Assault still creates its opening;misses/Substitution do not. Opening ownership survives dismissal as an ordinary timed target marker and expires at the recipient's next turn start. Existing Protect/disguise routing determines the final recipient before marker consumption;general intended-target versus intercepted-attempt policy and reaction arbitration remain OPEN for shared reconciliation. No free follow-up turn or automatic ally attack is added.

Retained scope: Nimble Climber/minor-terrain routes,custom movement/AI,reaction/formula/Resolve reconciliation,all Kanna critical-deterioration and Ward environmental/Dispel limits,Numako Oil after source exit,Fire Wall,Cinder Mine,alternative prerequisites,environmental effects/combos,canonical aliases,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts and mission Sensory. Six disputed weapon families stay UNCONFIRMED. Nothing was removed to rush UI.

## Verification and next

12 focused tests pass;1145 selected tests,1142 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Four older v89/v10 failures and unrelated Actions startup failures remain separately tracked. No fresh live campaign;the prior automatic save-overwrite rejection remains binding. No JSX changed;local full build unavailable,exact-commit Vercel checked after publication.

NEXT: Tetsu SUM-020 A-rank Monkey: Masterstaff Crush,Commander's Call,Grand Staff Arc,Brace Command. Then eligible Dog B/A kits,remaining canonical rows and ALL retained integrations. After content completion,verify full five-step creator desktop/mobile,then present multiple UI concepts for approval BEFORE redesign.

Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+ (old intro-age bug tracked),approved character/background art and all remote LFS assets.
