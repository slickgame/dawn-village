# M4.2A — Acceptance Checklist

## Open / navigation
- Open **M4.2A / Squad Bonds** from the village screen.
- Verify Player Jonin + all three assigned Genin appear as perspective tabs.
- Switch perspective repeatedly and confirm the cards always describe the selected character **toward** the target.
- Confirm A → B can differ from B → A.

## New-squad baseline
On a fresh squad before meaningful mission history:
- Genin relationships should read as new / unproven rather than deeply trusted.
- Genin should show some professional respect toward the Jonin without automatically showing deep personal trust.
- No raw numeric relationship scores should be visible.

## Relationship axes
Confirm each directional relationship shows readable states for:
- Trust
- Respect
- Rivalry
- Friction
- Familiarity

Confirm these can coexist rather than collapsing into one friendship score. In particular, rivalry should be able to rise alongside respect or trust.

## Field-utility memory
Complete a mission where a Genin makes a meaningful field-utility contribution.
- File the mission report.
- Open Squad Bonds.
- Confirm another Genin can retain a field-trust or rivalry/inspiration memory tied to that event.
- Confirm the relevant relationship read changes only once.

## Objective-decision memory
Complete a mission objective that records a relationship hook.
- Verify the debrief names the relationship memory.
- File the report.
- Confirm the corresponding directional relationship includes the event in recent memory.

## Standout-combat rivalry
During mission combat, have one Genin clearly stand out with a KO or repeated technique use.
- File the mission report.
- Confirm another Genin can gain a rivalry-inspiration memory toward the standout student.
- Rivalry and/or respect should move without forcing Trust to become high.

## Protective concern
Allow one Genin to be knocked out during a mission encounter.
- Permanent injury/death must remain disabled.
- File the report.
- Confirm another Genin can retain a protective-concern memory.
- The relationship should not be mislabeled as generic rivalry.

## Jonin ↔ Genin directionality
After a completed mission:
- inspect a Genin → Jonin relationship,
- inspect Jonin → the same Genin.

Confirm the student side is framed as trust / experience operating under the mentor, while the Jonin side represents working confidence / professional rapport rather than claiming a fixed player emotion.

On a responsible withdrawal from a hidden dangerous escalation, confirm Student → Jonin can still gain a positive leadership memory rather than automatically treating the retreat as cowardice.

## Idempotency
After a mission report changes a relationship:
- note the readable relationship states,
- close Squad Bonds,
- close the Mission Board,
- refresh the page,
- reopen Squad Bonds several times.

The same mission memory must not repeatedly increase the relationship on every hydration/open.

## Existing-save migration
If the current save already contains M4.1B `relationshipSeeds`:
- open Squad Bonds before completing another mission,
- verify those stored seeds populate relationship memories when possible,
- verify no save reset is required.

## Hidden-information boundary
Stop and report if the UI exposes:
- raw hidden personality values,
- raw growth aptitudes,
- raw discipline/specialty aptitudes,
- hidden weapon-familiarity values,
- internal relationship scores.

Readable relationship bands and visible core traits are allowed.

## Combat boundary
M4.2A should not yet change:
- damage,
- hit chance,
- action timing,
- Protect behavior,
- command obedience,
- impulse overrides,
- combo success.

If relationship reads change combat behavior before M4.2B, report it as a regression.

## Persistence
Reload after at least one relationship-changing mission and verify:
- edges persist,
- directionality persists,
- recent memories persist,
- no duplicate copies of the same memory appear,
- squad/member names remain correct.

## Pass criteria
M4.2A passes when:
1. directional relationships are understandable,
2. memories explain changes clearly,
3. trust / respect / rivalry / friction / familiarity can diverge,
4. M4.1B seeds feed the graph exactly once,
5. Jonin/student relationships are represented without forcing player roleplay,
6. hidden values remain hidden,
7. no relationship combat effects activate prematurely.
