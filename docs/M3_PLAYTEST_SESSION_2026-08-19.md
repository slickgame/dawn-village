# M3 Cumulative Playtest — 2026-08-19

## Observed working from user playtest/screenshots
- Equipment manager opens and allows distinct squad loadouts (examples observed: Field Sword, Field Staff, Standard Kunai Pouch).
- Combat launches successfully with Jonin + three Genin versus three enemies.
- Dynamic Fight categories and personal technique lists render correctly.
- Action Preview renders estimated damage and hit chance.
- Conditional projectile supply is active; user explicitly confirmed Kunai Throw consumes a kunai correctly.
- Personality override system triggered during live play.
- Analyze successfully created a Roadside Scout profile.
- Analyzed enemy showed Known Profile / BOOK markers in combat.
- Bingo Book viewer persisted the Roadside Scout entry and displayed role, Wind affinity, strong attributes/disciplines, equipment, and known techniques.
- A later identical Roadside Scout encounter loaded the saved Bingo Book profile.
- Elemental interaction messaging appeared in live combat (Wind advantage observed in battle log).
- Combat completed successfully with Squad Victory.

## Important clarification: 23–29 preview vs 13 actual damage
This was **not a damage-formula mismatch**. The preview shown in the screenshot was for **Straight Punch** (23–29 estimated damage, 97% hit chance). On confirmation, Kaori's personality override triggered. The battle log then showed:

- Kaori acted on instinct instead of following the original command.
- Kaori used **False Sound** instead of Straight Punch.
- False Sound dealt 13 damage and applied Disrupted.

So the preview was for the commanded move, while the resolved move was different. This is mechanically consistent with the Hybrid personality-control design, but the UX is too easy to misread as a broken forecast.

### UX follow-up
- Make personality overrides much more explicit at resolution, ideally naming both moves: e.g. `Kaori ignores the Straight Punch command and uses False Sound instead.`
- Consider a short visual `IMPULSE OVERRIDE` / `ACTED ON INSTINCT` callout rather than relying only on the battle log.
- Action Preview should make clear that its estimate applies to the **selected command** and that a Genin may occasionally override it.

## Other screenshot finding
The generic Action Preview footer currently says projectile supply is spent on commit even for non-projectile actions such as Straight Punch. That message should only appear when the selected action actually has a projectile supply cost.

## Expected prototype limitation visible in screenshots
Large equipped weapons are not yet reflected in the Genin battle art (e.g. a Field Sword/Field Staff can be equipped while the static character art remains unchanged). This is already known/deferred art work, not a combat-system failure.

## Still worth testing in this session
- Equipment changes survive close/reopen and full page reload.
- Items: First Aid Kit, Chakra Ration, Stabilizing Salve, Smoke Bomb, Explosive Tag; verify quantities decrement correctly.
- Shuriken and Senbon supply decrement; Shuriken Fan spends 3.
- Sword/Staff attacks do not consume the weapon.
- Guard, Wait, Charge Chakra, and Protect behavior.
- Protect targeting and one-hit cover consumption.
- Re-analyzing the same enemy increments/refreshes one Bingo Book entry rather than duplicating it.
- Bingo Book survives a full browser reload.
- Different enemy types produce separate entries.
- Flee remains clearly disabled.

## Result
The current M3 combat architecture is broadly functioning in live play. No blocker was observed. The main issue found so far is **clarity around personality overrides versus Action Preview**, plus the overly generic projectile-supply footer.