# M3.3E — Ninja Development & Mastery Records

Status: IMPLEMENTED · hands-on validation deferred to cumulative M3.3C/D/E playtest.

## Goal
Give the player one coherent, player-safe record for understanding how each Genin is developing without exposing hidden generator values.

## Added
- New **Development Records** launcher and full-screen squad record.
- Switch directly among all three assigned Genin.
- Player-facing development summary generated only from information already exposed by gameplay systems.
- Known-technique cards with:
  - rank/category/element,
  - proficiency tier and score where eligible,
  - field-use count,
  - focused-practice XP,
  - hand-sign count and current effective sign burden,
  - current cast delay/burden,
  - proficiency-based Chakra stability information,
  - learning source.
- Casting profile with persistent Hand Sign Speed and counts of sign-based / currently delayed / immediate techniques.
- Technique Development list for partially learned jutsu.
- Combat record for battles, wins/losses, actions, technique use, KOs, and times knocked out.
- New forward-looking specialization telemetry for Items, Tactics, Analyze actions, Weapon Arts, and weapon-family usage.
- Equipment summary plus evidence-based weapon familiarity reads.
- Discovered aptitude section that only shows existing **Suspected / Confirmed** reads.
- Recent mastery/general-training history.

## Hidden-information boundary
M3.3E intentionally does **not** display:
- raw hidden discipline aptitude values,
- raw hidden specialty aptitude values,
- raw hidden weapon-familiarity numbers,
- hidden affinity before it is tested,
- hidden personality/growth values that have not been discovered.

Weapon familiarity is represented through observable evidence such as recorded field use and known techniques rather than the hidden generator number.

## Specialization telemetry
`src/developmentTelemetry.js` extends future completed-combat records with player-facing counters:
- item uses,
- tactic uses,
- Analyze actions,
- Weapon Arts uses,
- uses by weapon family.

This is applied only when the existing M3.3A combat report is successfully applied, so duplicate combat-result writeback does not double-count the new record.

Older battles are not retroactively assigned Item/Tactic/Analyze specialization counts because the old compact save history does not preserve enough actor-level detail. Existing battle and per-technique-use records remain visible.

## Relationship to earlier systems
- M3.3A supplies persistent combat and technique-use telemetry.
- M3.3B supplies per-jutsu proficiency and reliability.
- M3.3C supplies hand-sign requirements and projected cast burden.
- M3.3D supplies focused practice and Hand Sign Speed training.
- M3.3E combines those systems into one readable development record.

## Architecture
- `src/ninjaDevelopment.js` builds a player-safe view model from persisted run state.
- `src/NinjaDevelopment.jsx` renders the squad record.
- `src/developmentTelemetry.js` records future field-specialization counters.
- `src/m3-3e.css` provides the records UI.
- `src/AppM3.jsx` hydrates/synchronizes the record with combat, equipment, and mastery-training changes.

## Validation status
M3.3C was deliberately deferred from hands-on testing. M3.3D was built on top of it and also deferred. M3.3E should therefore be tested together with C/D in the next cumulative playtest rather than treated as independently validated.

A local build could not be executed from the assistant container because that environment cannot resolve `github.com`.
