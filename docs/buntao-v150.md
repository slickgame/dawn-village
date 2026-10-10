# Buntao — v150

Source: live planning workbook, Summoning Rebuild A83:F99, captured in buntao-source-v150.json. Parent 0b703736c16442503e913abc04c21c91883a6d97. PR38 remains DRAFT/UNMERGED; no merge or force-push.

## Locked source rules implemented

SUM-004 Buntao is a separate Frog-contract A-rank call:5TP,24 Chakra,7 numeric hand signs,150HP/24 Chakra,Large ×0.55 tempo. No free grants to existing characters. Restricted Uru/Daigoro remain later-only. Creator stays14TP/max7 paid purchases,D1/C2/B3/A5,no startingS.

- Great Leap Transport:3 own Chakra,CD1 own turn;Buntao plus up to2 selected willing conscious same-band allies move to a selected allied band without Formation Shift recovery. Functional destination/passenger controls added to the existing combat menu.
- Landing Crash:5 own Chakra,CD2;free self-leap to Front,then up to2 selected enemies in the frontmost occupied enemy band,Power20/Accuracy76. Landed hits push1 toward Back or apply Delay10 if blocked. Already Front is legal. Front-entry reactions resolve before damage;a carrier killed or pushed out of Front cannot complete the crash.
- Heavy Body Slam:free Contact/Front fallback,Power18/Accuracy80;landed Delay10,no push.
- Great Frog Leap:ordinary voluntary movement base recovery0 for1 band/10 for2. Explicit blocked boundaries and Bind remain blocking;every crossed boundary applies authored hazards/tool fields. Leap transport resolves each passenger separately and stops the group after the boundary that knocks out its carrier.

## Working policies and remaining integrations

Source leaves exact raw attributes open;existing authored summon stats retained. Ability signs0 and Slam cooldown0 are working implementation values. Shared Taijutsu scaling/mitigation,accuracy,Delay35 cap and target-turn cooldown machinery remain current engine policies,not newly locked formulas. Conscious currently excludes KO/Sleep;movement-lock conditions still prevent travel. Same-band Transport is rejected as a no-op;zero passengers is legal. Passengers share the existing2-band-per-turn movement limit. Invalid commitments reject before payment;invalidated delayed casts retain spent Chakra. Saved commitments retain origin,destination and passenger IDs,not mutable UI choices.

Ordinary shifts retain added illusory distance and Oil Slick friction;explicit free Transport/Crash suppress Formation Shift recovery. Minor water/mud/obstacle/vertical-route exemptions are tagged but full environmental route adapters remain OPEN,as with earlier Frogs. Leap party travel is simultaneous at each boundary;dead passengers stop while surviving carrier continues. Reaction order uses existing Interception/Quickdraw ordering;global arbitration/custom movement adapters remain OPEN. Route Callout is consumed when used by ordinary Buntao movement. No full redesign was attempted.

This batch completes4/4 eligible Frog kits and12/20 total creator-eligible named kits. It does NOT close all creator content or all Frog integrations. Numako Oil persistence after dismissal/KO,environmental Fire/item/combos,all other retained specialty/canonical integrations remain OPEN. Fire Wall,Cinder Mine,alternative prerequisites and unfinished environmental/combo work have not been dropped. Six disputed weapon families remain UNCONFIRMED.

## Verification

18 focused tests pass:source costs/gates,own resources,party selection,Bind/barriers/limits,ordinary movement,hazards/carrier and passenger KO,bounded Crash,push/Delay/miss/Substitution,Front-entry Interception cancellation,preview immutability,saved delayed commitments,ledger restoration/no free grants. Selected regression manifest:1047 tests,1044 pass,3 unchanged failures:invalid enemy support snapshot shape,Low Feint longer penalties,Kunai Feint longer debuffs. Four older v89/v10 failures and unrelated Actions startup failures remain separate. No local JSX compiler/full build;exact-commit Vercel status checked after publishing. No fresh live campaign test:prior automatic approval review blocked Create new assignment for save-overwrite risk;not bypassed.

## Next

Live-source eligible Snake B/A kits,then Slug/Monkey/Dog B/A kits;remaining canonical rows and ALL retained integrations. Full five-step desktop/mobile creator verification follows content completion. Then present multiple UI concepts for approval BEFORE implementing redesign. Preserve approved art/LFS,numeric signs,scrolling techniques,no Leadership,adult Genin18+ (older intro-age bug still tracked).
