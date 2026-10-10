# Chain & Sickle foundations/control — v141

Live workbook Ninja Tools Simple Pool A37:T43,read2026-10-09 America/New_York;snapshot chain-source-v141.json. Maps PLN-TOOL-060–064 only. Five moves9TP/five purchases,Chain5/7;40 Tools source rows mapped. Not all creator content. Drag and Reap/Reaping Lock rows retained in snapshot and explicitly unfinished.

Locked rows:Chain Lash D1/Power10/Accuracy84/CD1/Reach,45-base Slow−20%1 target turn. Reaping Cut D1/Power10/Accuracy88/CD0/Contact,30% Bleed. Ankle Snare C2/requires Lash/Power6/Accuracy82/CD2/Reach,landed Delay15 plusSlow−20%1 target turn. Hooking Reap C2/requires Reaping Cut/Power18/Accuracy82/CD1/Contact,+10 Accuracy against currently Slowed target,45% Bleed. Weapon Catch B3/requires Snare/Power8/Accuracy78/CD3/Reach,landed Delay10 plus65-base Disarmed check against removable weapon. All zero Chakra/signs/ammunition,equipped Priority Chain & Sickle required. No automatic grants.

## Shared behavior and working rules

Reach operates from Front/Mid against opposing frontmost occupied band;Back must advance to Mid. Sickle Contact advances to Front and respects screening. Slow/Delay are landed-hit riders:Barrier absorption retains them,miss/Clone/Substitution cancel them. Snare Slow has no extra chance check;existing Slow ward may prevent Slow without preventing Delay. Stronger/longer Slow remains. Global external-delay cap35 remains. Hook bonus recognizes ordinary Slow,caltrop Slow and sealing Slow;distinct Chill is not counted as the named Slowed status.

Physical power uses Strength × Chain&Sickle proficiency via established canonical weapon formula. Accuracy uses existing Agility/Perception bridge. Chain Lash45-base and Catch65-base control use base+.15×(mean effective Agility/Perception−effective target Agility),clamped5–95. These coefficients are working values,not locked source math. Weapon Catch shares Staff Disarmed's working2-target-turn duration,deterministic removable-capability selection,bound/unarmed immunity and status recovery. No physical gear deletion;instance selection/gear acquisition and global reaction reconciliation remain OPEN.

Reaping Cut/Hooking Reap use shared wound Bleed:one application check after positive noncritical HP wound damage,tick20%,3 target turns,stronger prior Bleed retained. These are working values pending global calibration;source explicitly leaves shared Bleed calibration open. The generic woundBleed field now shares the existing Sword sequence rider without changing Sword metadata or behavior. Chain attacks do not alter Sword Ready/Drawn state.

## Verification

17 focused tests pass;896 selected/893 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Coverage:legal build/prerequisites/scaling,Reach/Contact/screens,Lash chance,Snare Delay/Slow/wards/stronger status,Hook aim,Bleed absorption/Clone,Catch eligibility/bound immunities/failed control/Delay,save/cooldown/preview/no auto grants. No JSX edits/local full build/fresh live campaign. Exact-commit Vercel status checked after publication. Prior automatic rejection of Create new assignment for save overwrite remains binding. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next and retained scope

Drag and Reap plus Reaping Lock as one conditional sequence batch:chain first,sickle only on landed chain,distinct per-stage power/accuracy,Slow/Delay setup,final-damage bonuses,Bleed chance and pre-activation Slow snapshot. Then War Fan,Chakra Blades,Arsenal Scroll,eligible B/A Summoning and remaining canonical rows. Keep ALL earlier checklist integrations:Fire Wall/Cinder Mine,alternative prerequisites,environment/combos,Thread/Sensory/storage/gear/ammo,post-KO fields/smoke,Ricochet/payloads,SealBreak/Reserve/walls,Dampening/upkeep/prep strain,Senbon training,mixed damage/global defenses,reaction precedence,blade/Genin/custom movement adapters and blast-zone authoring. Finish content and five-step desktop/mobile verification before multiple UI concepts for approval before redesign.
