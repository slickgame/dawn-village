# Physical move batch v64

v64 batches three physical additions in one implementation/review: Pursuing Step is a gradually learned Driving Strike accuracy refinement; Wrist Tap weakens the next physical attack; Braced Thrust trades ordinary Guard for staff damage. User preference: continue in batches of roughly 3–5 compatible moves with shared learning, regression and visual checks, not one audit-only turn per move. Keep the training hub simple and PR #38 draft and unmerged.

## Implemented together

| Move | Behavior | Acquisition |
| --- | --- | --- |
| Pursuing Step | Refines the existing Driving Strike command. +10 accuracy points before the existing 99% cap against Slow or Off-Balance; both conditions give the bonus only once. Current damage, Off-Balance bonus and cooldown remain. | Four new four-use milestones after knowing Driving Strike. A separate capped refinement ledger reaches 25/50/75/100%; no retroactive conversion of old usage, free unlock on load, or extra command. |
| Wrist Tap | Zero chakra, two-own-turn cooldown. A genuinely half-strength physical hit, with a resisted 35% base chance of 15% reduced output on the next physical attack. That attack spends the penalty even on a miss/clone diversion. Ninjutsu bypasses it. It expires within two target turns; existing Strength Recovery cures it. | Four existing +25 curriculum milestones from Sweeping Kick; existing qualified physical instruction can also teach it. |
| Braced Thrust | Zero chakra, two-own-turn cooldown. Standard staff damage, +15% while holding ordinary Guard. Commits that Guard before resolution, even on a miss or clone diversion. No bonus or consumption for chakra barriers or allied Protect. Requires a staff. | Four existing +25 milestones from Staff Strike. Genin study requires the existing 55 Staff familiarity threshold. |

Wrist Tap does not replace an existing broader Damage Output Decrease with its narrower physical-only penalty. Its fighter badge identifies the next-physical-attack scope. Damage modifiers do not gain a second stack. Braced Thrust's Guard badge clears when the animation begins. The previews explain conditional benefits, counters and costs; Wrist Tap's summary names the physical penalty and shows its resisted application chance rather than a generic two-turn damage debuff. Driving Strike's existing preview also shows refinement study progress. The existing battle growth summary shows each refinement milestone. No new training menu or art is added.

The four-use milestone spacing follows the existing beginner curriculum and remains provisional. The refinement is a conditional upgrade, not a new base technique. It can be earned by either Jōnin or Genin through recorded uses; settlement retains existing duplicate-report protection. Current known moves, stock, save structures, growth ceilings and retired outcomes are preserved.

## Shared validation

204 gameplay tests pass locally: the previous 196 plus eight batch tests covering both ranks' acquisition, absence of retroactive credit, capped progression, completed-report duplicate protection, preview/resolver accuracy and cap behavior, status scope and expiry, equipment restrictions, Guard distinctions, hit/miss consumption, cooldowns and JSON reload. All eight paired five-mission supply comparisons pass. The old v55 history comparison ignores only the exact new curriculum-description suffix for Sweeping Kick/Staff Strike; all other fields and the final save remain strictly compared.

Source `bcd1d527d196aa1c9e7d3a88db05a56e1d262c78` passes 204 CI tests, the pressure and supply/mission comparisons, original-art integrity, production build and the combined browser stage in [workflow 36033432336](https://github.com/slickgame/dawn-village/actions/runs/36033432336). The browser checks cover all three moves at 1440/768/390 widths, readable previews, no horizontal overflow, actual command confirmation and checkpoint restoration, with no browser errors. All nine captures from artifact `10822978961` were inspected against the earlier combat review. Original portraits, battle art and navy/gold/cream frames are preserved. Wrist Tap's initial generic condition summary was corrected to identify physical attack reduction and show the resisted chance; the final captures show that correction. The existing inspector can scroll for additional details; the confirmation control stays available.

This is a controlled review fixture using production study APIs to prepare learned techniques, not a naturally earned mission-frequency or balance-calibration claim. The complete workflow subsequently passed, including all broader regressions (verified during v65).

| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Driving Strike / Pursuing Step | [1440](visual-review-v64/driving-strike-1440.webp) | [768](visual-review-v64/driving-strike-768.webp) | [390](visual-review-v64/driving-strike-390.webp) |
| Wrist Tap | [1440](visual-review-v64/wrist-tap-1440.webp) | [768](visual-review-v64/wrist-tap-768.webp) | [390](visual-review-v64/wrist-tap-390.webp) |
| Braced Thrust | [1440](visual-review-v64/braced-thrust-1440.webp) | [768](visual-review-v64/braced-thrust-768.webp) | [390](visual-review-v64/braced-thrust-390.webp) |

[Browser checks](visual-review-v64/checks.json). Captures are viewport images scrolled toward the command area, not full-page exports.

## Working method and next batch

Treat compatible moves as a batch: author their rules and acquisition together, run the shared regression suite once, review all new previews/confirmations in one browser pass, and save one combined GitHub/Drive handoff. Only isolate mechanics with substantial new dependencies such as multi-target selection, transformation or timeline changes. Do not spend separate continuation turns producing arithmetic-only audits for each routine move.

Next batch: Kindling Touch (contact Burn setup), Ankle Wash (Water/Wet with a resisted Slow chance), and Crosswind Nudge (an ally's next projectile accuracy). Implement these together using the existing affinity, condition and support rules. Keep new commands distinct; prefer an existing move refinement where it covers the same role. Forearm Frame remains deferred without blocking the rest of the catalogue. Check the final broader v64 workflow result before beginning that batch.
