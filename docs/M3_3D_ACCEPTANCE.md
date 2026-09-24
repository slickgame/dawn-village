# M3.3D — Acceptance Checklist

Status: **Deferred for the next cumulative M3 playtest.**

## Mastery Training launcher
- [ ] M3.3D Mastery Training opens from the M3 shell.
- [ ] Existing Equipment, Bingo Book, and Combat launchers still work.
- [ ] Planner shows the correct current five-day range.

## Technique Practice
- [ ] A Genin only sees proficiency-eligible jutsu they already know.
- [ ] Selecting a jutsu shows its current tier / score, field-use count, and practice amount.
- [ ] Completing Technique Practice increases the selected jutsu's proficiency score.
- [ ] Another known jutsu does not increase from that same practice selection.
- [ ] Practice does not increment `techniqueUsage` combat-use counts.
- [ ] Practice does not directly trigger a combat-use related-jutsu discovery threshold.
- [ ] Higher current proficiency produces visibly smaller gains than low proficiency over repeated blocks.
- [ ] Matching elemental affinity can help practice gain without being required.

## Jonin mentorship
- [ ] Mentor Squad is the default Jonin focus.
- [ ] Student Technique Practice receives a stronger gain when the Jonin actively mentors and knows the same jutsu.
- [ ] Switching the Jonin to personal Technique Practice removes the active squad-mentor bonus for that block.
- [ ] Jonin personal Technique Practice improves only the selected Jonin jutsu.

## Hand Sign Drills
- [ ] Genin Hand Sign Drills increase persistent Hand Sign Speed.
- [ ] Jonin Hand Sign Drills increase persistent Jonin Hand Sign Speed.
- [ ] The speed gain diminishes at high Hand Sign Speed.
- [ ] Fatigue reduces Genin training effectiveness.
- [ ] Active mentorship helps Genin Hand Sign Drills.

## Rest
- [ ] Rest & Recovery reduces Genin fatigue.
- [ ] Rest does not increase technique proficiency or Hand Sign Speed.

## Calendar / persistence
- [ ] Completing the block advances `run.day` by exactly 5.
- [ ] Existing `trainingBlock` increments by 1.
- [ ] Student fatigue / development block counts update.
- [ ] Closing and reopening the app preserves Technique Practice progress.
- [ ] Closing and reopening the app preserves Hand Sign Speed.
- [ ] The underlying M2 squad screen reflects the new day / fatigue after M3.3D closes.

## Combat connection
- [ ] A practiced jutsu shows the increased proficiency score when Combat Test is reopened.
- [ ] Increased proficiency still influences execution reliability / Chakra instability as in M3.3B.
- [ ] Increased Hand Sign Speed reduces effective cast burden where M3.3C thresholds allow it.
- [ ] M3.3C Action Timeline / CASTING / interruption behavior remains intact.

## Regression
- [ ] Existing ordinary M2 training still works.
- [ ] Technique Instruction still teaches unknown techniques rather than acting as mastery practice.
- [ ] Combat Growth Recorded still appears after completed combat.
- [ ] Bingo Book persistence remains intact.
- [ ] Equipment persistence remains intact.
