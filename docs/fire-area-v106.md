# Fire area creator chain — v106

Adds Flame Arc and Furnace Wave and unlocks Flamebreak Wave. Core expansion **29/30 playable**; Chakra Tether Rescue and its Chakra Thread prerequisite remain. Full specialty pools and source extensions still precede UI redesign.

Source: Moves!A186:AU189, read October7,2026, preserved in fire-source-v106.json; Flamebreak Wave from the existing complete expansion snapshot. Source rank, chakra, cooldown, power, accuracy and targeting are retained. The old Flame Arc/Furnace rows leave signs and Burn buildup unspecified: signs3/7 and Burn contests30% for2 turns /45% for3 turns are **working implementation decisions**, not locked planning numbers. No source workbook numbers changed.

| Move | Rank / TP | Chakra | Signs | CD | Power / accuracy | Targets / effect |
|---|---|---:|---:|---:|---|---|
| Flame Arc | C / 2 | 10 | 3 | 1 | 14 / 75 | Up to3 enemies in frontmost occupied opposing band; positive HP hit enables30% base Burn contest,2 target turns |
| Furnace Wave | B / 3 | 22 | 7 | 3 | 30 / 68 | Up to4 enemies across Front+Mid or Mid+Back; positive HP hit enables45% base Burn contest,3 target turns |
| Flamebreak Wave | A / 5 | 30 | 9 | 4 | 24 / 86 | Up to3 enemies in one band; positive HP hit enables50% base Burn contest,2 target turns |

Burn uses the existing bounded per-turn Fire damage rule; this does not create a new buildup-meter subsystem. Existing affinity/proficiency cost adjustments apply. Lower-duration Burn reapplication now preserves a longer existing Burn instead of shortening it. Preview labels use the action's actual duration rather than the generic four-turn default.

## Creator and combat behavior

Existing Ember Shot→Flame Arc→Furnace Wave→Flamebreak Wave costs **11 TP /4 purchases**. Real prerequisite checks, Fire affinity, Ninjutsu35/50 and Primary Ninjutsu65 A-rank gates apply. Saved purchased moves hydrate normally; old characters are not automatically granted new techniques. Existing Ember Shot runtime values are preserved; its older canonical numerical/buildup reconciliation is still open. The source's alternative basic-Fire Flame Arc prerequisites and alternative Fire Wall Furnace path remain explicit work, not falsely mapped aliases.

Flame Arc targets only the frontmost occupied enemy band at commitment and resolution. If Front is empty, Mid can become eligible; if a new Front occupant screens a committed Mid band, those Mid targets are dropped. Furnace uses the existing selected adjacent-band pair with maximum4, while Flamebreak uses a single band with maximum3. Target IDs and bands survive casting/JSON reload; no replacement targets, duplicate selections, mixed nonadjacent bands or extra payments.

Accuracy/damage/Burn resistance resolve per target. Wet weakens Fire and blocks new Burn on that hit; Substitution and fully absorbed HP damage prevent the rider. Misses do not ignite targets. Existing Clone, shared wall and individual defense handling apply. Flamebreak creates neither friendly fire nor a lingering zone. Furnace's longer numeric sign burden uses the existing casting timeline.

## Explicit remaining content

Fire Wall boundary zones, Cinder Mine traps, environmental ignition/cover destruction, source-authored collateral/civilian/objective risks, heated-band aftermath and global Fire/Wind combo hooks remain OPEN. No authored aftermath or terrain system was silently invented. The full source checklist includes these entries and the alternative prerequisite routes. Selecting29/30 expansion moves does not mean all canonical source content is complete.

## Verification and next work

**265 focused/regression tests pass**, including7 new tests covering legal creator/hydration, frontmost-band changes, four-target adjacent-band selection, one cost/per-target Burn, accurate duration preview, Wet/Barrier/Substitution/miss counterplay, non-shortening Burn and saved delayed casts. CombatSandbox/JoninCreator JSX compile. No fresh live campaign/browser verification; prior automatic review blocked potentially overwriting a campaign. Four older baseline v89/v10 test failures and unrelated GitHub Actions startup failures remain documented outside the passing suite.

Next: Chakra Thread/Tether Rescue, full Puppetry with Medical toxin delivery, remaining Sensory/Sealing/confirmed Ninja Tools, eligible B/A Summoning, and full source-extension reconciliation. UI concept examples need approval after content closure. PR38 remains draft/unmerged; original art/LFS preserved.
