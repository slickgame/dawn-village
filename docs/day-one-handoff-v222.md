# Dawn Village v222 — Day 1 handoff

The v221 review followed a fresh Jōnin from Final Review, through all three Genin introductions and the Day 1 terrace, into the Mission Board and down Lantern Road Patrol. The review tracked the selected moves in the campaign and where they appeared during play.

## Mission readiness correction

The creator stores the specialty as Medical Arts. Older campaigns can use Medical. Both names now reach the same field-utility lookup, so medical readiness appears in the Rescue briefing and medical choices can use the available Jōnin. The choice retains its existing 3 Chakra cost and requires an available caster. Other specialties continue to use their current tags and costs.

The capture fixture is a fresh Medical Arts campaign with a repeatable generated C-rank Rescue contract. The before and after captures use the same campaign and contract on the hosted playtest.

## Opening observations

- Final Review lists the purchased Jōnin techniques. The recruit introductions show each Genin's background, affinity, and Academy read. The default terrace describes the leader and their affinity, and Squad Records opens the Genin records.
- Mission Briefing summarizes useful squad capabilities. On the field, the applicable route option shows its source technique and caster. Combat exposes the active shinobi's supported moves rather than the whole purchased list.
- On a fresh mobile run, Gale Step was usable before the first battle. At Pine Marker on Lantern Road Patrol, Use movement ninjutsu revealed Gale Step, previewed 4 Chakra and +1 Readiness, and advanced to the hostile-contact node after confirmation.
- On the 390-pixel mobile viewport, the terrace directive points toward the Mission Board while the menu button sits below the fold. The board places the selected contract preview and its View Briefing action below the list of contracts.

Run `node --test scripts/test-day-one-medical.mjs` to exercise the production Rescue route. It compares current and older specialty names, verifies the existing Chakra cost, and checks the conditions that block use.

## Follow-up

Review whether the terrace directive should link directly to the Mission Board on mobile and whether a selected contract should keep its briefing action close to the tapped card. Compare three visual concepts before selecting a new layout.

References are the [Game Planning hub](https://docs.google.com/document/d/1Ae2cvxbVsSFM8xLyD_-ey00IRmZ9ZQAcBQDX01ujrJk/edit), [Visual Direction & UI Bible](https://docs.google.com/document/d/1TidsLUKg6b80qWD73ETAaK2phbFTJcsXtSiszP0lVyo/edit), [Jōnin Creation & Starting Technique Framework](https://docs.google.com/document/d/1ae__YkRl-uY_3BdOfOWYHoOuFXB1lkyfAIngN8M0rzc/edit), and [Mission planning](https://docs.google.com/spreadsheets/d/19NfC4HEZnoH9UsZm-xqDxZsytb4fGBSEGFb2lBr8XQA/edit).
