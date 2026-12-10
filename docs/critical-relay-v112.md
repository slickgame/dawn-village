# Analyze, Opening Call and Route Callout — v112

Three source rows implemented: PLN-SEN-002/015/020. Sensory coverage is10/21 creator rows:two foundations and eight paid choices. Core expansion stays30/30; full creator content remains incomplete. Analyze is free for new Primary Sensory creators; Route Callout D1 and Opening Call C2 cost3TP/two purchases. Existing characters receive no new techniques automatically.14TP/seven paid choices and no starting S rank remain enforced.

## Source moves

| Move | Chakra / signs / CD | Behavior |
|---|---|---|
| Analyze |0 /0 /2|Existing Tactics command and Bingo Book recording retained. Trained Analyze reveals exact current HP%, chakra band, visible conditions and available damaging-action hit chances. Squad next damaging attack gains10 percentage points Critical Chance; no accuracy bonus; two target turns. |
| Opening Call |0 /0 /2|Visible/Detected enemy. Squad next damaging attack gains15% damage and15 percentage points Critical Chance. No accuracy bonus. Consumed on attempt, including misses; two target turns. Requires Analyze. |
| Route Callout |0 /0 /1|One conscious ally. Next voluntary Formation Shift discounts first ordinary band recovery by10:one band0, two bands10. No auto-movement or Bind bypass. Expires after next completed recipient main turn. Requires Analyze OR Basic Chakra Sense. |

Analyze stays under Tactics; it is not duplicated in Fight. Passive foundations also no longer leak into the Jōnin attack list. Existing non-trained Analyze retains its legacy Bingo Book behavior without a new source bonus or cooldown. Sensory-noise remains inconclusive and does not reveal a profile or grant weakness; a trained attempt still spends its cooldown. Reports are snapshots, not persistent omniscient updates; the combat log and saved tacticalReport expose the authored read. Working chakra bands:Empty0%, Low>0–25%, Moderate>25–75%, High>75%. These thresholds are implementation values, not locked source values.

Saved openings are squad-relative and expire on the affected target's conditionTurn. Analyze/Opening critical bonuses use the strongest applicable value, not25pp combined. Both qualifying marks consume on the same attempted damaging action. Multi-hit sequences retain that action's bonus for each independently resolved strike. Redirects use the actual recipient's mark; unattempted later chain recipients retain theirs. Support, healing and ongoing damage do not consume marks. Existing v111 resolution-time attempt policy remains:merely beginning hand signs does not consume a mark; expiration can occur before the attack resolves.

Route consumes only on a legal nonzero voluntary shift; blocked/no-op shifts retain it. Automatic contact approaches, free authored repositioning and forced movement do not use the discount. Distance-distortion recovery is not waived. Self-cast Route survives the granting turn and expires after the subsequent completed own turn; other recipients expire after their next completed main turn. This self-cast timing is an explicit implementation policy.

## Critical engine and remaining formula reconciliation

Live workbook rules in critical-relay-source-v112.json specify default5% chance and1.5 multiplier. Eligible landed direct hits now resolve independently, including multi-hit, area and counter attacks. Profiles can author criticalChance/criticalMultiplier; noCritical, itemForce, fixedSecondary, environmental and damageOverTime exclude ordinary criticals. Guaranteed Critical still needs a landed eligible hit. No additional status chance, duration, magnitude or payload application is produced by a critical.

Explosive field-item damage receives Opening's damage modifier but no critical roll. Healing, Burn/Poison/Bleed ticks, secondary and environmental damage remain outside direct critical resolution. Previews remain noncritical damage ranges and show critical chance/multiplier through the existing defense explanation. No read-only RNG. Critical hit logs report landed critical damage.

Bleed derives from a separate post-defense noncritical calculation against copied defenses, so a critical cannot amplify the wound. Barrier/Guard/personal reduction/shelter are accounted for without consuming real defenses twice. If the precritical packet would be entirely absorbed, it creates no Bleed even when the larger critical packet spills through. The existing minimum positive Bleed tick/rounding behavior is retained.

**Still OPEN:** canonical global defense ordering and single final rounding, older non-Medical damage/accuracy formulas and full future profile reconciliation. v112 integrates critical/Opening multipliers into the current packet before barriers and preserves the older relative mitigation/Guard order; it does not claim the entire locked canonical defense pipeline is migrated. Keep this explicit in the complete checklist, alongside all other source integrations. Source critical chance/multiplier and tactical magnitudes are locked; the compatibility ordering and chakra-band thresholds are working implementation details.

## Verification

383 tests across37 restored focused/regression files:380 pass,3 unchanged baseline failures. All14 new tests pass. Three existing RNG fixtures now include independent critical draws (Breaker and Double Needle draw counts; Ankle Wash resisted Slow draw position); gameplay expectations were preserved.

New coverage:creator foundations/budget/prerequisites/no old-save grants; legacy and trained Analyze/report/cooldown/noise; critical defaults/overrides/exclusions; independent multi-hit rolls and misses; strongest opening/expiry/JSON sharing; item-force exclusion; precritical Bleed with Guard/barriers and immutable input; Route one/two-band recovery, Bind, automatic approach, expiry/self-cast, and both command resolvers' invalid-target rejection.

No JSX changes, full local production build, fresh live campaign, final visual review or save overwrite claimed. Exact-commit Vercel status checked after publish. Known failures remain accuracy-team undefined toxinCoating JSON comparison and Low Feint/Kunai Feint physical/illusion penalty preservation. Four older v89/v10 failures remain separately tracked and were not rerun. Adult Genin intro-age bug and unrelated Actions startup failures remain open. Earlier Create new assignment approval rejection must not be bypassed.

## Next

Chakra Suppression, Blindspot Entry and Concealment Veil; then remaining B/A Sensory and mission information. Continue remaining Sealing, confirmed Ninja Tools, eligible B/A Summoning, canonical moves/aliases, Fire Wall, Cinder Mine, alternative prerequisites, environment/collateral, combos, Thread objects/traps/maintained links, ammo unification and full five-step creator verification. Unconfirmed Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow stay unconfirmed. Only after full content completion, present multiple UI concept art examples for approval before redesign. Preserve approved anime art/LFS assets and keep PR38 draft/unmerged.
