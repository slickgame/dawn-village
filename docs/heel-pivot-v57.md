# Heel Pivot v57

PR #38 remains draft and unmerged. Balance is provisional.

## Accepted role

The original catalogue proposed spending an action to remove physical Off-Balance. The production resolver confirmed that Guard and Wait already expire its normal one-turn duration. In this continuation the user requested recovery plus another turn. Heel Pivot now removes physical Off-Balance and lets the same character act again immediately, retaining the current action window.

Zero chakra, no damage, self only; cannot clear illusion-sourced Off-Balance or other conditions. Only an affected, conscious, non-casting actor can use it. Control locks still apply. It neither advances the battle clock nor grants a second condition, cast, cooldown or relationship-effect tick. No enemy gets an intervening action. The subsequent ordinary action settles normally.

The cooldown blocks re-use during the retained action and two subsequent own turns. Internally it starts at three, then becomes two when that retained action completes. The command explains this distinction. Recovery and lockout survive checkpoint reload. There is no permanent speed bonus or extra turn bank.

## Learning and preservation

Shoulder Check leads to Heel Pivot through the existing four-use curriculum milestones: +25 learning every four recorded uses, learned at 100 after sixteen uses. Existing knowledge is preserved. A knowledgeable teacher can also use the existing paired physical instruction flow: four +25 lessons, existing costs and requirements, and sixteen recorded teacher uses for a discovered physical technique. No new training menu or passive loading unlock. This uses existing instruction; it does not add automatic Heel Pivot progress to ordinary sparring bouts.

No economy rates, inventory migration, raw growth ceilings, retired outcomes or original character assets change. The concurrent character-art style lock remains authoritative. Combat uses the existing guard pose and a short FOOTING RECOVERED / ACT AGAIN readout, not a regenerated sprite.

## Validation

- Local canonical suite: 189 passing tests, including six new recovery, invalid-command, timing, persistence and learning checks.
- Eight paired five-mission supply-pressure comparisons pass locally, including the v55 reference equality and the real containment aid-kit spend.
- Original-art 1440/768/390 actual-game review and complete CI: pending. Do not treat the browser script as screenshot evidence until the workflow finishes and captures are inspected.

Reproduce focused checks with `node --test scripts/test-heel-pivot.mjs`; actual-game review with `node scripts/visual-review/check-heel-pivot.mjs`. The workflow captures selection, recovery feedback, no extra ticks, retained actor, checkpoint reload and availability of the following ordinary attack.

Reference art: approved shared [picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) and [outcome](https://drive.google.com/file/d/1YnSieR4Rk28TL1VbBopEoTan-u_9Ssvk/view), plus [character rendering lock](character-art-style-lock-2026-09-23.md). The shared UI concepts are not an approved battlefield composition.

Previous evidence and provisional economy findings: [v56](supply-pressure-v56.md), [v55](phone-combat-and-five-missions-v55.md).
