# Renga — v152

Live source:Summoning Rebuild A187:F202 in planning workbook;captured in renga-source-v152.json. Parent0c6741957d0a96527556191c55d8e18b6fa2f931. PR38 DRAFT/UNMERGED;no merge/force-push.

## Locked source implementation

SUM-010 Renga:separate Snake-contract A5 call,24 Chakra/7 numeric signs,150HP/28Chakra,Large×.55. Own resources;no automatic new calls for old characters. Restricted Sairen remains later-only.

- Predator's Snare:7 Chakra,CD3 Renga turns,82 base physical application against one visible enemy in any band. On success,Renga shifts Front without recovery,then drags the recipient up to2 bands directly to Front and applies physical Bind1 target turn. No HP damage. Anchored/blocked target movement gives Delay15 without Bind. Target must actually reach Front alive to gain Bind. Existing stronger Bind is retained. One payment/action;selected target survives delayed/save-restored execution.
- Crushing Coil:5 Chakra,CD1,Contact Power18/Accuracy82. Active physical/illusion Bind or Sealing Bind at resolution gives25% final damage after defenses. No duration extension;unrelated immobility alone does not count as Bound.
- Tail Hammer:0 Chakra,Contact Power16/Accuracy80;landed Delay10,no Poison/Bind/Push.
- Ironcoil Mass:+20 ordinary forced-movement resistance. Existing physical/Wind contests read the named resistance;ordinary auto-displacements now have a working resistance adapter rather than immunity. Explicit bypass flag ignores this adapter.
- Ground Serpent passive identity retained. Full authored mud/brush/clutter/size-appropriate route adapters remain OPEN,not claimed complete.

Snare reuses explicit Protect/barrier control-delivery eligibility and Clone diversion. Damage-triggered Guard/Substitution are not consumed by this damage-free control. Bind on Renga prevents his advance;target's existing physical Bind does not prevent forced drag. Blocked self path rejects before payment. Boundaries apply hazards to each mover;Renga KO/displacement out of Front prevents capture,recipient KO before Front prevents Bind. Front-entry Interception/Quickdraw reactions run for both moving units. Shed Skin can resist the capture. UI uses existing target selection and previews;no redesign.

## Working rules versus locked source

Exact raw stats remain previously authored (source leaves them open). Technique signs0 and Tail Hammer CD0 are working values. Snare uses the earlier approved v82 physical-control pressure/resistance/size formula with base82 and independent Bind strength. General Taijutsu/accuracy/mitigation/Delay35 cap remain existing engine rules,not a newly locked global formula.

Ironcoil's20 named points become5 application percentage points in the physical-control formula;Wind subtracts20 chance points under its existing implementation. Previously automatic ordinary pushes/pulls use a20% resist roll,while existing probabilistic pushes subtract20. These differing conversions and global reconciliation remain explicitly OPEN;no full movement immunity is introduced. Generic resistance-bypass propagation to every older contest still needs reconciliation;new automatic adapters honor ignoreForcedMovementResistance. Custom movement paths outside current shared handlers remain OPEN.

Target already Front cannot be dragged,so current working policy gives Delay15/no Bind. Already-Front Renga can attempt capture even if personally movement-bound because he need not advance. Own voluntary movement remains subject to2-band turn limit;forced target travel does not consume its voluntary budget. Existing stronger/longer Bind is retained instead of being overwritten by a weaker one-turn effect. Unsupported ambiguous Protect/barrier eligibility fails closed like the existing physical-control bridge. Snare preview shows conditional application after delivery;Clone diversion and reaction displacement can still prevent the final capture.

Retained integrations:minor-terrain routes,custom movement/AI and reaction arbitration,shared resistance/formula reconciliation,Numako Oil persistence after dismissal/KO,environmental Fire/items/combos,Fire Wall,Cinder Mine,alternative prerequisites,remaining canonical aliases,Sealing media,Medical/Puppetry,gear/economy/Genin loadouts and mission Sensory confidence. Six disputed weapon families remain UNCONFIRMED. Nothing has been dropped to rush UI.

## Verification and continuation

21 focused tests pass:source/creator costs,atomic payment,screening bypass,target routing,physical barriers/clones,Anchor/Delay,Bind preservation,boundary KO,entry reactions,Shed Skin,resistance/no immunity,Coil final bonus/defenses,delayed target/save restoration,own cooldowns and no free calls. Selected regression manifest1089 tests:1086 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Four older v89/v10 failures and unrelated Actions startup failures remain separate. No new JSX;local full build unavailable,exact-commit Vercel checked after push. No fresh live campaign:prior automatic approval save-overwrite rejection remains binding.

14/20 eligible named summon kits playable;Snake4/4,Frog4/4. NOT full creator or integration completion. NEXT:live-source Slug B/A kits,then Monkey/Dog B/A,remaining canonical rows and ALL retained integrations. Full five-step desktop/mobile verification after content,then multiple UI concepts for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adult Genin18+ (old intro-age bug tracked),approved art/LFS.
