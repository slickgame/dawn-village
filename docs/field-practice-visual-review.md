# Field practice implementation and visual review

Later checkpoint: [full-game review with original portraits](full-game-visual-review.md) resolves the LFS/build limitation described in this historical pass. Original captures below are retained as the earlier comparison.

Review date: 2026-09-21. Draft PR #38, `feature/mission-routes-v33`. Based on head `9dc710b98968e43fcfd339c1f7354ab36510f8df`; no merge.

The latest [mission-node planning checkpoint](https://drive.google.com/file/d/1lHsQ8Td8vk3H_e7hSN8sxMMtHEFkn-bz/view), especially sections 24–36, governs this pass. Numerical calibration below is provisional, not a claim of approved balance.

## Hand-sign exercises

All three choices are implemented. Previewing or cancelling does not resolve the node. Confirmation rechecks deployed status, HP, injury, room for development and maximum fatigue cost. Paired practice requires two different eligible participants, including a qualified available player Jōnin without an elemental requirement.

| Exercise | Hand-sign speed | Fatigue | Notes |
| --- | --- | --- | --- |
| Keep the rhythm | +1 | +3 | Existing reliable calibration retained. |
| Push the sequence | +0.5 to +3 | +4 to +6 | Rushed: +0.5/+6 (30%); ordinary: +1/+5 (35%); clean: +3/+4 (35%). |
| Practice together | +0.5 each | +2 each | Smaller individual gains; possible rapport, never guaranteed. |

No chakra expenditure, injury roll or jutsu discovery. Gains cap at 100 and feed the same `handSignSpeed` / `handSignTrainingXp` fields used by training and combat; Genin Hand Signs proficiency also advances. Fractions survive hydration. Per-participant before/after values and deltas are shown.

The demanding outcome uses a deterministic seed derived from mission ID, route node and exercise. Route resolution persists outcome, progress, costs and visited stage together. Reloading the same unresolved state produces the same result; resolved nodes reject replay, duplicate confirmation and re-entry. Withdrawal retains development.

Paired rapport uses the existing relationship engine and recorded directed edges, including trait adjustment and memory deduplication. High friction (45+) or low trust (below 20) blocks positive rapport; baseline trust is 28, so a new squad is not treated as having an invented conflict. Provisional receptivity is 45%, 20% for Reserved/Independent participants, or 65% for Patient participants, adjusted by average existing trust and capped at 10–85%. The relationship row is emitted only for actual changed values and names the pair and cause. The event does not force friendship or erase tension.

## Concept-art comparison

Screenshots below are actual browser renders using generated game data, not generated concept images. Squad values vary from the reference examples. **This checkout lacks existing LFS portrait binaries, so screenshot portrait circles show initials. The code uses the real roster portrait paths and the existing Jōnin portrait; portrait fidelity remains unverified.**

| Screen | Approved reference | Changes / result |
| --- | --- | --- |
| Hand-sign event | [Between the Drops](https://drive.google.com/file/d/1vLmtm2JbWf4bxDT317Ntj_wEO46rGhWH/view) | Retained awning/rain illustration and three illustrated choices; enabled demanding and paired practice. |
| Participant picker | [Blank-slot picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) | One or two blank slots, full eligible deployed roster, search, scrolling, change either participant, duplicate exclusion and pinned actions. |
| Hand-sign outcome | [Outcome card](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view) | One or two actual result rows, exact deltas, conditional relationship feedback, single Continue mission action. |
| Element selection | [Five-element selection](https://drive.google.com/file/d/1BnA1jsxR3il8dNZ0zT_HUnHXav8eLEsG/view) | Approved village scene and icon cards, real eligible counts and muted unavailable choices. |
| Water exercises | [Millrace](https://drive.google.com/file/d/105DmvjX1CHt_Pk-uCFEUTWAyrpY-UPAp/view) | Restored millrace and choice illustrations, nature/known-jutsu/learning choices; unavailable options disabled. |
| Water learning preview | [Water Jet preview](https://drive.google.com/file/d/1_h5zt4r1ciwefl3v3wf743ew31AMbKUZ/view) | Blank participant, D-rank Water Ninjutsu, neutral unchecked requirements, actual eligibility and costs after selection. |
| Water learning outcome | [Water Jet outcome](https://drive.google.com/file/d/1Zi6YJlgvyVHBQUoir0kVVfzU2fj5FdMX/view) | Learning started/continued, progress bar, amber chakra expenditure, fatigue change and named participant. Research is explicitly unavailable in combat. |
| Fire | [Smithy courtyard](https://drive.google.com/file/d/1wI1I6OBXMnkqc2UZd3R8H_5d1xxjJd26/view) | Restored element-specific scene and choice illustrations. |
| Wind | [Carpentry courtyard](https://drive.google.com/file/d/1dJZaMQCtk0fvZx5mPC__s7U2gBZ8fVO8/view) | Restored element-specific scene and choice illustrations. |
| Lightning | [Workshop](https://drive.google.com/file/d/1SDifj13sKkKEVdp-xnnuYoTtLiS0aeOH/view) | Restored element-specific scene and choice illustrations. |
| Earth | [Mason’s yard](https://drive.google.com/file/d/1iGoPOL7etVXpMAn10L4bdylC8HDo2DJu/view) | Restored element-specific scene and choice illustrations. |
| Route map | [Approved H](https://drive.google.com/file/d/1sb5dncudVIOPTyZpgI1X4vX4mLySfXFC/view) | Checked return from resolved practice; previous illustrated upward route treatment retained. |

Artwork is reused through code-defined SVG views of approved references. New references are WebP-encoded for size. Scoped `.gitattributes` exceptions track only these small UI reference WebPs and review captures in regular Git, so the new visuals remain available without LFS hydration; existing character and other asset tracking is unchanged. labels, eligibility, portraits, progress and buttons are live HTML. Existing elemental balance is unchanged: 6 chakra, 4 fatigue, +2 nature or +3 practice XP / +10 learning, control 25 for inspiration. Water Jet remains research until combat mechanics are defined; no instant unlock or scroll reward is added.

## Validation

- 35 focused route, cat-search, mutant-cat and Nao tests pass, including new demanding/paired/cap/low-fatigue/reload/withdrawal/relationship cases.
- Isolated route production build passes.
- Browser checks pass: demanding and paired selection/outcomes; no duplicates; empty search; Escape; keyboard selection; full roster scroll; confirmation gating; reload persistence; return to route; all five elemental scenes; Water learning flow.
- No document horizontal overflow at widths 1366, 768 and 390. Confirmation remains within a 768px-high viewport while preview content scrolls.
- Full-game build remains blocked by missing pre-existing imported artwork, including `Concept Art/Home_Squad_Hub_UI_Assets_AUDITED_2026-08-23/.../04_Genin/genin_character_card_shell.png`. Do not call this a full-app build or visual pass.
- Browser harness uses generated fixture saves and sessionStorage reloads. Pure game tests also cover hydration and mission filing. Full-app save wiring was not changed.

Commands: `node --test scripts/test-mission-route-v33.mjs scripts/test-cat-search.mjs scripts/test-mutant-cat.mjs scripts/test-nao*.mjs`. Browser fixture and script are in `scripts/visual-review/`; see its README for execution.

## Remaining visual work

The subsequent [sparring and instruction visual pass](paired-practice-visual-review.md) replaces flat slots and generic outcome paragraphs with the shared preview and outcome presentation. Harder/coached sparring and their full gameplay specification remain outstanding. Loot/chest/key expansion follows visual and full-game checks.

Restore existing LFS assets and validate the full app, real portraits, HUD integration and normal save/reload flow before requesting a merge. No merge or ready-for-review transition has been performed.

## Screenshots

### Hand-sign exercises

![Hand-sign choices](visual-review-v34/hand-exercises.webp)
![Demanding preview](visual-review-v34/faster-preview.webp)
![Demanding outcome](visual-review-v34/faster-outcome.webp)
![Paired preview](visual-review-v34/paired-preview.webp)
![Paired outcome](visual-review-v34/paired-outcome.webp)

### Elemental flow

![Element selection](visual-review-v34/element-selection.webp)
![Water exercises](visual-review-v34/water-exercises.webp)
![Blank Water Jet preview](visual-review-v34/water-blank-preview.webp)
![Selected Water Jet preview](visual-review-v34/water-learning-preview.webp)
![Water Jet outcome](visual-review-v34/water-learning-outcome.webp)

### Other element scenes and route return

![Fire](visual-review-v34/fire-exercises.webp)
![Wind](visual-review-v34/wind-exercises.webp)
![Lightning](visual-review-v34/lightning-exercises.webp)
![Earth](visual-review-v34/earth-exercises.webp)
![Route return](visual-review-v34/route-map.webp)
