# D-rank summon move integration v77

This batch replaces the temporary v75 Hold Position action for the five creator-accessible D-rank summons with their approved production move kits, using the green v76 three-band formation substrate.

## Implemented
- **Mito**: Spring Assist direction variants are one technique presented as Front/Back choices; each moves one willing ally one band with no Formation Shift recovery. Tongue Snap is the light Contact fallback.
- **Nagi**: Venom Bite uses authored Poison I (3 damage/tick, 3 target turns); Coil Check adds immediate timeline Delay 10, or Delay 15 against an already-Poisoned target; Serpentine Pursuit makes the first voluntary one-band move toward Front each turn free.
- **Mitsu**: Soothing Mucus is fixed Heal 8 and same-band only; Cleansing Film is presented as Burn/Poison choices sharing one cooldown; Mucus Dab remains negligible ranged offense. Adhesive Body metadata (+15 forced-movement resistance) and Clinging Crawl metadata are carried on the actor.
- **Kobu**: Staff Jab and Staff Feint use Reach from Front/Mid. Staff Feint creates a guaranteed on-hit Coordination Opening consumed by the next other allied Contact attempt for +10 Accuracy and expiring when the target next acts.
- **Maro**: Scent Mark applies Mark Prey for two target turns without damage or screen bypass. Pursuit Bite gains +10 Accuracy against Marked Prey and waives only the first required one-band auto-advance recovery. Keen Nose mission metadata is retained.

## Engine substrate added
- Shared cooldown keys for directional/status-choice presentations of one technique.
- Same-band support validation.
- Authored Poison tick damage.
- One-use Coordination Opening accuracy and consumption.
- Mark Prey condition plus action-specific accuracy/free-advance hooks.
- Immediate Delay points mapped to the normalized live gauge as points / target meter speed.
- Start-of-own-turn expiration for setup states that must vanish before the target can act.
- Serpentine Pursuit free voluntary Front shift with per-turn reset.

## Compatibility
- Only SUM-001 / 007 / 012 / 017 / 022 replace Hold Position.
- C-rank and higher summons still retain temporary Hold Position until their own migration batch.
- No creator/campaign unlock is granted; explicit knownSummonIds remain required.
- Existing v74 persistence, v75 actor state, v76 formation behavior and legacy non-summoning combat remain unchanged.

## Validation
Focused v77 checks cover move-list replacement, Spring Assist, authored Poison I, Coil Check Delay, Serpentine Pursuit, same-band Slug support/shared cleanse cooldown, Reach/Coordination Opening substrate, Mark Prey pursuit, and passive metadata.

The existing v74 P-01–P-16, v75 actor, and v76 formation suites remain in CI. The first locked SUM-SIM neutral D-tier comparison remains the next executable balance step after this integration is green; v77 mechanics tests are not a balance PASS by themselves.

PR #38 stays draft and unmerged.

## CI correction
The first v77 workflow exposed two integration issues: Mitsu's heal preview was not consulting the same-band support validator, and the v75 Hold Position regression still used Maro even though D-rank actors had intentionally migrated off the temporary action. The correction routes heal previews through supportTargetValid and moves the legacy Hold Position regression to unmigrated C-rank Rinbo. No summon mechanics or balance values changed.
