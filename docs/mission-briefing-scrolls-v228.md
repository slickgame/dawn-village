# v228 — Mission briefing scrolls

The selected Dispatch Dossier uses the full-width mission scene, two independently expandable scrolls, the Decision Ledger’s beveled buttons, and an engraved circular rank medallion. Generated scroll and medallion artwork is in `public/images/mission-briefing`. Each contract uses its own existing route scene and rank.

The briefing shows its departure assumption, estimated duration, expected return day or range, and known deadline or exam conflicts above acceptance. The expanded schedule reuses the campaign calendar grid, event details, and overflow controls and overlays the mission’s projected days. Travel and field time determine the route estimate. Extra delays can extend the mission. A conflict within the expected return window is advisory, including a same-day overlap. Dates come from the campaign save. The review uses sample events, and no production Chūnin schedule or nomination cutoff is configured by this change.

Review Equipment opens the existing loadout manager and returns to the same contract. Both scrolls retain their state. The board, acceptance, and deployment paths continue to use the existing mission state and save behavior.

## v229 polish

The open scrolls use the illustrated brass rollers from the closed state. Both have the same viewport size and scroll independently with the wheel, keyboard, touch, or by dragging the paper with a mouse. Dragging from a calendar control scrolls the paper without opening the event. A click still opens event details. The loadout review preserves each open scroll's position.

The rank medallion uses a new navy-inlaid sunburst and oxblood enamel face. The rank letter and label are live text sized to fit the face at desktop and mobile sizes.

## v230 mission stamps and scroll motion

The hero's parchment docket carries an ink impression for each supported mission rank, D, C, B, A, and S. The letter remains legible on every stamp and is available to assistive technology. The displayed rank comes from the contract.

When a scroll opens, the lower roller travels down and reveals the parchment at its normal scale. Both scrolls retain their own reading positions and inputs. Reduced-motion settings make the disclosure immediate.

## v231 wax rank seals

The briefing uses a standalone wax seal for each rank. The seal artwork has transparent edges and appears directly over the mission scene. The shared wax impression is tinted by rank, and the live lettering and accessible name use the posted contract's rank.

Next, review the Mission Board contract list. Show three desktop concepts that help players compare duration, danger, and pay before opening a contract. Show the live before screen and the implemented screen inline.

- [Visual Direction & UI Bible](https://docs.google.com/document/d/1TidsLUKg6b80qWD73ETAaK2phbFTJcsXtSiszP0lVyo/edit)
- [Persistent Village & World Roster Simulation](https://docs.google.com/document/d/14J4gVz5dfHuXgiSnxo1TN4UO6HDu8XhBPtqdjTS9lOM/edit)
