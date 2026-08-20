# M3.3E — Focused Acceptance Checklist

This checklist is intentionally saved for the next cumulative M3.3C/D/E playtest.

## 1. Open / squad switching
- Open **M3.3E Development Records** from the game shell.
- All three assigned Genin appear as tabs.
- Switching tabs immediately refreshes portrait, summary, techniques, combat record, equipment, and training information.

## 2. Hidden-information boundary
- No raw hidden discipline aptitude values appear.
- No raw hidden specialty aptitude values appear.
- No raw hidden weapon-familiarity values appear.
- An untested affinity remains `Untested` rather than revealing the generated affinity.
- Suspected / Confirmed aptitude reads match the information already discovered in normal training.

## 3. Known technique records
For at least one Genin:
- known techniques appear,
- rank/category/element are sensible,
- proficiency tier/score matches M3.3B/M3.3D values,
- field-use count matches persistent combat use,
- focused-practice XP reflects M3.3D practice without inflating field-use count,
- source reads Academy/starting repertoire for starting techniques or the actual progression source for learned techniques.

## 4. Hand signs / cast burden
Compare a signless action and a sign-based jutsu:
- signless technique reads `None` / `Immediate`,
- sign-based jutsu shows base signs,
- higher proficiency can reduce effective sign burden,
- current cast burden/delay agrees with the M3.3C action preview for the same Genin/jutsu,
- persistent Hand Sign Speed matches the M3.3D training screen.

## 5. Partially learned techniques
- Any jutsu between 1–99% learning progress appears under Technique Development.
- A fully learned technique no longer appears there and instead appears in Known Techniques.

## 6. Combat record
After a completed battle:
- battles / victories or defeats increment,
- actions and technique uses remain sensible,
- KOs and times knocked out agree with battle results.

For a battle completed after M3.3E is active:
- using an Item increments Items Used for the acting ninja,
- using a Tactic increments Tactics Used,
- Analyze increments Analyze Actions,
- a Weapon Art increments Weapon Arts and the relevant weapon-family evidence.

Repeating/reopening an already-written combat result must not double-count these values.

## 7. Equipment / familiarity
- currently equipped Weapon and Tool match Equipment Manager.
- familiarity is shown as a readable evidence-based phrase rather than a hidden numeric value.
- field-use evidence rises as corresponding Weapon Arts are actually used.

## 8. Training history
- M3.3D mastery blocks appear in recent development history.
- the selected jutsu name is shown for Technique Practice.
- a recent ordinary M2 training block can appear as the latest general-training record.

## 9. Cross-system refresh
- complete a Mastery Training block, reopen Development Records, and verify proficiency / Hand Sign Speed / fatigue changed.
- change equipment, reopen Development Records, and verify loadout changed.
- complete combat, reopen Development Records, and verify combat + field counters changed.

## 10. Regression
- Bingo Book still opens.
- Equipment Manager still opens.
- Mastery Training still opens.
- Combat Test still opens.
- the underlying M2 squad screen remains usable.

## Stop and report if
- hidden numbers leak,
- development records show stale values after another system updates the save,
- practice increases Field Uses,
- cast burden disagrees with combat preview,
- one completed battle writes specialization counters more than once,
- switching Genin shows information from the wrong student.
