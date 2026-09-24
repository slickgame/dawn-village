# M4.1A — Routine Mission Encounters — Acceptance Checklist

## Setup
Use an existing Dawn Village run with a player Jonin and three Genin. Open the Mission Board on the M4.1A branch.

Because routine encounter planning is deterministic per mission, do not repeatedly close/reopen the same posting expecting a new roll. Advance mission days / take other missions if needed.

## A. Mission generation / persistence
- [ ] Mission Board still shows the same postings when reopened on the same village day.
- [ ] Accepting and deploying a mission still initializes mission HP, Chakra, item, and projectile resources.
- [ ] A deployed mission gains a persistent routine encounter plan without exposing the hidden node schedule to the player.
- [ ] Refreshing the page does not reroll an active mission's routine encounter plan.
- [ ] Bandit Suppression missions produce expected objective opposition.
- [ ] Other archetypes sometimes have no routine combat and sometimes have a routine contact.

## B. Routine contact reveal
- [ ] When a routine contact occurs, the UI explicitly says the threat is consistent with the mission posting.
- [ ] It is visually / textually distinct from M4.0C dangerous escalation.
- [ ] The player is not told a hidden escalation roll or future dangerous encounter truth.
- [ ] Routine encounter does not falsely label itself as a rank escalation.

## C. Preparation choices
- [ ] Standard Squad Formation begins combat without special Guard preparation.
- [ ] Jonin Overwatch begins with the player Jonin Guarding.
- [ ] Prepared Opening is disabled without advance detection.
- [ ] Prepared Opening is available after strong warning / Intel / Readiness and begins with allies Guarding.
- [ ] Avoid Contact is disabled without advance detection.
- [ ] Avoid Contact is disabled for mandatory objective opposition.
- [ ] Successful avoidance adds route time, records the avoided contact, spends no combat resources, and returns to field navigation.

## D. Power relationship
- [ ] Fresh Genin can meaningfully damage and defeat routine D-rank opposition.
- [ ] The player Jonin still feels dramatically stronger / more reliable than a fresh Genin.
- [ ] Routine enemies do not feel like M4.0C elite enemies with merely smaller labels.
- [ ] C-rank routine enemies are noticeably stronger than D-rank routine enemies.
- [ ] A routine fight feels like a development opportunity for the students, not a fight the Jonin must solo.

## E. Combat integration
- [ ] Routine combat uses the existing M3 targeting controls.
- [ ] Hand signs / cast timeline / interruption still function.
- [ ] Items and Tactics function.
- [ ] Personality overrides still function.
- [ ] Bingo Book Analyze still functions.
- [ ] Jutsu field/combat proficiency telemetry still records correctly.
- [ ] Routine battle telemetry is tagged as routine mission combat rather than dangerous combat.

## F. Multi-encounter resource persistence
- [ ] Routine combat begins with current mission HP / Chakra rather than full sandbox values.
- [ ] Chakra used in field utility before combat remains missing at battle start.
- [ ] Damage taken in routine combat remains after returning to the mission.
- [ ] Chakra spent in routine combat remains spent after returning.
- [ ] Items used remain consumed.
- [ ] Projectile stock used remains depleted.
- [ ] Mission Resources encounter counter increments exactly once for the completed fight.
- [ ] If a dangerous escalation occurs later, it begins from the depleted post-routine resource state.

## G. Routine victory / defeat
- [ ] Victory returns to a routine aftermath screen.
- [ ] Continue Mission clears the active routine encounter and resumes the correct route node.
- [ ] A completed routine encounter does not immediately repeat after continuation or page reload.
- [ ] Defeat ends the mission and opens the normal mission debrief.
- [ ] Routine defeat does not apply permanent injury or death yet.

## H. Debrief
- [ ] Mission Debrief shows expected hostile contacts separately from dangerous escalation.
- [ ] Cleared routine encounters are counted.
- [ ] Avoided routine encounters are counted.
- [ ] Combat encounter total agrees with actual completed combat fights.
- [ ] Routine combat does not earn the dangerous-escalation reward bonus by itself.
- [ ] Filing the report applies mission rewards / fatigue / reputation exactly once.
- [ ] Routine combat totals persist into mission history.

## I. Dangerous escalation regression
- [ ] Dangerous escalation can still occur on a mission that also contained routine combat.
- [ ] Dangerous reveal still uses the hidden escalation state, not the routine encounter state.
- [ ] Jonin Takes Point / Defensive Formation / Emergency Withdrawal still function.
- [ ] Dangerous enemies remain substantially stronger than routine opposition.
- [ ] Dangerous combat result still writes mission resources correctly.

## J. Standalone regression
- [ ] Standalone Combat Test still creates the normal sandbox fight.
- [ ] Standalone Combat Test cannot consume an active mission's persistent resource pool.
- [ ] Equipment Manager, Bingo Book, Mastery Training, and Development Records still open normally.

## Pass condition
M4.1A passes when routine combat reliably feels like **expected mission work for a Genin squad under a much stronger Jonin**, while M4.0C escalation still feels categorically more dangerous and mission resource persistence remains correct across both encounter types.
