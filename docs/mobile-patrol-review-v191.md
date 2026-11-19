# Lantern Road Patrol mobile review

The v190 build served by the public playtest completed the route in a fresh Chromium context at 390 × 844 CSS pixels. The browser reported one touch point and a coarse pointer. The review used the Pixel 7 device profile with a fixed viewport and seeded randomness for repeatability. All campaign choices and combat commands used the game's UI.

| Check | Observed result |
| --- | --- |
| Jōnin and squad setup | Created Mika, met all three Genin, accepted the assignment, and opened Lantern Road Patrol from the Mission Board. |
| Patrol and target selection | Cleared the optional lookout and mandatory roadblock. Tapping a fighter changed the selected target. Confirm Action resolved against the named target. |
| Guard and combat reload | Lena Mizori used Guard and took 15 HP from the Scout's Kunai Throw, going from 93 to 78 HP. Continue and Resume restored the same battle, HP, Chakra, turn order, gauge, visible log, and Vitality evidence. |
| Filing and report reload | Success, full coverage, and 350 ryō. The debrief showed Lena's Vitality rising from 50 to 50.5. Reopening after reload showed one history entry and one award. |

The tested battle, confirmation, and debrief views fit the 390px page width. The replay reported zero uncaught page exceptions. An additional live layout check at 454px verified all five creator steps using desktop browser zoom. Physical touch hardware and other mobile browser engines remain pending.

## Layout findings

| Priority | Finding | Concept to review |
| --- | --- | --- |
| 1 | In the captured roadblock turn, the selected enemy and Confirm Action were about 1,250 CSS pixels apart vertically. The confirm button and command tabs measured 34px tall. | Keep the selected enemy's name and an explicit, larger Confirm Action control visible from the battlefield while choosing a target. |
| 2 | The timeline content occupied 1,286px in a 388px inner rail. The tested view showed the current actor and about two more complete cards, with the following card clipped at the edge. An upcoming cast could occupy the second card. | Give the current event and next event stable, readable labels, with a clear way to open the full order. |
| 3 | Attribute gains appeared under Character Progress, below the outcome and reward sections in the single-column debrief. | Surface earned gains beside the outcome summary and keep the character-by-character breakdown. |

The optional lookout and roadblock used normal game rules. This release records the review and its replay tooling.

## Reproduce

Use Node 22 or later. From the repository root, run the selected game regressions with `node --test $(cat v190-test-manifest.txt)`. For the touch replay on Linux, install `playwright-core` and `@sparticuz/chromium@141.0.0`, then run:

```sh
DAWN_SPARTICUZ_CHROMIUM=1 DAWN_MOBILE_EVIDENCE=/tmp/dawn-mobile-review \
  node scripts/visual-review/mobile-patrol.mjs
```

The script defaults to the public playtest and can accept a built preview via `DAWN_PLAYTEST_URL`. For workspaces where the HTTPS client can reach the playtest through a configured proxy, `DAWN_HOSTED_BUILD_TRANSPORT=1` supplies the same hosted response bodies to the isolated browser. The audit used the public module `/assets/index-C9GI-N6y.js` from commit `711c6a1afa9705af0f373d7763c92c60f94f6f53`. Screenshots and per-turn evidence are in the v191 Game Planning package.
