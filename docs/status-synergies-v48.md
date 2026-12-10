# Status, synergy and beginner curriculum expansion (v48)

Implements the user-approved next stage on draft PR #38. Do not merge. Numerical values remain provisional. The previous [combat foundation](combat-conditions-review.md) still governs unchanged rules.

## Effects

| Effect | Implemented rule | Counter |
| --- | --- | --- |
| Poison | Four target-turn ticks at ceil(1% max HP), minimum 1, maximum 4; incoming HP healing ×0.75. Refreshes, no intensity stacking. | Poison Purge; does not heal HP. |
| Wet | Three target turns; successful direct Water attacks apply it and extinguish Burn. | Fire/Lightning consumes it; expires naturally. |
| Sleep | Beginner illusion; at most one action denied. Application uses Genjutsu resistance. Direct damage wakes; ongoing Burn/Poison do not. | Wake Ally (ordinary free-chakra action) or Genjutsu Release. |
| Chill | Two target turns at −20% meter fill speed, or three when applied to Wet. Same penalty family as Slow; no double slowdown. | Warming Touch, suitable heat. |
| Freeze | Engine support for a one-opportunity restraint; direct damage/heat breaks it. | Heat or damage; not a generic medical cure. |
| Damage Up | +15% direct damage; Chakra Reinforcement limits this to physical attacks. | Opposed by Damage Output Decrease. |
| Speed Up | +20% meter fill speed; Muscle Support grants +10%. Preserve earned meter progress. | Strongest buff only; Slow/Chill offset it. |
| Defense Up | −15% incoming direct damage for two recipient turns. Does not protect against fixed status ticks. | Offsets Defense Down; no multiplying vulnerability bonuses. |
| Accuracy Up | +10 percentage points offensive accuracy. Steady Aim affects one next physical projectile within two turns. | Accuracy Down offsets it; execution reliability is separate. |

Chill/Freeze are defined and tested as future-source hooks, not awarded to ordinary Water users. No Ice Release, cold tool or cold encounter is fabricated in this pass. Actual cold-source content remains deferred until authored. Buffs do not change permanent attributes, raw ceilings, chakra maxima or healing amounts.

Sleep, Freeze and Paralysis share protection: a denied opportunity is followed by a protected opportunity, and expiry/cure gives a normal recovery opportunity before reapplication. Alternating different control names cannot bypass it. Counters and check tokens persist through normal checkpoints; menus and reloads do not reroll them. A shared recovery window can prevent a skip, but durations still advance on target opportunities.

## Interactions

- Lightning against Wet: +20% damage, consumes Wet; no extra Paralysis bonus.
- Fire against Wet: −20% damage, dries target, cannot apply Burn on that hit.
- Water hits extinguish Burn even when helping an enemy would be tactically undesirable.
- An explicit elemental barrier takes precedence over the Wet damage modifier; the two do not multiply. Innate affinity remains no passive elemental armor.
- Fan the Embers triggers one remaining Burn tick immediately and consumes that tick. Total remaining Burn damage does not increase.
- Fire clears Chill/Freeze; attacking an ally remains harmful, so this is not a safe treatment shortcut.

## Added playable definitions

| Move | Category | Base chakra / cooldown | Role |
| --- | --- | --- | --- |
| Poison Purge | Medical D | 5 / 1 | Specific ordinary Poison cure, no healing. |
| Warming Touch | Medical D | 5 / 1 | Specific Chill cure, no melting full ice restraints. |
| Genjutsu Release | General Ninjutsu D | 4 / 1 | Remove one beginner illusion after a 35–90% contest using releaser Control, recipient Resolve and recorded illusion strength. Can target self when able to act. |
| Chakra Reinforcement | General Ninjutsu D | 5 / 3 | Physical Damage Up for two own turns. Explicit chakra enhancement. |
| Steady Aim | Weapon training D | 0 / 2 | Next projectile accuracy boost; aiming itself spends no projectile. |
| Quick Footwork | Taijutsu D | 0 / 3 | Speed Up for two own turns. |
| Chakra Padding | General Ninjutsu D | 5 / 3 | Defense Up for two own turns. |
| Muscle Support | Medical D | 5 / 2 | One ally's meter speed +10% for two recipient turns; no HP/fatigue recovery. |
| Water Splash | Water D | 4 / 0 | Restrained direct damage, Wet setup. |
| Cinder Flick | Fire D | 5 / 2 | Restrained damage, 45% base Burn chance before resistance. |
| Static Pulse | Lightning D | 5 / 1 | Restrained ranged damage; Wet synergy, no Paralysis. |
| Fan the Embers | Wind D | 5 / 2 | Restrained damage and acceleration of one existing Burn tick. |
| Drowsy Whisper | Genjutsu D | 6 / 3 | Zero damage, 30% base Sleep chance before resistance. |
| Numbing Touch | Medical D | 5 / 2 | Very low direct damage, 40% base Slow chance. |
| Poisoned Senbon | Weapon D | 0 / 2 | One senbon + one packed Poison Dose; 45% base Poison chance. Equipment, dose and ammunition remain mandatory. |
| Wake Ally | Ordinary tactic | 0 / none | Uses one action to wake a sleeping conscious teammate. |

Costs can still reflect existing affinity/proficiency rules. The low-power setup moves use explicit restrained damage scaling, not just slightly smaller base numbers on top of full stat damage.

## Obtaining and learning

No techniques are auto-granted on load. `starterCurriculum.js` defines deterministic beginner-study sequences: every four recorded combat uses of a source grants 25 learning to the first eligible unlearned entry. Four milestones reach 100 and unlock use, not mastery. Only committed completed-encounter writeback records this progress, with the existing report-id duplicate protection. Misses still count as recorded practice under existing technique-use rules. Known practice XP in field training does not pretend to be recorded combat uses.

Sources: Straight Punch → Quick Footwork/Reinforcement; Clone Technique or Chakra Focus → Release/Padding; ordinary tool throws → Steady Aim, then Senbon → Poisoned Senbon; Water Jet/Bullet → Splash; Ember Shot → Cinder Flick; Static Touch/Spark Needle → Static Pulse; Focused Gust/Wind Cutter → Fan the Embers; False Sound → Drowsy Whisper.

Healing Palm starts the medical sequence: Burn Treatment, Poison Purge, Steadying Touch, Nerve Release, Mobility Recovery, Strength Recovery, Clear Sight, Guard Recovery, Warming Touch, Muscle Support, Numbing Touch. Genin need existing 45 Control/50 Medical Arts foundations; medical Jōnin need the Medical/Medical Arts specialty. This makes the previously registered cures obtainable in existing campaigns. Qualified village/field instruction can teach any already-known eligible entry through the existing interface. Source descriptions explain their sequence; no new training menu or giant skill tree.

Poison Dose is a real pack-slot material. The new once-only Safe weapon coatings quest awards three after a careful herb harvest. Ordinary common field/victory finds can also supply one dose, providing replenishment. Common ordinary-drop variety increases from four to five entries; this does not add poison to fixed D-rank chest tables or change matching-key rules. Never grant free doses on battle creation or reload. Dose and projectile are spent on a committed miss; cancellation/invalid resources spends neither. Material is disabled in the standalone item-use menu.

## Verification

Focused new checks: `node --test scripts/test-status-expansion.mjs`. Existing combat, route, supply, loot, mission, training and persistence tests are also run. Actual-game browser review: `scripts/visual-review/check-status-expansion.mjs` at 1440/768/390, using original art and prepared checkpoint fixtures. Build and screenshots are verified by the branch workflow with LFS assets. The source checkpoint is `f38fa3984b2ad834604615d16988ab2d445bbdec`, [workflow 35763428554](https://github.com/slickgame/dawn-village/actions/runs/35763428554). All 127 locally selected regression tests pass; all 115 tests in the canonical CI script set pass. Production build, focused gameplay and both combat browser scripts pass with original LFS art. The run passed lesson/elemental learning, live treasure, fundamental field practice, navigation/saved outcomes, shared practice and supply/chest design browser stages. It reached the existing 20-minute job deadline during Mission supply preparation; that stage was cancelled, and Carried supplies and loot decisions was skipped. This is not a complete green full-workflow result. The handoff commit increases the timeout to 35 minutes and starts a fresh full run. Final packing/carried browser completion remains pending; focused inventory/persistence tests pass, and the previous v47 full run remains historical evidence rather than a substitute for this source's unfinished stages.

The first run found a browser-fixture double click: Wake Ally correctly executed when the already-held target was clicked again. The fixed check preserves preview instead of unintentionally committing; no gameplay behavior was weakened to pass it.

### Actual-game visual review

Compared to the approved navy/gold field-practice direction and previous combat pass: status information stays inside framed cards, gold confirms remain distinct, and the medical detail panel uses the established cream/gold type on navy. Desktop Wet damage context and the buff effect label are legible. Phone condition badges are compact (first two plus a count), and the cure detail dialog wraps with its Back action visible. No new art or character regeneration. Phone command sections still require normal vertical scrolling; the browser explicitly verifies that Confirm Action can be brought into view. The screenshots are real app fixtures, not concept renders; this is not approval of every legacy battle layout.

- [Desktop specific cure](visual-review-v48/poison-purge-1440.webp)
- [Desktop Wet/Lightning preview](visual-review-v48/wet-lightning-1440.webp)
- [Desktop medical buff](visual-review-v48/buff-1440.webp)
- [Tablet medical buff](visual-review-v48/buff-768.webp)
- [Phone battlefield/status cards](visual-review-v48/poison-purge-390.webp)
- [Phone cure details](visual-review-v48/cure-details-390.webp)
- [Browser assertions](visual-review-v48/checks.json)

Planning copy: [v48 status and curriculum](https://drive.google.com/file/d/1fJs33aV6yCMaUAplu8Ce66jxw2sGSXkd/view). The [reference catalogue](rookie-technique-reference-catalogue.md) contains proposed future additions; it does not claim those are playable.
