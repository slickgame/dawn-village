# Moro — v151

Source:live workbook Summoning Rebuild A173:F185,captured in moro-source-v151.json. Parent354ff3f99eef22444952be05236abfd9401d28e2. PR38 DRAFT/UNMERGED;no merge/force-push.

## Source rules implemented

SUM-009 Moro is a separate Snake-contract B3 call:16 Chakra,5 numeric signs,88HP/26Chakra,Medium×.70 tempo. All resources belong to Moro. No automatic new calls for existing characters;one active summon limit preserved. Renga remains pending;Sairen stays progression-only.

- Cobra Fang:free Contact/Front Power13/Accuracy88,65% base PoisonII for3 target turns,5 base damage per tick,CD1. Stronger Poison replaces weaker,equal refreshes,stronger existing poison retained. Miss/Substitution cancel poison;working delivery policy also requires positive HP damage.
- Pursuit Strike:3 Chakra,CD1;advance up to2 bands toward Front without formation recovery,then attack the first legal frontmost enemy at Power12/Accuracy86. Already-Poisoned landed target receives Delay10. No legal target means movement only. Bind,blocked boundaries,turn movement budget,screening,boundary hazards and Front-entry Interception apply;KO or displacement out of Front cancels the attack portion.
- Shed Skin:optional reaction costing5 Chakra,CD3 own turns. Explicit player opt-in controls for reaction and optional retreat. Eligible direct single-target attacks get20 Evasion defense;physical Bind gets20 named resistance points. Direct Sealing Bind uses the existing accuracy-contest adapter. Failure can produce a free1-band retreat toward Back. No existing status is cleansed;active Bind still prevents retreat. Area/zone and counter chains are ineligible. Direct item attacks use the same optional defense. Reaction settings,resources and cooldowns persist through the summon ledger/save.
- Low Profile traversal identity is retained as a passive tag;minor-terrain route adapters remain OPEN.

## Working values and retained integrations

Exact raw attributes remain existing authored values (source leaves them open);ability signs0 are working implementation values. Existing Taijutsu/Poison/accuracy formulas and Delay35 cap are unchanged. The approved physical-control profile converts20 named resistance to5 application percentage points before caps;Sealing Bind currently treats20 resistance as20 application points. This cross-system conversion is a WORKING adapter requiring global reconciliation,not a newly locked source formula.

Current reaction UI follows Roku's prior opt-in approach:toggle before resolution,then spend on the next eligible attempt while enabled and ready. It is not a new mid-animation prompt. Choice-per-trigger UX and global reaction arbitration remain OPEN. One single-target multi-hit sequence is one reaction/payment;retreat only if every packet fails/diverts/is substituted. A fully absorbed landed hit is still a hit and does not trigger retreat. Screen/cap interactions follow existing accuracy machinery;global evasion formula reconciliation remains OPEN. Item explosive-tag delivery follows the current single-target item definition,not an invented area blast.

Pursuit chooses the first legal frontmost target like the prior Seki pursuit. Delayed/save-restored execution preserves the relative Front intent;it revalidates live paths,not a stale destination override. Future explicit enemy choice,custom movement/AI tactics and all minor-terrain/impassable-route adapters remain OPEN. Retreat counts toward the existing2-band movement budget;it never bypasses Bind/barriers and takes authored boundary hazard damage. Unknown future restraint types still require explicit adapters.

All earlier retained integrations remain:Numako Oil persistence after dismissal/KO,environmental Fire/items/combos,Fire Wall,Cinder Mine,alternative prerequisites,canonical aliases/formulas,Sealing media,Medical/Puppetry integration,gear/economy/Genin loadouts,mission Sensory confidence and global movement/reaction rules. No planned move has been deleted or considered complete merely because its catalogue row is mapped. Six disputed weapon families remain UNCONFIRMED.

## Verification

21 focused tests pass. Selected manifest1068 tests:1065 pass,3 unchanged failures (invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs). Separate four older v89/v10 failures and unrelated Actions startup failures remain. Functional JSX reaction controls added;local JSX/full build unavailable,exact-commit Vercel checked after push. No fresh live campaign:prior automatic approval rejection of Create new assignment for save overwrite remains binding.

## Next

13/20 eligible named summon kits playable;Snake3/4,Frog4/4. This is NOT full creator/integration completion. Next:Renga SUM-010 complete capture/crush batch (Predator's Snare,Crushing Coil,Tail Hammer,Ironcoil Mass),then Slug/Monkey/Dog B/A kits;remaining canonical rows and ALL retained integrations. Full five-step desktop/mobile creator verification after content;then multiple UI concepts for approval BEFORE redesign. Keep14TP/max7,D1/C2/B3/A5,no startingS,numeric signs,scrolling,no Leadership,adult Genin18+ and approved art/LFS. Older intro-age bug remains tracked.
