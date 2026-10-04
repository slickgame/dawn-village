# Dawn Village — creator-first, after v91 specialty menu content

Repository `slickgame/dawn-village`; branch `feature/mission-routes-v33`; PR #38 stays draft and unmerged. Read the latest remote head and preserve concurrent work and the entire tree. No merge is authorized.

## Current user direction

The user asked to stop getting bogged down in testing and return to finishing Jōnin creation, specialties and selectable jutsu. The latest “ready” advanced the concrete specialty-to-starting-technique content menu. Do not detour into summon tactical AI expansion, old Actions startup debugging, repeated balance simulations or universal screenshot suites.

## Completed v91 content — use it, do not redo it

Read `docs/jonin-creator-menu-v91.md`, committed in `10de4d2c498688cdcd77d5046f5720d6b23af0ef`.

A full menu and structured source-ID index are saved in Dawn Village - Game Planning:
- Menu: https://drive.google.com/file/d/1EQ0f6NyTeyUsFBWPiXC_-XHIIkGDql6p/view
- JSON index: https://drive.google.com/file/d/1POh5oknrb-qSODw7-QC_0PplL_5kQUgf/view

The 166 indexed rows comprise 141 paid creator candidates (Medical 19, Sensory 19, Sealing 23, Ninja Tools 60, named summons 20), four explicit Medical/Sensory foundations and 21 later/restricted entries. These are content counts, not implemented moves or tests. Source IDs, names, branches, ranks and source creation flags are retained. The index does not invent runtime IDs or claim behavior is installed.

Medical free foundations in the current Simple Pool are Healing Palm and Emergency Stabilization. Sensory foundations are Basic Chakra Sense and Analyze. Named summon purchases replace the intended old generic Scout/Guardian/Striker menu; progression-only elders and Daigoro remain excluded. The entire real pool is listed by rank with prerequisites and later unlocks separated. Medical/Sensory example repertoires show seven purchases at 14/13 TP respectively; they were not applied to a character.

No `src/` file, gameplay value, source workbook rule, art asset or save was changed in this content batch. The existing workbook was read, not rewritten. Menu and repository content were read back. There is no new runtime, build, visual or balance validation claim.

## Immediate implementation work

Proceed to actual creator connections, not another catalogue/audit-only continuation. Start from current `src/joninCreation.js`, `src/gameData.js`, the real creator component and runtime technique data.

First connect the already implemented named D/C summon calls to selection and finalization, with correct contract-family filtering, TP and `knownSummonIds` data. Do not expose a B/A creature as working merely because creator eligibility exists; distinguish readiness from planned availability. Then connect Medical's real free foundations and useful paid starting options using the source pool, preserving actual known-technique IDs and explicitly resolving old-package differences.

Sensory and Sealing have substantial defined starting pools: connect them in coherent content/behavior batches, using the v91 lists rather than inventing replacements. Preserve exact conditional requirements; specialist A-rank access must not be rejected solely because accessChannel is not literally Primary. Complete the Primary/Secondary/elemental pool and alias mapping against the live Starting Eligibility Matrix rather than blindly exposing every legacy row.

Keep the approved five-step layout and art, numerical attributes, working 14 TP/seven-purchase rule and free fundamentals. Browsing branches are not new permanent subclasses. Do not add Leadership, Combat Doctrine or Mentor Style. Generalist remains limited to genuinely eligible D/C Flex, two slots and four TP inside the normal budget, with no prerequisite/contract/clan bypass.

Explicit remaining content gaps: Puppetry has no finalized starter puppet/control/paid repertoire package in the sources reviewed; the Medical Toxins branch lacks a complete D/C offensive starter line; other planned weapon families beyond the eight current Priority Weapon lines need content. Do not claim these are finished, silently omit the planned paths, or fabricate approved mechanics. Replacement-technique purchase accounting must follow the established policy without invented refunds or stacking bonuses.

Use proportionate eligibility, TP, finalization and save sanity checks. They support implementation; do not rerun every historical battle or block useful creator work on unrelated summon validation.

## Live sources

Workbook: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit
Current specialty tabs: Medical Simple Pool, Sensory Simple Pool, Fuinjutsu Simple Pool, Ninja Tools Simple Pool, Summoning Rebuild. The full menu records exact read ranges. Preserve branch-specific prerequisites and source Creation=No entries.
Creator framework: https://docs.google.com/document/d/1ae__YkRl-uY_3BdOfOWYHoOuFXB1lkyfAIngN8M0rzc/edit
Medical framework: https://docs.google.com/document/d/1bVlWiNKJgqkbOI9tZD3CDCqFbGKn2IVyPoC0VLfQFfI/edit

## Preserved history and deferred limits

The full previous creator-priority handoff, including the v90 checkpoint, is preserved byte-for-byte in `docs/START_NEXT_CHAT-through-creator-priority.md`, blob `e201adbafd9b5c1f27506b7525baa433002e5ec2`. Read it for earlier approvals and unresolved validation details; its creator-first priority remains in force.

Preserve v90 player-confirmed Gamae/Seki tactics and v89 support-summon policies, all prior archives, paid supplies, known techniques, growth and campaign rules. v90 production/browser startup was unvalidated; do not infer a reason or claim it is fixed. SUM-SIM-001 remains BLOCKED by the existing canonical/reference-versus-production mismatch. Neither deferred task is a prerequisite to this creator milestone.
