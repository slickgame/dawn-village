# Sparring and instruction visual review

Later checkpoint: [full-game review with original portraits](full-game-visual-review.md) resolves the LFS/build limitation described in this historical pass. Original captures below are retained as the earlier comparison.

2026-09-21 · draft PR #38 · `feature/mission-routes-v33` · continuation from `4bb2ebb03a0ddb3150a13892ea5049ea8c7f8eb6`. No merge.

The current [mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), especially sections 5 and 36, and the approved shared picker/outcome references guide this pass. This is a visual restoration of existing technical sparring and instruction. Existing provisional numerical calibration is retained.

## Reference comparison

| Reference | Application | Remaining difference |
| --- | --- | --- |
| [Approved academy practice courtyard](https://drive.google.com/file/d/1ntE_S6mFlzT10D_x76irNoAzI9s2A_0O/view) | Illustrated event scene and dimmed outcome background; direct optimized copy of the approved environment. | Reused environment, not a separately approved dedicated sparring/instruction scene. |
| [Shared participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) | Gold-bordered navy dialog, blank participant circles, searchable eligible deployed roster, actual costs, pinned confirm/back controls. | Two roles are shown side by side, with each participant's preview underneath. |
| [Shared outcome card](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view) | Framed result over the scene, named participants, green progress, amber costs, one Continue mission action. | Separate participant cards accommodate teacher/learner differences. No relationship change is invented. |

Labels, values, eligibility and actions are live UI. Character images use existing actual roster and Jōnin paths. **The local checkout lacks existing LFS portraits: these captures show initials and do not validate portrait fidelity.** Artwork is tracked as a small WebP with the existing scoped normal-Git exception; new review captures have a matching `v35` exception.

## Behaviour

- Technical sparring: two distinct available students, selected in either order. Each gains up to 2 Taijutsu proficiency and pays 4 fatigue; no chakra cost or injury roll. At-cap participants show their actual zero gain.
- Instruction: choose a qualified Jōnin or peer teacher, then an eligible learner and transferable lesson. The existing teacher knowledge/proficiency, learner affinity/control, resources and deployment checks still govern availability.
- Changing teacher preserves only compatible dependent selections. Incompatible learner and lesson selections clear; confirmation stays unavailable until the choice is valid.
- Known-technique practice shows proficiency gain from the existing +3 practice XP. Unknown-technique instruction shows up to +10 learning progress. Reaching 100 shows “Technique learned” only alongside the actual known-move and deployed combat-move update. Learning completion does not claim mastery.
- Teacher and learner each pay 4 chakra and 3 fatigue. Both before/after costs are shown even though only the learner develops from the lesson.
- Confirmation rechecks eligibility and persists the outcome with its costs and visited node. Cancel is free; Continue onward consumes the opportunity without development. Existing old-save generic outcomes still render.

## Validation

- 35 focused route, cat-search, mutant-cat and Nao checks pass.
- Isolated route production build passes.
- Browser checks pass for distinct paired selection, search, Escape, teacher-dependent invalidation, peer and Jōnin lessons, known-technique practice, completed learning, persisted outcomes after reload, skip and return to route.
- At widths 1366, 768 and 390: no document horizontal overflow, no dialog horizontal overflow, and confirmation stays inside the viewport while content scrolls.
- Fourteen browser captures are included below.

Logic assertions cover saved result rows matching actual development and resource state, early learning versus completed combat moves, immutable input, duplicate resolution rejection, hydration and withdrawal. The isolated route production build is used because the full game still lacks pre-existing imported LFS art.

Browser fixture: `scripts/visual-review/check-paired.cjs`; fixture data and sessionStorage are distinct from the normal game save. Full-game save/HUD and real-portrait validation remain outstanding.

## Next

1. Restore existing LFS art and inspect the full app: real portraits, HUD, navigation and normal save/reload.
2. Resolve the remaining Friendly Bout gameplay: demanding and qualified coached practice, justified rivalry/rapport and eligible breakthrough rules. Exact technique pool and thresholds remain deferred in planning.
3. Resume loot, chests and keys after the visual/full-game checks. Keep PR #38 in draft and unmerged.

## Captures

![Sparring event](visual-review-v35/sparring-scene.webp)
![Blank paired preview](visual-review-v35/sparring-blank-preview.webp)
![Sparring preview](visual-review-v35/sparring-preview.webp)
![Sparring result](visual-review-v35/sparring-outcome.webp)
![Instruction event](visual-review-v35/instruction-scene.webp)
![Jōnin instruction preview](visual-review-v35/instruction-preview.webp)
![Peer instruction preview](visual-review-v35/peer-instruction-preview.webp)
![Learning result](visual-review-v35/instruction-outcome.webp)
![Known technique improvement](visual-review-v35/instruction-known-outcome.webp)
![Completed learning](visual-review-v35/instruction-complete-outcome.webp)
![Sparring mobile preview](visual-review-v35/spar-mobile-preview.webp)
![Sparring mobile result](visual-review-v35/spar-mobile-outcome.webp)
![Instruction mobile preview](visual-review-v35/teach-mobile-preview.webp)
![Instruction mobile result](visual-review-v35/teach-mobile-outcome.webp)
