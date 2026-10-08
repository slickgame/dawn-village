# Sealing storage and barriers — v117

Live source: planning workbook Fuinjutsu Simple Pool A1:T20, preserved in sealing-source-v117.json. Implements FUU-001 Storage Seal, FUU-010 Expanded Storage Seal, FUU-002 Minor Barrier Seal and FUU-011 Barrier Seal in existing Supplies/combat paths. Sealing4/23 creator rows mapped/tested; cross-system limitations below remain OPEN. Sensory21/21 and core30/30 do not mean full creator completion.

## Locked source rules

Storage Seal:D/1TP,2 Chakra,1 sign; sealed allowance20% of normal capacity. Expanded Storage Seal:C/2TP,5 Chakra,0 signs; requires Storage Seal, replaces its allowance with40%, never60% combined. Mission-prep contents persist until consumed/returned. Sealed contents do not occupy ordinary slots.

Minor Barrier Seal:D/1TP,5 Chakra,2 signs,CD2; self/ally18 Barrier until broken or next completed recipient turn. Barrier Seal:C/2TP,9 Chakra,3 signs,CD2; requires Minor Barrier Seal, grants32 Barrier until broken or2 recipient own turns. Non-additive barrier contributions preserve their individual remaining durations and all lose absorbed damage together. Applying weaker protection cannot restore spent stronger protection or extend its expiry.

All four form a legal6TP/four-purchase starting build, gated to Sealing Arts. Existing saves receive no automatic techniques. Storage techniques remain in the creator/known list and are used through Supplies, not false combat commands.

## Working implementation details and retained limits

Existing consumable-slot capacity remains8 Jōnin/6 Genin, one unit per slot. Fractional sealed allowances round DOWN: Storage adds1 sealed slot; Expanded adds3 for Jōnin/2 for Genin. The source percentages are locked; slot granularity/rounding are a working bridge until canonical weight/equipment capacity is reconciled. Weapons, separate ammunition and keys retain their existing handling; broad sealing of arbitrary gear remains OPEN.

Supplies now offers an explicit sealed-storage checkbox and shows ordinary/sealed counts separately. Both compartments draw from the same real village stock; oversubscription, malformed quantities, unavailable carriers, inadequate capacity and insufficient departure Chakra reject. Packing itself costs no items or Chakra. Departure pays the selected highest-known seal once per carrier only when sealed contents are nonempty. Repeat deployment is idempotent; clearing the plan clears both compartments.

Cat/herb packed missions persist sealedPacks alongside ordinary carriedPacks. Combat continues using the existing pooled inventory and ordinary item action costs. Reconciliation allocates remaining items to ordinary packs first and sealed packs second, so neither copy can duplicate consumed supplies. KO does not automatically discard belongings. Return combines remaining mission inventory with village reserve once; future assignments start empty rather than auto-packing returned stock. Legacy in-flight/unpacked mission behavior remains unchanged. New field finds use ordinary space because these seals are prepared before departure; no free mid-mission resealing is invented.

This is the existing packed cat/herb mission integration. Other mission adapters without Supplies, cross-mission resealing containers, generic inventory-swap costs, Grand Storage quick retrieval and global weight/equipment/ammunition unification remain explicitly OPEN. Do not label those integrations complete from the4/23 count.

Barrier application records separate non-additive contributions. Older contributions tick even when a new self-barrier is added on that turn, while the new contribution keeps its granting-turn exemption. Source Chakra-derived suppression/scaling and canonical defense ordering remain pending broader reconciliation. No new barrier art/redesign is included.

## Verification

475 focused/regression tests:472 pass/3 unchanged documented baseline failures (accuracy-team snapshot and two physical/illusion feint preservation cases). All18 new tests pass: legal builds/no grants, source capacity fractions, separate stock/slot checks, cat/herb costs and deployment idempotence, JSON persistence, pooled consumption/returns, legacy paths, field-find capacity,18/32 Barrier, target validation, real absorption, independent expiry, delayed casting and pure previews.

The prior cached local JSX compiler is unavailable in this environment; no fresh local JSX compilation or full local production build is claimed. Inspect exact-commit Vercel build/deployment status after push. No fresh live campaign or final visual review. Earlier automatic review rejected Create new assignment due to save-overwrite risk; NEVER bypass. Four older v89/v10 failures and unrelated GitHub Actions startup failures remain separately tracked.

## Next

Next compatible Sealing batch: Hindering Seal, Disrupting Seal, Dulling Seal and Fortifying Seal, then remaining control/strain/resource chains and B/A arrays/counters. Preserve all23 source rows, including storage upgrades and their unfinished integrations. Continue remaining confirmed Ninja Tools, eligible B/A Summoning and canonical moves.

Retain Sensory mission/range/confidence/Shadow Clone Relay work; Fire Wall/Cinder Mine, alternate prerequisites, environments/collateral, combos, Thread objects/links, puppet artwork, ammo unification and canonical combat formulas/defense ordering. Finish all content/integrations and five-step creator verification before multiple UI concepts for approval.

Preserve14TP/seven paid purchases/D1 C2 B3 A5/no startingS; numeric signs/scrolling; no Leadership; approved Naruto-anime art/LFS; adult Genin18+ and tracked intro-age bug. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED; no merge/force push.
