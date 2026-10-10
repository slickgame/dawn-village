# Nuri — v153

Source: planning workbook, Summoning Rebuild A263:F278, captured in nuri-source-v153.json. Parent745babd3d511d83fc03fcff67ee966f2533fb1d5. PR38 remains DRAFT/UNMERGED; no merge or force-push.

## Locked source and implementation

SUM-014 Nuri is a separate Slug-contract B3 purchase: call16 Chakra,5 numeric signs,102HP,38 own Chakra,Medium×0.70. Existing characters receive no free call.

- Colony Renewal:6 own Chakra,CD2 Nuri turns. Choose1–2 conscious allies across any allied bands; ordinary Regeneration I for2 recipient turns. Base Heal4 at each turn end, no immediate healing.
- Colony Guard:6 own Chakra,CD2. Choose1–2 conscious allies across bands. Separate14-integrity barriers until broken or2 recipient turns; strongest protection applies, never additive integrity. Recasting replaces Nuri's prior layer while preserving unrelated protection.
- Remote Purge:5 own Chakra,CD2. One conscious ally in any band; removes one ordinary Burn/Poison up to TierII. No Bind,Paralysis,Sleep,Freeze,Chakra Seal or unrelated cleanse.
- Mucus Pellet:free ranged Power4/Accuracy82 fallback, no status rider.
- Colony Division:attached Renewal/Guard badges derived from saved effect ownership. No extra actors,HP bars,turns,slots or independent targeting. Expiry,dispel,broken barrier or absent Nuri removes the corresponding marker. Recall does not resurrect old markers or accumulate fresh barrier layers.
- Adhesive Body:+25 ordinary hostile forced-movement resistance, not Anchored immunity. Voluntary movement is unchanged.
- Clinging Crawl identity retained; actual minor-terrain and size-appropriate vertical route adapters remain OPEN.

Pair selection commits chosen IDs and retains them through delayed casting and save/reload. Cross-band support follows selected allies if their band changes; recipients becoming ineligible are filtered, never replaced. All-invalid execution applies no effects. One cost per cast. Invalid initial selection,insufficient Chakra and cooldown reject before payment. UI adds attached badges and accurate selection/preview wording; this is functional support for the kit, not the deferred redesign.

## Working implementation values, not newly locked rules

Exact raw attributes remain the existing factory values because the source leaves them open. Commands use0 signs; Pellet CD0. Existing shared Heal4,Poison healing reduction,Sealing output suppression and stronger-Regeneration preservation apply. Burn-first ordering when both statuses qualify is a working policy. Self-targeting is eligible; puppets,HP0,incapacitated,Sleep,Freeze and Stun are excluded under the shared conscious-ally policy. No stabilization/revival.

Markers also disappear on Nuri KO. Already-applied effects retain their ordinary timers after dismissal/KO; only the attached marker is removed. Support marker metadata is stripped before a fresh call so old effects cannot reacquire a marker. Marker visualization is a text badge alongside status badges, without replacing approved character art.

The existing physical-control formula converts25 named resistance points to6.25 application percentage points; Wind subtracts25 chance points. Previously automatic ordinary displacement uses a25% resistance roll, probabilistic push subtracts25. These differing conversions, generic bypass propagation and custom movement adapters remain OPEN for global reconciliation. No full movement immunity is claimed.

Retained work:Clinging Crawl/minor-terrain routes,custom movement/AI,shared resistance/formula/Resolve reconciliation,Numako Oil after dismissal/KO,environmental Fire/items/combos,Fire Wall,Cinder Mine,alternative prerequisites,remaining canonical aliases,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts and mission Sensory confidence. All earlier checklist integrations remain; six disputed weapon families remain UNCONFIRMED.

## Verification and next

18 focused tests pass:source costs,one payment,two-target healing/barriers,recipient expiry,nonadditive protection,invalid selections,purge scope,marker lifecycle,save/reload,target movement,own cooldowns,resistance and no automatic grants. Selected regression suite:1107 tests,1104 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Three documented selected-suite baseline failures and four older v89/v10 failures remain separate; unrelated GitHub Actions startup failures remain. Local JSX/full-build compiler unavailable; exact-commit Vercel status checked after publication. No fresh live campaign; the prior automatic approval save-overwrite rejection remains binding.

Slug3/4; Frog4/4; Snake4/4; overall15/20 eligible named kits implemented, NOT all creator content or integrations complete. NEXT:Kanna SUM-015 A-rank Slug, then Monkey/Dog B/A kits, remaining canonical rows and ALL retained integrations. After content completion, verify the full five-step creator on desktop/mobile, then present multiple UI concepts for approval BEFORE implementing the redesign.

Preserve14TP/max7 paid purchases,D1/C2/B3/A5,no startingS,numeric signs,scrollable techniques,no Leadership,adult Genin18+ (old intro-age bug still tracked),approved art and all remote LFS assets.
