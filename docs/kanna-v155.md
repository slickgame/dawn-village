# Kanna — v155

Parent60538e60aad5902a022baba6ba7056fff9cda5fb. PR38 DRAFT/UNMERGED;no merge/force-push. Live locked source:Summoning Rebuild A279:F297,captured in kanna-source-v155.json.

## Playable kit

SUM-015 Kanna:separate Slug-contract A5 call,24Chakra/7numeric signs,150HP64Chakra,Large×.55. Five commands now registered;no automatic grants. Slug4/4,overall16/20 eligible named kits. This does NOT close all source integrations.

- Sanctuary Renewal:8 own Chakra,CD2,up to3 conscious allies across bands,RegenerationI2 recipient turns;Heal4 at each turn end,no immediate healing. v154 implementation retained.
- Sanctuary Ward:9 own Chakra,CD3;choose one allied band. ONE shared36-integrity pool. Incoming eligible direct packets use current occupancy;entrants share remaining protection,leavers lose it. Broken pool or two subsequent Kanna turn completions ends protection. KO/dismissal ends the field;re-call cannot resurrect it. Saved active encounter restores remaining pool/turn expiry.
- Emergency Cocoon:8 own Chakra,CD3;one living0HP allied shinobi in any band. Remains0HP/incapacitated;Stabilize3 nominal target turns plusBarrier18. Recipient encounter flag prevents repeat use,including after dismissal/re-call or JSON save/reload. No healing,revival,injury removal or definitive critical treatment.
- Purifying Network:7 own Chakra once,CD3;up to2 living eligible allies,one ordinary Burn/Poison throughTierIII each. Now includes incapacitated/0HP allies as the source says allies rather than conscious allies. Does not wake,heal,revive or remove unrelated conditions. Dead recipients rejected. No double cleanse on primary recipient.
- Mucus Pellet:free rangedPower5/Accuracy82,no rider.
- Adhesive Body:+30 ordinary forced-movement resistance,not immunity;voluntary movement legal. Sanctuary Colony markers add no units,turns,HP bars,slots or independent targeting. Clinging Crawl identity retained;terrain adapters OPEN.

Ward is distinct from elemental walls:it has no elemental damage multipliers and uses Kanna's actual turn count. Ward and personal ordinary barriers provide strongest-only protection,not additive integrity;overlapping pools lose the same absorbed amount. Chakra Guard retains its earlier separate precedence. Explicit Bypass Barrier skips Ward/personal Barrier. Direct combat and item damage paths and previews share the adapter. Preview clones pools;one ally's damage reduces remaining protection for all current band occupants. Selected band and Cocoon recipient survive delayed casts/save restoration.

## Working values and retained integration limits

Source leaves exact raw attributes open;existing factory values remain. Commands use0 signs/PelletCD0. Renewal uses the shared Heal4,Poison healing reduction,stronger-effect preservation and Sealing output rules. Burn-first cleanse ordering remains working policy. Ward's casting turn does not count against its two subsequent completed turns. Recast replaces the old Ward instead of adding integrity.

0HP actors do not receive timeline turns in the current engine. Cocoon uses the existing Medical stabilization bridge:300/meterSpeed(target) clock units as three nominal target turns. Its own Barrier18 layer expires on that nominal clock or three actual recipient turns if applicable;unrelated stronger barrier layers are preserved. This is a WORKING bridge,not a change to the locked source's target-turn wording. Stabilization only exposes the existing criticalDeteriorationPaused predicate;the full critical-injury/deterioration/death event system remains OPEN. Standard enemy AI does not acquire0HP targets;the shared damage absorber protects the recipient if an authored incoming packet reaches it. Broader critical-target damage/hazard routing is OPEN,not claimed live campaign-tested. Summons/puppets are excluded from Cocoon under the existing shinobi critical-rescue policy;reconcile broader ally wording if their death/rescue lifecycle is authored.

Cocoon's attached marker disappears when Kanna leaves;applied stabilization/barrier retain their normal expiry. Recall strips old marker ownership without resetting the recipient use flag. Ward's broader Dispel/Seal Break targeting and environmental/custom damage adapters remain OPEN. Caltrop/trap/boundary/DoT adapters that only receive an actor do not yet read Ward state. No claim of universal terrain/ongoing-damage protection.

Resistance conversion remains working:physical-control formula converts30 named points to7.5 application points;Wind subtracts30;automatic ordinary forced movement uses30% resistance. Global consistency,custom movement and bypass propagation remain OPEN.

All earlier work remains:Clinging Crawl/minor-terrain routes,Numako Oil after source exit,Fire Wall,Cinder Mine,alternate prerequisites,environment/combos,canonical aliases,shared formulas/Resolve,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts and mission Sensory. Six disputed weapon families remain UNCONFIRMED.

## Verification and next

15 new focused tests pass;v154's11 support tests and Nuri's18 remain selected. Selected regression:1133 tests,1130 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Tests cover shared pool/occupancy/expiry,ordinary nonstacking,bypass,real direct packet/preview immutability,saved summon state,Cocoon eligibility/no revival/once-per-recipient,nominal expiry,incapacitated cleanse,delayed target/band retention,cooldowns and no free call.

No fresh live campaign and no bypass of earlier automatic save-overwrite rejection. Local JSX/full build unavailable;exact-commit Vercel checked after publication. Three selected-suite baseline failures,four older v89/v10 failures and unrelated Actions startup failures remain tracked.

NEXT:eligible Monkey B/A kits,then Dog B/A,remaining canonical rows and ALL retained integrations including the explicit Kanna adapters above. Full five-step creator desktop/mobile verification only after content completion;then multiple UI concepts for approval BEFORE redesign. Keep14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+ (old intro-age bug tracked),approved art/LFS.
