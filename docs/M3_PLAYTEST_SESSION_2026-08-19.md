# M3 Cumulative Playtest — 2026-08-19

## Final status
**PASS — cumulative M3 combat playtest completed successfully.**

The user completed the remaining checks from the cumulative M3 test and reported that everything mentioned was working correctly. No gameplay blocker was found.

## Confirmed working
- Equipment manager opens and allows distinct squad loadouts.
- Equipment changes persist across close/reopen and page reload.
- Combat launches successfully with Jonin + three Genin versus three enemies.
- Dynamic Fight categories and personal technique lists render correctly.
- Action Preview renders estimated damage and hit chance.
- Conditional projectile supply works.
- Kunai Throw consumes one kunai.
- Shuriken and Senbon projectile consumption works as intended.
- Multi-projectile consumption works as intended where applicable.
- Sword and Staff attacks do not consume the equipped weapon.
- Items work, including First Aid Kit, Chakra Ration, Stabilizing Salve, Smoke Bomb, and Explosive Tag.
- Item quantities decrement correctly when committed.
- Guard, Wait, Charge Chakra, Protect, and Analyze work.
- Protect targeting and one-hit defensive cover work.
- Personality override system triggers during live play.
- Analyze creates and refreshes Bingo Book records correctly.
- Re-analyzing an identical enemy refreshes/increments the existing record rather than creating duplicates.
- Different enemy types produce separate Bingo Book records.
- Analyzed enemies show Known Profile / BOOK markers in combat.
- Bingo Book records persist across encounters and browser reloads.
- A later identical enemy encounter loads the saved Bingo Book profile.
- Elemental interaction messaging and persistent analyzed-affinity knowledge work in live combat.
- Flee remains visibly disabled during the sandbox phase.
- Combat resolves successfully through Squad Victory.

## Important clarification: 23–29 preview vs 13 actual damage
This was **not a damage-formula mismatch**. The preview shown in the screenshot was for **Straight Punch** (23–29 estimated damage, 97% hit chance). On confirmation, Kaori's personality override triggered. The battle log then showed:

- Kaori acted on instinct instead of following the original command.
- Kaori used **False Sound** instead of Straight Punch.
- False Sound dealt 13 damage and applied Disrupted.

So the preview was for the commanded move, while the resolved move was different. This is mechanically consistent with the Hybrid personality-control design.

### UX follow-up retained
- Make personality overrides much more explicit at resolution, ideally naming both moves: e.g. `Kaori ignores the Straight Punch command and uses False Sound instead.`
- Consider a short visual `IMPULSE OVERRIDE` / `ACTED ON INSTINCT` callout rather than relying only on the battle log.
- Action Preview should make clear that its estimate applies to the **selected command** and that a Genin may occasionally override it.

## Other screenshot finding retained
The generic Action Preview footer says projectile supply is spent on commit even for non-projectile actions such as Straight Punch. That message should only appear when the selected action actually has a projectile supply cost.

## Expected prototype limitation
Large equipped weapons are not yet reflected in the Genin battle art (for example, a Field Sword/Field Staff can be equipped while static character art remains unchanged). This is deferred presentation work, not a combat-system failure.

## Playtest conclusion
The current M3 combat architecture is validated strongly enough to move forward. Fight / Items / Tactics, personal loadouts, equipment gating, conditional projectile consumption, elemental interactions, personality overrides, Analyze, and persistent Bingo Book knowledge all survived the cumulative hands-on test.

Before or alongside the next milestone, make the two small UX fixes above. The next major development step can begin transitioning combat from sandbox-only resolution toward persistent combat telemetry/result writeback, which will unlock technique-use persistence, jutsu proficiency, related-jutsu discoveries from real battles, inventory reconciliation, and later injuries/consequences.
