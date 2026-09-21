# Field practice browser fixture

This development-only entry renders the real MissionRoute component with generated fixture saves. It is not a production game entry and is not linked from the app. `?event=hands` and `?event=element` select the first event; `?element=Fire` (or another nature) changes the fixture Jōnin affinity to inspect that scene. `?roster=large` adds explicit test members to check scrolling. Fixture progress uses sessionStorage, separate from the game's saves.

Install the game's dependencies, plus optional browser tools in a temporary directory:

```sh
npm install --prefix /tmp/dawn-visual-browser playwright-core @sparticuz/chromium
NODE_PATH=/tmp/dawn-visual-browser/node_modules node scripts/visual-review/check.cjs
```

The runner starts and closes Vite on port 5194 and launches Chromium in the same process. Set `BROWSER_EXECUTABLE_PATH` to use an existing compatible browser. It captures PNG screenshots under `docs/visual-review-v34/`; the committed WebP copies are format-compressed browser captures. These scripts do not install or replace missing LFS assets. Hydrate those for portrait/full-app checks.

For manual inspection, run the development server and visit `/scripts/visual-review/index.html?event=hands` or `?event=element`. Do not confuse illustrative fixture members with a user's actual save. The test checks honest previews and persisted reducer outcomes; it does not substitute for the full-app save/reload and HUD pass.

Sparring/instruction continuation: run `NODE_PATH=/tmp/dawn-visual-browser/node_modules node scripts/visual-review/check-paired.cjs`. This uses port 5195 and writes captures under `docs/visual-review-v35/`. Query `?event=spar` uses the generated squad; `?event=teach` explicitly seeds a Water Jōnin, a qualified Fire peer and eligible learners for deterministic UI review. Add `&lesson=known` or `&lesson=complete` to check improvement and learning completion. Those overrides are confined to the fixture.

## Full-game review with original artwork

The `Dawn Village visual review` Actions workflow checks out the draft branch with Git LFS image data, checks image signatures and LFS integrity, runs the focused gameplay tests, builds the entire game, and captures both the actual app and the comparison fixtures. It uses read-only repository permissions and does not deploy or merge anything.

In an authenticated local checkout with Git LFS and game/browser dependencies installed:

```sh
git lfs pull
node scripts/check-review-assets.mjs
npm run build
node scripts/visual-review/check-full-game.mjs
```

The full-game runner uses a fresh browser context and a generated mission save. It opens the actual `src/main.jsx` app, resolves practice through the normal UI, checks loaded roster portraits and live fatigue meters, reloads the normal localStorage save, and returns to the route and hub. It writes screenshots and a machine-readable result under `docs/visual-review-v36/`. It does not read or overwrite a player's browser save. The artwork report differentiates missing files, unexpanded LFS pointers and invalid image signatures. The Actions artifact contains review evidence for 14 days; reviewed captures are committed separately for durable comparison.

### Friendly Bout variants

The full-game runner also accepts `SPAR_EXERCISE=hard` and `SPAR_EXERCISE=coached`. Both run in CI and write separate evidence under `docs/visual-review-v37/`. They check real portraits, fatigue/HP costs, normal reload, route/hub return, and preview actions plus the outcome HUD at desktop/tablet/phone widths. Generated names and saves are test fixtures.

### Field breakthrough

`BREAKTHROUGH_REVIEW=1 node scripts/visual-review/check-full-game.mjs` loads a generated eligible squad with a generated seed selected for an ordinary successful production roll (recorded in the check JSON). Its production 5% roll succeeds; no success override is added to game code. Checks cover the separate learning-started panel, a single source record, no combat unlock, normal reload and responsive controls. Captures go to `docs/visual-review-v38/`. The isolated fixture accepts `?event=spar&breakthrough=1&seed=breakthrough-review30` for eligibility preview data; the chance may miss for that generated roster.

### Supply searches and chest design review

`node scripts/visual-review/check-loot.mjs` uses port 5197 and writes evidence under `docs/visual-review-v39/`. It checks real cat found/empty and herb found flows, original finder portraits, inventory snapshots, normal save/reload, route return and responsive HUD/overflow. Fixtures select deterministic production drop seeds without overriding drop behavior.

The same runner checks the isolated `/scripts/visual-review/chest-review.html` prototype. The default URL shows a matching key; `?missing` shows a missing key and `?full` shows the proposed full-pack swap. Sample capacity and inventory are explicitly labelled. Its own sessionStorage survives reload but never touches game saves. No live chest/key drops or carrying system are implied.

### Mission supply preparation

`node scripts/visual-review/check-packing.mjs` uses port 5198 and writes `docs/visual-review-v40/`. It opens the actual game with generated accepted cat/herb saves, checks empty preparation, all four original portraits, per-member limits, add/remove, normal save/reload and deployment carrying only selected stock. Fixtures seed ten existing First Aid Kits to exercise a full Genin pack without inventing a new item. Screenshots include desktop and phone; deploy must be reachable at 768/390 widths. Seven accounting regressions live in `scripts/test-mission-packing.mjs`.

### Carried items and field find decisions

`node scripts/visual-review/check-carried.mjs` uses port 5199 and writes `docs/visual-review-v41/`. Actual-app cat/herb fixtures use the production packing and loot paths, selecting a deterministic ordinary recovery-item find. Cases cover room, all packs full with an explicit smoke-bomb swap, and leaving a herb-route find. Checks include original carrier portraits, pending-offer reload, saved outcome reload, phone/tablet actions, withdrawal and filed village-reserve/remaining totals. The full-pack fixture seeds enough existing smoke bombs to fill all packs; it does not alter production drop probabilities. Eight ledger regressions are in `scripts/test-carried-supplies.mjs`.

## Live treasure encounters

Run `node scripts/visual-review/check-treasure.mjs` (Vite port 5200). It selects a genuine generated key-to-chest route with matching Bronze tiers; no event/reward overrides. Captures and checks land in `docs/visual-review-v42`. Cases cover cat collection, cat full-pack swap, herb opened-content leave and a higher-tier-only missing key. Checks include real finder/opener/carrier portraits, fixed contents through ordinary reload, one-time key use, return totals and 1440/768/390 layouts with visible actions/HUD. Eight focused cases are in `scripts/test-field-treasure.mjs`. Visual assertions cover the inset result width and heading size, actions anchored above the HUD, navy/cream picker styling and a centered primary action that remains gold with contrasting text on hover.
