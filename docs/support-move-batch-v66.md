# Support and disruption batch v66

Soot Wisp, Spark Flinch and Firm Grip are implemented together. Keep PR #38 draft and unmerged. Continue with batches of 3–5 compatible moves and a combined gameplay/browser review.

## Rules and acquisition

| Move | Base chakra / cooldown | Role | Learning |
| --- | --- | --- | --- |
| Soot Wisp | 4 / 2 | Zero damage, no Burn; 40% base resisted chance of next-attack Accuracy Down (−15 percentage points), expiring within two target turns. Wet blocks the penalty and is consumed. | Ember Shot study, after the existing Cinder Flick lesson; Fire affinity. |
| Spark Flinch | 5 / 2 | Lightning setup hit at 25% of its stat-scaled attack value; 35% base resisted next-attack Accuracy Down. Wet raises damage by 20% and is consumed; it does not change status chance. No Paralysis. | Static Pulse study; Lightning affinity. |
| Firm Grip | 5 / 2 | Conscious ally gains 10% direct physical damage for two recipient turns. No healing, chakra restoration or ninjutsu boost. | Muscle Support study in the existing medical curriculum; existing medical qualification applies. |

Every fourth recorded source use grants 25 learning to the first eligible unlearned lesson. Four milestones unlock a move. From a fresh counter and after any earlier lesson, this is sixteen source uses. Existing counter cadence and previously earned progress are preserved. No hydration unlock or retroactive milestone award. Genin need 45 Control and 50 Medical Arts aptitude for Firm Grip; Jōnin need Medical/Medical Arts specialty. Muscle Support remains reachable through the existing Healing Palm curriculum. No new training menu.

Base costs remain subject to ordinary proficiency rules. Existing hand-sign, interruption, reservation, cooldown and save behavior apply.

## Shared interactions

The new accuracy penalties use the existing non-illusion Accuracy Down family. Clear Sight cures them; Genjutsu Release does not. An attempted offensive command consumes the one-attack penalty before hit/miss/clone resolution while retaining it in that committed attack's accuracy calculation. Guard, healing and support do not consume it as an attack; normal own-turn expiry still applies. An existing broader Accuracy Down is preserved without narrowing it or changing its source.

Firm Grip uses Damage Up with explicit 0.10 power. Existing legacy Damage Up and Chakra Reinforcement retain 0.15 power. The stronger buff is neither replaced nor extended by Firm Grip, and benefits do not add together. Existing all-action buffs cannot be narrowed by a physical-only application. The recipient's original stats, HP and supplies are untouched. Feedback shows chakra support and Physical Damage Up, without a healing cross, HP number or Guard claim.

Cinder Veil keeps its existing defensive self-obscuring role; Soot Wisp instead targets one enemy and has resisted delivery. Static Pulse keeps its higher direct damage and shorter cooldown. Chakra Reinforcement keeps its stronger self damage bonus.

Both offensive moves respect misses and clone diversion. Spark's damaging hit follows existing Substitution cancellation; zero-damage Soot does not trigger the damage-based Substitution threshold. Fire's existing Wet/chill/freeze clearing and Lightning's Wet consumption are reused, not given new stacking rules. No poison, guaranteed stun, area damage, new ammunition or free inventory.

## Validation

Source: `f898b61b25e853eb6944831d332bd7f23c9ca7ca`.
Workflow: [36064376301](https://github.com/slickgame/dawn-village/actions/runs/36064376301).

All 223 canonical tests pass locally, including eight new tests for zero-damage delivery, Wet and status odds, miss/clone consumption, support retention, medical cure, buff scope/strength/expiry, both ranks' gradual learning and eligibility. Eight paired five-mission supply comparisons pass. Only exact added study-description text is normalized; resource, mission outcome, known-technique and other snapshot comparisons stay strict.

The same 223 tests pass in CI, together with original-art integrity, production build and the pressure/mission/supply checks. All three moves pass browser previews at 1440/768/390 widths, no horizontal overflow, actual command confirmation, chakra payment, unchanged inventory and checkpoint restoration with no browser errors. Artifact `10835599452` matches the source above; all nine captures were inspected. The initial Soot Wisp label pushed its counter text below the phone view. The corrected compact label passes an explicit counter-text bounding-box check at all three widths. Original artwork and navy/gold/cream frames are retained. The broader workflow is still running; full workflow success is not yet claimed. The browser fixture seeds knowledge solely to isolate command preview, confirmation and persistence; it does not establish natural mission frequency or final balance.

The full previous v65 workflow [36039462852](https://github.com/slickgame/dawn-village/actions/runs/36039462852) completed successfully, including every broader regression. Approved art records and the complete restored repository tree remain preserved.


| Move | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Soot Wisp | [1440](visual-review-v66/soot-wisp-1440.webp) | [768](visual-review-v66/soot-wisp-768.webp) | [390](visual-review-v66/soot-wisp-390.webp) |
| Spark Flinch | [1440](visual-review-v66/spark-flinch-1440.webp) | [768](visual-review-v66/spark-flinch-768.webp) | [390](visual-review-v66/spark-flinch-390.webp) |
| Firm Grip | [1440](visual-review-v66/firm-grip-1440.webp) | [768](visual-review-v66/firm-grip-768.webp) | [390](visual-review-v66/firm-grip-390.webp) |

[Browser checks](visual-review-v66/checks.json). These are viewport captures scrolled toward the command area. Reduced-motion fixtures verify controls and persistence; focused tests verify support animation beat semantics, not a live animation recording.

## Next batch

Check final v66 workflow status, then implement Prepared Draw, Double Needle and Rallying Signal together using existing weapon, accuracy and physical-condition systems. Preserve real ammunition/equipment costs, distinct ally/self roles, gradual acquisition and readable phone previews. Forearm Frame remains deferred; do not block the rest of the catalogue on another isolated proposal audit.
