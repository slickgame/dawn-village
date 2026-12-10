# D-rank Bronze and Silver gear pilot

The original pilot applies to version-47 Missing Cat Recovery and Medicinal Herb Gathering routes. It covers all six ordinary equipment slots. Ninja Tool kits are separate. Newly deployed version-48 D-rank routes use the Silver redistribution below. Gold chests, chest-color odds, keys, older deployed routes, mission pay, and enemy victory loot keep their existing rules.

## Bronze

Each opened chest has one ordinary pack slot's worth of contents. Choose one outcome for the slot.

| Chance | Contents |
| ---: | --- |
| 79.75% | Draw from the existing Bronze consumable table |
| 10% | One Smoke Bomb on Missing Cat or one Stabilizing Salve on Herb Gathering |
| 3% each | Scout Hood, Hand Wraps, or Dawn Cord |
| 0.5% each | Weatherproof Cloak or Trail Canteen |
| 0.25% | Calico Scout Hood on Missing Cat or Silverleaf Hand Wraps on Herb Gathering |

The initial 10% mission-supply outcome is a substitute, not a second item. Preview contents shows the resulting chance of each item appearing, including matches between the base and mission-specific rolls.

## Silver

Keep the existing supply bundle. Use at most one bonus slot, with the following marginal chances per opened chest.

| Chance | Bonus |
| ---: | --- |
| 56% | None |
| 25% | Trail Boots, with the existing seed and gate |
| 7.5% each | Field Staff or Scout Cloak |
| 1.5% each | Weatherproof Cloak or Trail Canteen |
| 1% | Calico Scout Hood on Missing Cat or Silverleaf Hand Wraps on Herb Gathering |

The new Silver outcomes use a separate seeded draw only when the existing boots roll misses. They never stack with the boots or each other. Bronze fits one slot and Silver never exceeds three. Gold remains consumable-only under the existing table.

### Silver redistribution

Version-48 routes use 20% Trail Boots, 10% Field Staff, and 10% Scout Cloak. Version-47 routes keep 25%, 7.5%, and 7.5%. Both keep 40% basic gear, 4% rare or signature gear, and 56% supplies only. Each chest still uses the same supply bundle and no more than one additional gear slot. A chest already stored in a save never rerolls on entry or opening.

Use `?preview=mission-preparation&step=route&activity=chest&tier=Silver&silver-study=proposed&contract=cat&loot=staff&state=near-full`. Choose `silver-study=current` for the version-47 odds, `contract=herb` for Medicinal Herb Gathering, or `loot=boots|staff|cloak|supplies` to exercise other seeded examples. Open **Preview contents** before using the matching key. The examples identify the three items being compared without revealing which of them a sealed chest rolled. The regular campaign discovery rules are unchanged.

The default **Field Dispatch** preview is shared by Bronze, Silver, and Gold. It keeps a single scrollable item list, regular discovery rules, and individually listed odds even for unknown items. Opening these notes never opens the chest. Append `chest-style=dispatch` to open the notes immediately in the isolated playtest. The `dossier`, `cabinet`, and `ledger` parameters are archived visual concepts only.

The [Mission Rewards planning tab](https://docs.google.com/spreadsheets/d/1M7WbQkXaaqxMnQabNPaUKe5cp96aGDS_-bbnSIrmovs/edit#gid=1585288700) treats minor discoveries separately from D-rank contract pay. This study leaves the core payout alone and checks the existing bonus slot.

## Field passives

Gear must be worn when deployed. Packing a reward does not equip it. Filing the mission report adds returned gear to the shared armory.

| Gear | Scope while equipped |
| --- | --- |
| Weatherproof Cloak | Removes up to 1 extra fatigue at the wearer's first qualifying Recovery. |
| Trail Canteen | Gives up to 3 extra HP at the wearer's first qualifying Recovery. No revival or healing above max HP. |
| Calico Scout Hood | Increases the wearer's first actual Tracking or Investigation check by up to 4 percentage points. |
| Silverleaf Hand Wraps | Increases the wearer's first actual Field Medicine check by up to 4 percentage points. |

The first qualifying use is saved for the mission. Duplicate copies of the same passive do not stack or refresh it. Check passives respect the existing chance cap. No passive awards a clue, heals a KO, rerolls a check, or improves drop odds.

## Playtest

The public preview is isolated from campaign saves. Use `?preview=mission-preparation&step=route&activity=chest&tier=Bronze&loot=basic` for a basic find. Use `tier=Silver&loot=signature&contract=herb` for a three-slot signature bundle. Optional `state=full` gives every carrier a full pack to test the swap. Use `?preview=mission-preparation&step=route&activity=recovery&gear=passives` for a squad with the Cloak and Canteen already equipped.

Next review Gold separately with the existing two- to three-slot budget. For named enemy salvage, preserve the existing 0.5% mutant-cat insight and contract pay. A named salvage result should replace the ordinary victory-item roll, not add a second payout.
