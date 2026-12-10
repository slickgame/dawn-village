# Grand Storage and sealed retrieval — v124

Grand Storage Seal (FUU-018) completes the23/23 creator source mappings in the Sealing pool. This does NOT close all Sealing integrations or all creator content. Core30/30 and Sensory21/21 remain separate counts.

Live source: Fuinjutsu Simple Pool A19:T19 and Scaling Rules A146:H152. Snapshot: grand-storage-source-v124.json. Workbook rules are unchanged.

## Locked source behavior

Grand Storage is A-rank,5TP,10 preparation Chakra,0 hand signs and0 cooldown. Requires Expanded Storage Seal. Storage → Expanded Storage → Grand Storage costs8TP/three purchases. No automatic grants to existing characters. No starting S rank.

Highest learned storage allowance wins:20/40/60% of normal carrying capacity, never additive. Sealed contents use real pre-packed stock and do not consume ordinary pack space. Preparation Chakra is paid once at departure when the sealed compartment is used. Grand Storage grants one quick retrieval per own turn without normal inventory-swap cost; it does not grant a free item use or attack.

Newly prepared cat/herb missions now distinguish sealed supplies from ready combat items. A carrier retrieves one unit from their own seal through the Items panel. Grand users can retrieve quickly once in that own turn; ordinary retrieval spends an action. Ready item use retains its original turn/resource/target rules. Unused previously readied storage supplies return to their seal when another item is retrieved, preventing accumulation of extra readied supplies. Failed, missing, KO, wrong-owner, casting or completed-battle retrieval requests do not spend inventory/time.

The quick-use marker persists through checkpoint JSON reload; reloading cannot grant another quick retrieval. It resets naturally with the owner turn clock. Normal retrieval completes the existing turn pipeline. Retrieval itself does not heal, restore Chakra, tick the timeline in quick mode, grant a technique, or consume the item.

Inventory preparation, encounter hydration, combat settlement, resource reports and cat/herb result adapters preserve sealed versus ready quantities. Reports calculate item consumption from total owned supplies, including sealed stock. Unused retrieved units are re-sealed during settlement; return adds village stock exactly once. The next encounter starts from surviving prepared stock, not the original packing plan.

Direct-upgrade presentation: Barrier Seal hides Minor Barrier Seal in the ordinary Fight list while preserving its learned prerequisite. Barrier Array remains separate. Storage uses only the highest known profile and is not duplicated into Fight commands.

## Working implementation decisions and compatibility

- Current slot model floors the percentage to whole consumable slots: Jōnin8 normal gives4 Grand sealed slots; Genin6 gives3. General weights/gear/ammunition storage is still OPEN.
- Ordinary inventory retrieval uses one main action at0 Chakra; one unit is retrieved at a time. These timing/quantity defaults are working choices, not newly locked source numbers. A readied supply is held outside the packed compartment until use/swap; one unused readied storage supply per carrier is supported.
- Once retrieved, supply use follows the existing squad-shared ready inventory. Consumption allocation treats retrieved units as spent before other ready units for settlement; unused units are restored in carrier order. Ownership-specific item-use/hand equipment rules remain broader future inventory work.
- In the field, inventory remains a total ownership ledger; no combat-turn retrieval tax is added outside combat. Version2 reconciliation keeps sealed allocations first and consumes ordinary carried allocations first. A pre-existing storage regression assertion is updated for this explicit new-departure policy; returned totals remain unchanged.
- New departures record storageAccessVersion2 and preparation profiles. Existing in-flight saves lacking that marker retain their original pooled inventory and old allocation order; they are not retroactively charged or split. No stored stock is manufactured during hydration.
- Storage preparation currently represents its scroll medium through prepared-container state. Physical reusable medium stock/price/weight, arbitrary gear/ammo storage, other mission engines and cross-mission containers remain OPEN for Supplies/economy reconciliation. Reserve Seal material behavior is unchanged.
- Seal Break interaction with storage/mission/Reserve/walls/legacy effects, maintained/preparation strain, global defense order/floor, older accuracy, mixed/ongoing damage, prepared Dampening and every retained integration remain OPEN.

## Verification

18 new tests pass. Cumulative selected suite:597 tests,594 pass,3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Manifest and raw results are in the release package. Existing storage/Reserve regressions pass with the documented new-departure allocation assertion. Four older v89/v10 failures remain separately documented.

No fresh local JSX compilation/full build: compiler unavailable in the restored workspace. Exact-commit Vercel is checked after publication. No fresh live campaign/final visual review. Earlier automatic approval rejected Create new assignment due to save-overwrite risk; it is not bypassed. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain tracked.

## Next

Continue the confirmed Ninja Tools source pool in connected batches, starting with shared utility/foundation choices and their real material/ammunition prerequisites. Reconcile existing Weapon Feint/Smoke and related behaviors before creating duplicates; then projectile and confirmed weapon chains. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. Eligible B/A Summoning and remaining canonical rows also remain.

Keep ALL retained Fire Wall/Cinder Mine, alternative routes, environments, combos, Thread, Sensory, ammo, storage and formula integrations on the complete checklist. After ALL content and five-step creator verification, present multiple UI concept art examples for approval BEFORE redesign. Preserve14TP/seven paid purchases/D1 C2 B3 A5/no startingS, numeric signs/scrollable techniques/no Leadership, approved Naruto-anime art and full remote Git LFS tree. PR38 stays DRAFT and UNMERGED; no force-push.
