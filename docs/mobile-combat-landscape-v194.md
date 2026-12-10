# Landscape touch combat and crowded battles

On v193, an 844 × 390 touch viewport used the desktop combat presentation. Fighter panels overlapped and a second tap on the chosen move could spend the action. The v194 phone layout also applies to short landscape viewports with a coarse pointer. The formations sit beside each other below Now and Next. The persistent confirmation control stays at least 49 CSS pixels high.

The timeline, battlefield, controls, and interruption prompt respect the browser's safe-area insets. A short scroll at 640 × 320 reveals the full height of both selected cards while keeping confirmation available. Physical devices and their browser toolbars still need a separate check.

## Multiple targets

Re-tapping a fighter in a valid Shuriken Fan or band-attack selection keeps the entire group and its order. A newly selected Fan primary retains the configured second target when the pair is valid. Targeting a new band still starts a new group. Fight, Items, and Tactics use explicit confirmation in touch landscape and narrow portrait.

## Verification

The crowded replay covers a three-enemy encounter. It checks the selected cards and confirmation together, then follows the queued Shrapnel Cyclone through priming, checkpoint reload, release, and its recorded settlement. The cast-warning check rotates a battle with a selected Water Splash target, checks Chromium's emulated safe-area insets, cancels the warning, and confirms a single Chakra payment after continuing.

The Chromium replay runs with `DAWN_SAFE_AREA=1 node scripts/visual-review/mobile-crowded.mjs` after installing `playwright-core` and `@sparticuz/chromium`. Set `DAWN_MOBILE_WIDTH` and `DAWN_MOBILE_HEIGHT` to choose the viewport.

The existing campaign tests run with `node --test $(cat v190-test-manifest.txt)`. See the release archive for viewport dimensions, screenshots, and replay evidence. Physical-phone testing remains pending.
