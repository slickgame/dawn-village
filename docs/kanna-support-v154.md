# Kanna distributed support foundations — v154

Parent1195f0417e59d77700a61dad376ad2464317d007. PR38 stays DRAFT/UNMERGED; no merge/force-push. Live planning source: Summoning Rebuild A279:F297, captured in kanna-source-v154.json.

## Implemented and tested, not yet creator-unlocked

Two staged KANNA_SUPPORT_ACTIONS run through the combat resolver and timeline in focused fixtures. SUM-015 is deliberately NOT registered in the playable summon-kit catalogue: Sanctuary Ward and Emergency Cocoon must be completed before the call is unlocked. No existing character receives a new call. Playable count remains15/20,Slug3/4.

- Sanctuary Renewal:8 own Chakra,CD2 Kanna turns,up to3 conscious allies across allied bands. Regeneration TierI for2 recipient turns,base Heal4 at each turn end,no immediate healing. Attached saved effect markers,not units or turns.
- Purifying Network:7 own Chakra once,CD3,up to2 eligible allies across bands. Removes at most one ordinary Burn/Poison up toTierIII from each. Never cleanses unrelated conditions. The first recipient is not cleansed twice. Saved selected IDs follow allied band changes; invalid recipients are filtered without replacement.

Shared cleanse helpers now accept an explicit maximum tier; Nuri/Yura default remainsTierII. Pair targeting validates each recipient before payment. UI labels use each action's target cap and display tier coverage. Shared support log distinguishes an immediate cleanse from a persistent sluglet effect.

## Working rules versus locked source

Heal4,ordinary Regeneration strength preservation,Poison healing reduction and Sealing output suppression remain existing shared rules. Source-open raw stats are not changed. Commands use0 handsigns. Burn-first selection when both statuses qualify is a working ordering. Purifying Network currently shares the conscious-ally eligibility policy; the source says allies without specifying consciousness. Reconcile this explicitly alongside Cocoon's0HP targeting before full unlock. No revival or stabilization is provided by these two actions.

## Full remaining Kanna requirements — retained

- Sanctuary Ward:9 Chakra,CD3; select one allied band; ONE shared36-integrity pool,not36 per ally. Lasts until broken or2 Kanna turns. Entrants gain remaining protection; leavers lose it. Ordinary stacking/bypass must be reconciled with personal barriers. Existing elemental band walls use a different mitigation/lifetime model and must not silently substitute for this source rule.
- Emergency Cocoon:8 Chakra,CD3; living0HP ally in any band;Stabilize3 target turns plusBarrier18. Remains0HP/incapacitated,no heal/revival. Once per target per encounter;dismiss/re-call cannot reset the ledger. Existing Medical stabilization uses nominal-clock timing because0HP actors do not take turns; make that engine limitation explicit and verify critical/dead-target and incoming-damage handling.
- Mucus Pellet:free rangedPower5/Accuracy82,no rider.
- Sanctuary Colony:attached markers only,including Cocoon;no actors,HP bars,turns,slots or independent targeting.
- Adhesive Body:+30 ordinary hostile forced-movement resistance,not immunity;voluntary movement legal. Shared conversion discrepancies remain OPEN.
- Clinging Crawl:minor slick/mud/obstacle/climbable routes only where Large size fits;no barrier/impassable/tiny-space bypass. Actual terrain adapters remain OPEN.
- Complete call:A5,24Chakra,7numeric signs,150HP64Chakra,Large×.55. No unlock until complete kit tests pass.

## Verification and continuation

11 focused tests pass;all18 Nuri tests still pass. Selected regression:1118 tests,1115 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Known three selected-suite baseline failures,four older v89/v10 failures and unrelated GitHub Actions startup failures remain. No fresh live campaign or bypass of the earlier automatic save-overwrite rejection. Local JSX/full build unavailable;exact-commit Vercel checked after publication. Priorv153 deployment confirmed successful.

NEXT:complete Kanna Ward/Cocoon and remaining kit,then Monkey/Dog B/A,remaining canonical rows and ALL retained integrations. Keep Fire Wall,Cinder Mine,alternative prerequisites,environmental effects,combos,terrain routes,Oil after source exit,shared formulas/Resolve,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts and mission Sensory work explicit. Full creator desktop/mobile verification follows content completion;then multiple UI concepts for approval BEFORE redesign.

Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adult Genin18+ (old intro-age bug tracked),approved art/LFS. Six disputed weapon families remain UNCONFIRMED.
