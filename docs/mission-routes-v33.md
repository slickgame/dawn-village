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
