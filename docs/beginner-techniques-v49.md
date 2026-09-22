# Beginner techniques: first catalogue batch

Four catalogue candidates are now playable. Costs and probabilities remain provisional.

| Technique | Chakra / cooldown | Behavior | Recorded-use learning source |
| --- | --- | --- | --- |
| Shoulder Check | 0 / 2 own turns | Light physical hit; 35% base Off-Balance chance, adjusted by combatants' stats. Less damage than Straight Punch. | Quick Footwork |
| Hilt Check | 0 / 2 | Sword-required light hit; 35% base Off-Balance. Less damage than Basic Slash; spends no ammunition. | Basic Slash |
| Rinsing Stream | 4 / 1 | Remove physical Burn from one conscious ally, apply three-target-turn Wet. No healing or Poison removal. Wet exposes the next Lightning hit to +20% damage and is consumed. | Water Splash |
| Gravel Rise | 5 / 2 | Low-damage Earth attack against the grounded combat roster; 40% base Off-Balance, adjusted by stats. No aerial positioning system is implied. | Earthen Brace or Stone Spear |

Off-Balance uses the existing next-physical-hit opening and casting-interruption contest. Guard reduces damage. Setup attacks can miss; their cooldown is still spent. Ninjutsu retains proficiency-adjusted cost/failure and hand-sign timing. Rinsing Stream requires an actual physical Burn at selection and execution. If Burn disappears while casting, the cast ends without applying Wet; committed chakra is not refunded by this branch. The preview and details show the Wet/Lightning tradeoff.

Every four recorded uses of the source grants 25 learning, reaching availability at 100. These branches do not replace existing studies or grant moves during save hydration. Water/Earth affinity and student weapon familiarity remain required. Existing mission settlement owns once-only recording. No inventory, loot, raw-stat ceilings or promotion rules change.

Field instruction now correctly distinguishes physical experience from jutsu proficiency. An initial Jōnin technique can be taught; a physical technique acquired during play needs 16 recorded uses before teaching. Student physical teachers also need 16 uses. Learners gain the existing 25 D-rank learning per lesson. Already-known physical moves remain use/sparring development rather than displaying a nonexistent jutsu-proficiency gain. Weapon lessons require compatible equipment on both participants and 55 learner familiarity. Projectile lessons additionally require actual ammunition; sword/staff lessons do not invent ammunition.

## Validation

The prior v48 full workflow is green, including supply preparation and carried loot: [run 35765746192](https://github.com/slickgame/dawn-village/actions/runs/35765746192), head `efa49519b712e96208babd4f20f6f111ce36c5d6`.

New focused checks cover damage tradeoffs, equipment rejection, zero-chakra attacks, cooldowns, real Rinsing Stream execution, invalid and disappearing Burn targets, JSON persistence, gradual acquisition and physical teaching gates. The canonical suite passes 121 tests locally. New browser review checks the actual combat UI at 1440/768/390, including invalid targets, support details, confirmation reachability and unchanged saves after browsing/reload. At source `e16a09415a45b06ac557059079fc92ac98376a54`, [run 35769498710](https://github.com/slickgame/dawn-village/actions/runs/35769498710) passes all 121 CI tests, original-art integrity, loot calibration and the production build. The three combat browser scripts also pass, including new 1440/768/390 checks. All remaining mission browser stages also passed, including packing and carried loot. The entire workflow is green at that source.

## Next

1. Finish actual Clone 50/50 diversion and configurable Substitution triggers, with explicit AoE behavior and no repeated free escape.
2. Refine existing False Sound/Distracting Image into clearer non-damaging illusions with resistance and Release counterplay. Their current implemented effects remain unchanged in this batch.
3. Then real two-target Shuriken Fan and Nao's learnable Bitterleaf Flick, including authored material handling and actual carried supplies.
4. Continue hands-on mission economy and desktop/mobile visual checks. Keep PR #38 draft and unmerged.

Source plan: [Drive reference catalogue](https://drive.google.com/file/d/1TfzcW6Lf1zIHJp1-JcwE8aNqW1AETSu9/view). This is the first implemented four-move batch from the 48-entry survey, not the entire proposed catalogue.

## Quick playtest

- Use an equipped sword user's Basic Slash across completed battles, or arrange instruction from an experienced Hilt Check teacher. Confirm the move remains unavailable until learning reaches 100 and is disabled without the sword.
- On a Water user who has learned Rinsing Stream, select a burning ally. Read the Wet warning, cast it, then inspect Burn removal and Wet. Healthy allies and enemies must not be valid targets.
- Compare Shoulder Check with Straight Punch and Hilt Check with Basic Slash. The checks should offer lower damage and an opening chance, with two own turns of cooldown. Reopen the save and confirm resources and timers persist.

Planning copy: [Drive beginner batch](https://drive.google.com/file/d/1cZsgWxIwAgq90I1O71ztQkoiZX4nFJcR/view).

## Actual-game visual review

Compared the approved [participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view) visual language with actual game captures: navy panels, gold borders, readable cream text, original character art and explicit target/cost facts. That field-practice reference is not an approved replacement combat-layout concept.

- [Desktop Rinsing Stream](visual-review-v49/rinse-1440.webp): readable Burn/Wet/Lightning preview beside the cost and valid target.
- [Tablet](visual-review-v49/rinse-768.webp), [phone battlefield](visual-review-v49/rinse-390.webp), [phone details](visual-review-v49/rinse-details-390.webp): details wrap the warning clearly and retain a visible Back action. The phone battlefield remains crowded and its command area requires vertical scrolling. Browser assertions verify reachable confirmation and no document-level horizontal overflow; no claim of a full mobile layout redesign.
- [Shoulder Check](visual-review-v49/shoulder-1440.webp): low damage, cooldown and Off-Balance preview.
- [Browser assertions](visual-review-v49/checks.json): no browser errors, invalid support targets rejected, browsing/reload preserve conditions, cooldowns and turn gauge.

Evidence is from source `e16a09415a45b06ac557059079fc92ac98376a54`. The following evidence commit changes documentation/captures only.
