# M3 Targeting UX Regression Check

Status: **Focused follow-up after the successful 2026-08-19 cumulative M3 playtest.**

This pass changes interaction only; combat formulas, inventory rules, Bingo Book behavior, and personality mechanics should remain unchanged.

## No accidental immediate actions
- [ ] Clicking **Chakra Focus** once only selects it and shows details.
- [ ] Clicking **Substitution** once only selects it and shows details.
- [ ] Clicking **Guard / Wait / Charge Chakra** once only selects the tactic and shows details.
- [ ] Clicking a self action a second time commits it.
- [ ] Alternatively, selecting a self action and clicking the acting ninja twice commits it through battlefield targeting.

## Target-first flow
- [ ] With no action selected, click an enemy once: the enemy becomes the held target without spending the turn.
- [ ] Choose Straight Punch: the held enemy remains selected and Action Preview appears.
- [ ] Switch from Straight Punch to another enemy-targeted Fight action: the same enemy stays held if valid.
- [ ] Switch Fight tabs while no action is selected: the held target remains.
- [ ] Switch from Fight to Tactics before choosing a tactic: the held target remains.
- [ ] Choose Analyze with that enemy held: the target remains and the Tactic Preview appears.

## Action-first flow
- [ ] Click an enemy-targeted action once: it selects without firing.
- [ ] Click a valid enemy once: preview appears.
- [ ] Click that enemy again: action commits.
- [ ] Instead of clicking the target twice, click the already-selected action a second time after a valid target is held: action commits.

## Ally/support targeting
- [ ] Select an ally before choosing an item; First Aid Kit / Chakra Ration keep that ally selected.
- [ ] Cycling between compatible ally-target items does not force target reselection.
- [ ] Protect retains another ally as a target.
- [ ] Protect clears the held target if the held target is the acting ninja, because Protect cannot target self.

## Incompatible target changes
- [ ] Hold an enemy, then select an ally-target item: the enemy target clears.
- [ ] Hold an ally, then select an enemy-target attack: the ally target clears.
- [ ] Hold anyone other than the acting ninja, then select a self action: the held target clears.
- [ ] No command silently retargets to a different character.

## Selection clarity
- [ ] A held battlefield target displays the TARGET marker even before an action is chosen.
- [ ] Targets valid for the currently selected command have the stronger targetable affordance.
- [ ] Active-unit panel reports the held target and whether it is valid for the current selection.
- [ ] Non-projectile Action Preview no longer claims projectile supply will be spent.
- [ ] Projectile actions still explain their supply cost before commitment.
- [ ] Action Preview warns that a Genin personality override can change the resolved command, reducing confusion when forecast damage differs because the Genin acted on instinct.

## Regression
- [ ] Kunai consumption still works.
- [ ] Items still decrement correctly.
- [ ] Analyze still persists to the Bingo Book.
- [ ] Known Bingo Book profiles still load in later identical encounters.
- [ ] Personality overrides still function.
- [ ] Combat can still reach victory/defeat without getting stuck in selection state.
