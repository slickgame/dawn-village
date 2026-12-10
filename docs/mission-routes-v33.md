# Mission routes v33

First playable integration of the approved branching-route design, based on checkpoint/integrated-v31-local at d130e4cbb70b5b6bc8cd2a005358cc20417cb76b.

## Included
- New cat deployments visit twelve stages, choosing one reachable node per stage. Stage six is mandatory investigation; stage twelve uses the existing clue-based finale and possible mutant-cat containment.
- Shared opportunities: solo hand-sign practice, elemental nature practice, known-jutsu practice, eligible technique research, recovery, and supplies with a selected finder.
- Blank participant slots open a searchable eligible squad list. Previews show actual development and costs. Depleted squads receive recovery instead of unusable practice.
- Outcomes, costs, clues, and progression persist together. Stale confirmations cannot award twice. Earned progress survives withdrawal or failure.
- Primary affinity is visible for existing and newly generated Genin without rerolling their nature or changing generator seed sequencing.
- New route UI uses stages rather than a mission timer. Existing deployed missions retain their legacy flow.

## Deliberately unfinished
- Solo practice only: paired sparring, peer/Jonin teaching, fuller relationship events, and herb routes come next.
- Nature proficiency is recorded; a new combat scaling bonus is not invented here.
- Undefined techniques, including D-rank Water Jet, remain research capped below completion until their combat definitions are approved. Existing defined techniques use current learning systems.
- Balance quantities are provisional. Existing scene artwork is reused; this is not a claim of finished concept-art fidelity.

## Validation
25 focused route, cat-search, mutant-cat, and Nao tests passed. The isolated route preview production build passed. Browser visual verification was unavailable because the Chromium download failed. The complete game build could not be validated in the source-only workspace because existing imported LFS artwork was absent; no placeholder art was substituted.

Run `npm run test:mission-routes` for the new regression suite. Begin a new cat mission to enter the twelve-stage flow.

## Paired-practice follow-up
New routes now include A Friendly Bout and Show Me How You Do That. Existing stored route graphs are retained.
- Safe technical sparring selects two deployed students, previews up to +2 Taijutsu proficiency each and +4 fatigue each, and feeds the existing combat-training bonuses. No HP injury roll.
- Teaching selects a qualified deployed peer or Jōnin and a distinct student. A conservative explicit transferable technique list excludes medical, bloodline and specialist techniques until their prerequisite model is ready. Teacher proficiency must reach 70%; shared-technique lessons require a more proficient teacher. Elemental lessons require the learner's matching nature and control 25. Both participants spend 4 chakra and gain 3 fatigue.
- Unknown techniques gain up to 10 learning progress; shared techniques gain 3 practice XP. Completed learning updates both the student and the deployed actor's techniques. Participant histories record the lesson.
- Blank slots open a searchable eligible roster. Unavailable paired nodes provide recovery instead. No automatic relationship bonus, personality override, harder sparring or 5% discovery roll is added yet; those need the agreed event rules and D-rank pool.
- 29 focused tests and the isolated route production build pass after this follow-up. Full-game and browser visual checks retain the limitations above.

## Herb route follow-up
New herb deployments now use twelve stages with the shared practice, paired lessons, recovery and supply systems. Stage six guarantees the existing three survey opportunities. Findings and investigator progression survive the remaining stages; Nao appears only at stage twelve. The finale retains chart identification, root-preserving harvest, sharing, giving, safe threat withdrawal and explicitly confirmed combat. Existing Nao retirement checks remain in force. Older deployed herb saves keep their old stages.

Herb route supplies use a gathering shelter rather than cat scenery or text. Journal entries remain strings for herb reports; the cat journal format is preserved. The shared state accessor does not copy one mission into the other's save slot. New herb UI shows stages instead of legacy minutes. Current deployment still uses the existing routine D / Nao C encounter logic; this does not add unfinished B/A/S enemies.

Validation: 40 focused route, herb, cat-search, mutant-cat and Nao tests passed, plus the isolated route production build. Browser visual and complete game build verification remain pending as described above. Next: personality-aware relationship events, then expanded loot choices and reward pools.

## Relationship-node follow-up
New routes can offer Between Squadmates: seeded banter, disagreement or practical help between two available deployed students. Existing route graphs are not regenerated. With fewer than two available students, the node offers recovery.

Players can offer guidance, let the pair respond naturally, or refocus on the mission with no relationship change. Core personality, current friction, trust and trust toward the Jōnin affect the response. Guidance is not guaranteed to work. Friendly competition can increase rivalry alongside respect. Results show actual directional changes in the existing relationship system and store a memory immediately, including after withdrawal or failed missions. Pair selection is saved on entry; response resolution is deterministic and protected by the route's one-resolution guard.

This adds three event situations, not the entire planned six-event relationship category. It does not assign permanent new personality traits or invent a universal friendship score. Dedicated event illustrations and browser visual checks remain pending. Route regression suite: 20 passing tests; isolated route production build passes.

## H visual restoration
Restored the clean overhead village plate recovered from the approved H interactive preview. The SVG scenery file contains that original WebP unchanged; it is not the flattened concept screenshot. New RouteMap component restores upward stage progression, circular pictograms with separate labels, a 12-stage scroll overview and viewport indication, illustrated details, route legend and fixed squad meters. SVG connections are measured from actual node bounds. Available paths use gold arrows; next-choice previews use blue dashed arrows. Overview controls scroll only.

Browser verification at 1672 × 941: entered a reachable node, skipped its activity, returned to the map, inspected an unreachable node and verified entry was disabled, previewed forward links, scrolled to stage twelve without advancing progress, and returned to the current decision. No horizontal document overflow or page errors observed. Isolated route build passed. This is component-level visual verification, not the full game's outer layout. Scene thumbnails retain existing assets with an overhead-scene fallback if unavailable. Pictograms are scalable interface artwork; final detailed illustrative icon polish remains reviewable. Event/practice screens have not yet received their approved-art comparison pass.
