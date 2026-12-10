# Chakra Reserve mission resource integration — v121

Locked source FUU-009, Fuinjutsu Simple Pool A10:T10; snapshot in chakra-reserve-source-v121.json. D-rank/1TP,0 Chakra activation cost,0 signs,0 cooldown,self,automatic. Before the mission store up to10 of your own Chakra; usable Max Chakra decreases by that amount; release once during the mission. Requires Basic Sealing Arts and a Reserve Seal.

## Completed batch

Creator mapping, Reserve Seal material preparation, Supplies amount selection, joint storage/reserve affordability, departure payment, field release, combat release, combat reports, save/reload and next-encounter hydration are connected for the existing cat/herb Supplies mission paths. No automatic grants or default charges. Preparation starts at0. Editing or clearing a plan spends no Chakra/material; departure commits both once. Invalid amounts, absent knowledge/actors/materials, insufficient Chakra and late changes reject atomically. Existing direct-deploy saves retain original behavior.

A prepared record holds amount,original maximum,mission ID and used flag. Available Chakra and maximum both decrease by the stored amount. Recovery/rest uses the reduced maximum; it cannot refill the sealed capacity. Release restores that maximum and adds only the stored amount, then persists spent status. It cannot be repeated after field/combat transition, report replay or JSON reload. Resources preserve exact current/max values rather than inflating them through a ratio against the unsealed maximum. A combat checkpoint blocks field release. Unconscious actors cannot release. Mission completion retains the existing campaign resource policy; reserves are not silently transferred or recharged for a new mission.

## Working choices versus locked rules

The source requires a Reserve Seal but does not price it. Working implementation: prepare one single-use Reserve Seal for10ryō in the existing village material workshop, consume one per charged ninja at departure, and keep it separate from carried consumable slots because it becomes the applied seal. No free material is granted. A zero reserve consumes none. Unused stock returns through existing village-reserve reconciliation; the consumed seal is not refunded by release.

Combat release consumes one normal action; field release outside combat is an explicit button with no added time cost. Those action/time/economy details are working choices, not newly locked source rules. Existing cat/herb Supplies adapters are covered. Other mission preparation adapters, reserve interaction with future Seal Break/Chakra Lock, capture/loss and generalized cross-mission storage remain OPEN. These limits do not close the full integration checklist.

Minimal functional controls were added to existing Supplies/mission views; no visual redesign or new art.14TP/seven paid purchases/D1 C2 B3 A5/no startingS, numeric signs, no Leadership and approved art/LFS remain unchanged.

## Verification

16 new tests pass. Selected regression:539 tests/536 pass/3 unchanged baseline failures (accuracy-team snapshot and Low/Kunai Feint preservation). Four older v89/v10 failures remain separate. The local JSX compiler remains unavailable; no fresh local JSX/full build is claimed. Verify exact-commit Vercel after publishing. No fresh live campaign or final visual review: earlier automatic approval rejection of Create new assignment due to save overwrite remains binding. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain tracked.

## Next

Sealing16/23 rows mapped. Seven remain: Chakra Suppression Seal, Element Dampening Seal, Seal Break, Grand Storage Seal, Barrier Array, Lockdown Array and Chakra Lock Seal. Next is the B-rank suppression/dampening/counter-sealing batch, including source effect eligibility and output/damage integration, followed by A-rank chains. Preserve every remaining canonical move, confirmed Tool, eligible B/A Summoning move and source integration. Core30/30 and Sensory21/21 are not all-content completion. Keep Fire Wall/Cinder Mine, alternatives, environments, combos, Sensory mission/range/confidence/clones, Thread links/objects, ammo, storage adapters and canonical formulas/defense order OPEN until done. Finish content and five-step verification before multiple UI concepts for approval.
