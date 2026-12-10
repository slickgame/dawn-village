# Full-game visual review with original artwork

2026-09-21 · draft PR #38 · `feature/mission-routes-v33`. Nothing merged.

This continues the [paired practice pass](paired-practice-visual-review.md) against the current [Drive mission-node plan](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view). The existing LFS images were successfully downloaded in an authenticated GitHub Actions checkout. No character art was replaced or regenerated.

## What the full-game comparison found

The isolated fixtures did not include the older Mission Board styles. In the real game those styles reduced the result heading, replaced green gains with gold, and added another header above the route. The route also sized itself against the entire viewport inside an already constrained mission frame, leaving the squad HUD below the visible area.

The fix scopes field-practice typography and gain/cost colours, lets the route fit the actual mission content area, and keeps the squad footer outside the scrolling event content. The redundant outer mission header is hidden only while a route screen is active. The route's existing Pause button returns to the hub; other mission screens retain their own header. Gameplay rewards and costs are unchanged.

| Approved reference | Full-game result |
| --- | --- |
| [Participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) | Actual assigned portraits load in blank-slot selection; selected participants remain distinct. Navy/gold framing and visible confirmation are retained. |
| [Outcome card](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view) | Large result heading, green development, amber fatigue/chakra cost, named portraits and one Continue mission action survive the surrounding app styles. |
| [Route H](https://drive.google.com/file/d/1sb5dncudVIOPTyZpgI1X4vX4mLySfXFC/view) | Upward illustrated path, completed stage and next choices remain intact after practice; squad meters stay visible. |
| [Courtyard](https://drive.google.com/file/d/1ntE_S6mFlzT10D_x76irNoAzI9s2A_0O/view) | Existing approved environment reused behind sparring/instruction; it is not a newly approved dedicated event concept. |

## Reproducible verification

Verified code commit: `dec1d7a4875c60d46ecc520c89c6ae0609d7eaaa`.
[GitHub Actions review run](https://github.com/slickgame/dawn-village/actions/runs/35560363703).

- Original Git LFS objects pass integrity checking. All 51 statically referenced review images, including the nine roster neutral portraits and Jōnin portrait, contain image data.
- The full game production build passes. This supersedes the earlier isolated-build-only limitation.
- All 35 focused route, cat-search, mutant-cat and Nao checks pass.
- The actual app entry loads a generated test save in a fresh browser context. It resolves sparring through the normal UI, checks decoded selected portraits and live fatigue meters, reloads normal localStorage state, and returns through the route to the hub. No player save is accessed.
- Full-game outcome HUD visibility is checked at widths 1440, 768 and 390. Desktop heading size and green progress colour are asserted to prevent the observed style regressions.
- The separate comparison runners exercise hand signs, Water learning, all elemental scenes, sparring, peer/Jōnin instruction, known practice and completed learning. They retain their 1366/768/390 responsive checks.
- Successful checks and captures do not constitute an audit of every game screen or every combat scenario. The original portrait files are checked; not every expression/pose has been visually reviewed here.

The workflow uses read-only repository permissions and does not deploy, merge or update game saves. The approved hand-sign PNG already stored in regular Git now has the matching scoped tracking rule, fixing the initial LFS integrity failure. See `scripts/visual-review/README.md` for execution details.

## Next

Finish the remaining Friendly Bout choices: harder sparring, qualified coaching and justified rivalry/rapport. Define the eligible breakthrough pool and prerequisites before adding those rewards. Then continue with loot/chest/key design and implementation; tier contents and key-opening rules remain deferred in planning. Keep the PR in draft and unmerged.

## Captures

These are real browser captures from the hydrated repository. Participant names and values are generated test data.

![Full-game preview](visual-review-v36/full-game-sparring-preview.webp)
![Full-game outcome](visual-review-v36/full-game-sparring-outcome.webp)
![Visible route HUD](visual-review-v36/full-game-route-return.webp)
![Full-game mobile outcome](visual-review-v36/full-game-mobile-outcome.webp)
![Return to the existing hub](visual-review-v36/full-game-hub-return.webp)
![Hand-sign pair with portraits](visual-review-v36/hand-sign-paired-outcome.webp)
![Water learning with portrait](visual-review-v36/water-learning-outcome.webp)
![Instruction completion with portraits](visual-review-v36/instruction-complete-outcome.webp)
