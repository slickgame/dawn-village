# Field breakthrough continuation

Draft PR #38, branch `feature/mission-routes-v33`. Nothing merged.

Source: [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), sections 8, 9 and 36. The approved direction is a provisional 5% opportunity per participating learner to begin eligible D-rank learning, on top of the normal practice reward. The complete curriculum and final balance are still deferred.

## Initial playable pool

This small Taijutsu pool uses existing combat definitions and the existing `RELATED_DISCOVERY_RULES` prerequisites/progress amounts. It introduces no new move names or combat effects.

| Target | Existing foundation | Recorded uses | Existing aptitude minimum | Learning started |
| --- | --- | --- | --- | --- |
| Driving Strike (D) | Straight Punch | 20 | Taijutsu 52 | 0 → 28 |
| Guard Break (D) | Known Sweeping Kick | 14 | Taijutsu 55 | 0 → 30 |

Both targets are already implemented combat techniques. Targets must be unknown in the persistent roster and deployed actor, with no learning progress already started. The student must be an available participant. Baseline Straight Punch is recognized through the real combat profile. The hidden aptitude value is not exposed in the UI; an eligible participant sees the actual available discovery names and the chance.

Technical/harder bouts check both participating students; coaching checks only the learner. No reward goes to the coach or an uninvolved member. The same learner receives one deterministic 5% roll per mission/node regardless of exercise or slot order, and at most one eligible discovery. Changing the exercise cannot reroll it. Empty pools receive no roll or empty outcome banner. Skipping receives no discovery.

This is experimentation during practice, not direct instruction in the discovered move. The coach need not know that exact target; ordinary technique instruction still requires teacher knowledge. Ninjutsu/Genjutsu event pools remain deferred rather than attached to unrelated activities.

## Persistence and presentation

Normal practice progress and costs remain unchanged. A genuine discovery adds a separate navy/gold outcome section naming the learner, foundation and technique, with green before/after learning progress and clear text that the technique is not yet usable in combat. It writes a Self Discovery source and history once. It does not add the technique to known moves or live combat actions. Existing route resolution guards prevent repeated rewards; learning survives normal reload and withdrawal.

The same participant picker, approved courtyard and outcome layout remain in use. References: [picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view), [outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view). No new art was generated.

## Checks

41 focused gameplay checks pass locally. New checks cover real prerequisites, known/ongoing exclusions, injured/undeployed actors, no coach/uninvolved rewards, unchanged normal gains, exercise/slot invariance, no replay, no instant unlock and persistence after withdrawal.

The browser review uses a generated save with prerequisites satisfied and a seed whose normal production roll succeeds. There is no forced-success production switch. Full-game review and original-portrait captures are pending inspection.

## Next

Review this initial two-technique pool and provisional balance through play. Expand breakthrough pools only alongside the corresponding Ninjutsu/Genjutsu events and their combat prerequisites. Next feature design: loot/chests/keys, with explicit matching, consumption, missing-key, carrying and tier-content rules before implementation. Continue concept comparisons for each new screen.
