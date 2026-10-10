# Prepared weapon scroll and Storage Draw — v146

Live Arsenal source:Ninja Tools Simple Pool A56:T62. Refreshed complete Tools source A1:T62,read October9,2026 America/New_York;see arsenal-scroll-source-v146.json and ninja-tools-source-v146.json. The complete checklist now uses this refreshed Tools table,including previously absent Smoke Withdrawal PLN-TOOL-008 and Interception Thrust PLN-TOOL-045. Both remain OPEN. Historical Staff5/5 and Shared Fieldcraft7 counts covered the earlier snapshot only;current source has another eligible row in each. No source extensions have been dropped.

Storage Draw PLN-TOOL-090 mapped:55 Tools rows,Arsenal1/4 creator rows. Grand Arsenal Release is S/later-only and remains outside starting creation. This is NOT full creator content or Arsenal completion.

## Source behavior and lifecycle

Storage Draw:D1,3 Chakra,1 numeric sign,CD1,self. Uses the main action to draw and immediately equip an owned weapon packed into a prepared weapon scroll before mission departure. It creates nothing and never refills ammunition. No Priority requirement is added to the action itself.

Village material preparation offers Weapon Scroll after learning Storage Draw. Supplies starts empty. Pack the scroll ready on the Jōnin,then select an owned,unequipped,unassigned reserve weapon under Prepared Weapon Scroll. A stored weapon cannot simultaneously be ready-carried. Unstore it before removing the scroll. Invalid,duplicate/unowned/equipped/assigned choices and in-flight changes reject without mutation.

Cat and Herb mission departure carry the exact manifest separately from general Fuinjutsu sealed supplies. Stored gear is unavailable to Quick Swap. Combat has a Stored Weapon selector and a preview. The action validates owner-ready scroll and stored ID before payment,equips the selected weapon,updates equipment/basic actions,moves it into ready-carried gear,and removes it from the stored list. The reusable empty scroll remains packed. Supplies do not reset. The previously active weapon remains carried. A compatible learned Quick Swap may switch ready Priority gear afterward.

A committed stored ID survives casting/save reload; changing the live selector cannot redirect a committed draw. Normal1-sign activation uses current short-cast rules; delayed-release coverage uses an explicit9-sign test fixture to exercise the actual cast path. Combat report and subsequent encounter restore the stored/empty state and drawn active loadout,without replenishing the departure manifest. Undrawn contents remain stored. Existing characters/saves receive neither the new move nor a prepared scroll automatically. General Sealing storage does not substitute for a prepared weapon scroll.

## Working choices and retained integration scope

Source fixes D1,3 Chakra,1 sign,CD1,and real prepacked equip behavior. Working physical-media/economy choices:20ryo reusable empty standard scroll,one pack slot,one stored reserve weapon for this standard preparation. No free scroll is granted. Current ownership UI uses the Jōnin’s explicit startingReserveEquipment,excludes assigned/equipped gear,and supports the existing Cat/Herb departure pipelines. Runtime draw is not Priority-gated,but later armory acquisitions,per-instance gear quantities/weight,Genin-specific scroll packing,other mission adapters and multi-scroll loadouts remain OPEN. Weapon weight retains the existing separate gear model; the scroll is not claimed to grant free general carry capacity. Run-level equipment ownership is unchanged; active loadout persists within mission resources using the existing ready-weapon model.

Scroll attacks are NOT implemented here. Scatter Release,Weapon Rain,Twin Scroll Arsenal need separately owned stored-projectile stock,atomic4/8/12-unit consumption,source target limits,Control/Tools damage,1-turn Accuracy Down for Twin,and saved resource/mission reporting. Do not reuse loose projectile defaults as free scroll ammunition. Grand Arsenal remains later-only. Smoke Withdrawal and Interception Thrust are explicitly carried forward for the confirmed Tools completion batch.

## Verification

18 focused tests pass;982 selected/979 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures remain separately tracked. Tests cover purchase/ownership,packing exclusivity,actual Cat/Herb departures,atomic validation,draw/equip/basic commands,no ammunition refill,ready gear,forced delayed-cast/reload,empty/undrawn persistence,report/next encounter and material return. Updated MissionPacking.jsx and CombatSandbox.jsx with small functional controls;local JSX/full build unavailable. Exact-commit Vercel build/deployment checked after publication. No fresh live campaign test:prior automatic rejection of Create new assignment due to possible save overwrite remains binding.

## Next

Prepared scroll ammunition and Scatter Release → Weapon Rain → Twin Scroll Arsenal. Then remaining confirmed Tools additions Smoke Withdrawal/Interception Thrust,eligible B/A Summoning,remaining canonical moves and ALL retained integrations. Preserve Fire Wall/Cinder Mine,alternative prerequisites,environments/combos,Thread/Sensory/storage/gear/ammo,post-KO fields/smoke,Ricochet/payloads,Seal Break/Reserve/walls,Dampening/upkeep/preparation strain,Senbon training,mixed damage/global defenses/reactions,blade/Genin/custom movement adapters,blast-zone and War Fan adapters. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked. Six disputed weapon families remain unconfirmed. Full content first,then five-step desktop/mobile verification,then multiple UI concepts for approval BEFORE redesign.
