# Cumulative Playtest — M3.3C–E + M4.0A–D

## Purpose
This is the validation gate before the planned continuous action-gauge / Combat 2.0 rewrite.

The test should verify not only that individual buttons work, but that the complete loop now feels coherent:

**Dawn Village → Mission Board → Briefing → Deploy → Field Utility → Possible Escalation → Combat → Continue / Retreat / Fail → Mission Debrief → Development**

## Part 1 — M3.3C Hand Signs + Cast Timeline
- Select a signless action and verify immediate execution.
- Select multiple jutsu and compare hand-sign count, Hand Sign Speed, and projected cast position.
- Trigger Interruption Risk; Cancel must commit nothing.
- Continue Casting; Chakra is reserved and the ninja enters CASTING.
- Verify the caster receives no ordinary action menu while forming signs.
- Verify automatic execution when the cast marker reaches the front.
- Attack an enemy caster and observe hold-concentration or interruption behavior.
- Let an allied caster be hit and verify the same rules.
- Verify a single-target cast does not silently retarget if its committed target becomes invalid.
- Confirm enemy casters use the same timeline rules.

## Part 2 — M3.3D Mastery Training
- Run Technique Practice on a known technique.
- Verify practice increases proficiency without falsely increasing field-use count.
- Run Hand Sign Drills and verify Hand Sign Speed increases.
- Verify the changed proficiency / signing speed is visible in later combat.
- Verify Jonin mentoring improves appropriate Genin practice.
- Verify high mastery improves more slowly than low mastery.

## Part 3 — M3.3E Development Records
- Open each Genin's Development Record.
- Verify known techniques, proficiency, field uses, practice, hand signs, casting read, partial learning, combat record, equipment, and discovered aptitudes.
- Confirm only Suspected / Confirmed information is exposed.
- Confirm raw hidden generator values are not visible.

## Part 4 — M4.0A Mission Board
- Inspect multiple mission postings.
- Confirm rank, archetype, objective, destination, risk, reward, terrain, briefing confidence, and possible field utility are readable.
- Close/reopen the board on the same village day and verify postings do not freely reroll.
- Accept one mission and verify only one active mission is allowed.

## Part 5 — M4.0B Field Utility
- Deploy the squad and navigate several nodes.
- Use at least one Sensory / tracking / scouting solution.
- Use at least one non-sensory utility technique if available (Clone, Transformation, elemental utility, Medical, Genjutsu, tools, etc.).
- Confirm unavailable utility choices remain visible but clearly disabled.
- Confirm successful field utility records the character and source technique/specialty.

## Part 6 — M4.0D Resource Pressure
- Watch Mission Resources after deployment.
- Use Chakra-based field utility and verify mission Chakra decreases.
- Verify that decrease persists into later nodes.
- If a dangerous encounter occurs, verify the battle begins with the already-reduced Chakra value.
- Spend an item and projectile supply in mission combat.
- Finish combat and verify HP, Chakra, item counts, and projectile supply remain depleted afterward.
- Confirm standalone Combat Test does not alter active mission resources.

## Part 7 — M4.0C Dangerous Escalation
Because escalation is intentionally uncommon, repeat missions / advance village days until one appears rather than changing the hidden chance during the real test.

When one appears:
- Confirm the mission briefing did not expose the hidden roll beforehand.
- If Sensory / tracking / scouting found warning evidence, confirm the reveal acknowledges advance detection.
- Compare Jonin Takes Point, Defensive Formation availability, and Emergency Withdrawal.
- Verify the player Jonin feels much stronger and more reliable than the Genin.
- Verify elite enemies are qualitatively stronger, not merely larger HP bars.
- Try interrupting an elite enemy's cast.
- Verify the encounter feels like the Jonin must contain the main threat while protecting the students.

## Part 8 — Mission Outcomes
### Victory
- Win a dangerous encounter.
- Continue the route.
- Verify combat depletion persists.
- Finish the mission and file the debrief.
- Verify danger compensation, mission reward, reputation, day advancement, teamwork, fatigue, mission records, and field-development evidence.

### Withdrawal
On a later dangerous mission, attempt Emergency Withdrawal.
- Successful withdrawal should go to debrief.
- It should be treated as a responsible retreat from under-briefed danger, not automatically as ordinary cowardice/failure.
- Failed withdrawal should begin combat with the intended disadvantage.

### Defeat
If practical, lose one dangerous mission.
- Verify debrief records KO / poor condition.
- Verify no permanent injury or death is applied yet.

## Part 9 — Persistence / Reload
During at least one active mission:
- close Mission Board,
- refresh the page,
- reopen Mission Board.

Verify active mission, route progress, warnings, mission resources, encounter status, and later final report remain intact.

## Part 10 — Regression sweep
Recheck:
- Equipment Manager
- Bingo Book
- Mastery Training
- Development Records
- standalone Combat Test
- targeting-first / action-first controls
- Items / Tactics
- personality override
- projectile consumption
- Bingo Book Analyze
- combat-growth writeback

## Pass gate before M3.4
Proceed to the continuous action-gauge rewrite only if:
1. casting / interruption is understandable,
2. mission combat returns cleanly to the field loop,
3. resource persistence does not duplicate or reset unexpectedly,
4. mission finalization applies consequences exactly once,
5. hidden information remains hidden,
6. the Jonin/Genin power relationship feels correct,
7. field-use ninjutsu creates meaningful mission decisions.
