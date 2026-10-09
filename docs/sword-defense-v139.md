# Sword defense — v139

Live workbook Ninja Tools Simple Pool A33:T38,read2026-10-09;snapshot sword-defense-source-v139.json. Maps ONLY PLN-TOOL-052 Deflecting Guard and PLN-TOOL-054 Guard Break Cleave. Snapshot also retains next Sword/Chain rows,not claimed implemented. Sword4/6 mapped;33 Tools rows. Four mapped Sword choices8TP/four. No automatic grants.

Deflecting Guard:C2,0 Chakra/signs,CD2,self preparation. One eligible weapon contest:success negates normal/light strike or halves eligible Heavy physical damage. Area,ninjutsu,elemental,automatic,explicit oversized and no-reaction packets excluded. Requires equipped Priority Sword;Disarmed blocks preparation/reaction. Full parry prevents that packet's damage/riders but not later independent hits;Crosscut cannot get both-hit Bleed if one is parried. Successful deflection can use the existing learned Kunai reply path if otherwise eligible and equipped.

Guard Break Cleave:B3,Power32,Accuracy68,CD2,0 Chakra/signs,Contact/Heavy. Requires Crosscut working path. Bypasses ordinary Guard,not Protect or chakra defenses. If ordinary Guard was present,landed Cleave applies physical Defense Down for1 target turn. Miss/Substitution preserve Guard/no rider. Barrier may absorb HP damage while landed rider applies. Unguarded/Protect target gets normal Power32 heavy strike without conditional rider. Stronger/longer existing Defense Down retained. Sword attempt draws blade.

## Working rules and retained gaps

Source leaves contest coefficient,light/heavy cutoff and preparation expiry unspecified. Working contest60+.35×(defender mean effective Agility/Perception/Blade−attacker corresponding weapon execution),clamped10–90. Explicit Heavy tag or per-hit Power>20 is Heavy. tooLargeToDeflect/Oversized excludes authored oversized attacks. Preparation spends main action,expires2 own turns,and is consumed on first eligible landed packet,success or failure;miss/Clone leaves it ready. Preparing Guard leaves blade Ready/Drawn state unchanged. Broader incapacitation/global defense/reaction-order reconciliation remains OPEN.

Defense Down magnitude15% is working,physical-only;source locks1 target turn but not magnitude. Source68 (Slow) uses authored low Accuracy and Heavy tag;no invented extra timing penalty. Alternative heavy-sword training route remains OPEN. Source conditions,damage and prior Sword/Staff working formulas are retained;no global defense calibration claim.

## Deployment recovery and verification

The v138 code commit82643ed3865ff488594393e628d036af76b8d765 failed its deployment,but unchanged runtime at docs-only follow-up e38ab88a6b2df6c9d6951ca136141265d4a3f2af deployed successfully:https://vercel.com/slickgames-projects/dawn-village-playtest/8y94kQe1LvZYiTCTZrXULKUZ2CmE. Thus current branch was deployed at start of this batch. Original failure cause remains unverified;Vercel connector scope403 persists. No access workaround attempted.

16 focused tests pass;860 selected/857 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover costs/prerequisites,contest outcomes/eligibility,Disarmed,light/heavy,packet-level multihit,miss/expiry,Guard/Protect/Barrier/Substitution,conditional rider/stronger status,preview purity,saved cooldown and no auto grants. No JSX edits/local full build/fresh live campaign. Exact-commit Vercel checked separately after publication. Prior automatic rejection of Create new assignment for save overwrite remains binding. Adult Genin18+/intro-age and unrelated Actions startup issues remain tracked.

## Next

Quickdraw Counter AND Iaido Finisher,including voluntary Front-entry and Contact-commit reaction triggers,Ready consumption,nonautomatic attack cancellation,mastery path and existing Bleed bonus. Then confirmed Chain&Sickle/WarFan/ChakraBlades/Arsenal Scroll,eligible B/A Summoning,remaining canonical rows and ALL historical checklist integrations. Global Bleed/per-instance blade/Genin utility,Staff gear/training/reaction limitations remain OPEN. Fire Wall/Cinder Mine,alternative prerequisites,environment/combos and every retained integration are not dropped. Complete content and five-step verification before multiple UI concepts for approval before redesign.
