# Senbon foundations — v131

Source: live planning workbook 1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0, Ninja Tools Simple Pool A15:T19, read 2026-10-09. PLN-TOOL-020/021 implemented in this batch. The other three Senbon rows remain OPEN, not removed.

## Locked source rules

| Move | Rank/TP | Chakra/signs/CD | Ammo | Power/Accuracy | Effect |
|---|---|---|---|---|---|
| Precision Needle | D/1 | 0/0/0 | 1 senbon | 9/95 | Landed hit:35% base Slow −20%,1 target turn |
| Senbon Barrage | C/2 | 0/0/1 | 4 senbon | 16 total/86 | Grouped volley; bounded coating applications |

Both require Ninja Tools specialty for creator access, Senbon Priority, equipped Senbon and enough personal ammunition. Two purchases cost3TP. No automatic grants to existing characters. Source Strength/Senbon damage and Agility/Perception accuracy are used with existing effective-stat soft caps. A landed Needle can check Slow even when Barrier absorbs HP damage; misses, Clone and Substitution cannot apply it. Stronger existing Slow is retained; one-turn Slow expires at the affected target turn.

## Working implementation choices and open work

Barrage resolves as one grouped accuracy/damage packet at Power16, never four Power16 packets. One prepared compatible coating is spent per attack attempt; at most one application can reach the target after positive HP damage. This is the working bounded-delivery interpretation; the source does not supply per-needle distributions or a special coating multiplier. Existing coating defenses still apply.

Shared physical scaling uses Power × (1+effective Strength/100) × (1+.004×effective Senbon proficiency); accuracy uses the shared .15 agility/perception differential. These coefficients, variance/critical handling, accuracy caps and existing global defense order are working runtime values, not newly locked workbook formulas. The 95 source Accuracy is retained; no extra action-speed bonus is invented from the source's “Fast” annotation. Source speed interpretation remains a reconciliation item.

Existing personal projectile counters and mission persistence are reused. General ammo packing/acquisition/weight, gear-instance and Genin/later-training adapters remain OPEN. No free inventory source is introduced. Old Senbon Throw/Pin/Double Needle/Poisoned Senbon are not silently replaced; canonical alias reconciliation remains OPEN.

Nerve Strike, Precision Point Cascade and Eight-Point Suppression remain next, with pre-attack Leg/Arm or one/two distinct disruption selections, independent application checks, anatomy/precision training eligibility and mastery prerequisites. Do not mark those complete merely because the two foundations now work.

ALL retained scope remains: Kunai and confirmed contact weapon/Arsenal Scroll chains; eligible B/A Summoning kits; canonical rows/aliases; Fire Wall/Cinder Mine; alternative prerequisites/environment/combos; Thread links/objects/ammo; Sensory mission/range/confidence/clones; storage media/economy and mission/gear/ammo adapters; post-KO fields/special smoke contests; Ricochet geometry and custom projectile payloads; Seal Break/Reserve/walls; prepared Dampening/upkeep/prep strain; ongoing mixed damage and older global defense rules.

## Verification and handoff

17 new tests pass; cumulative727 selected/724 pass/3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Four older v89/v10 failures are separately tracked, not claimed fixed. No JSX edits or fresh local full build. Verify exact-commit Vercel after publication. No fresh live campaign or final visual review: prior automatic approval rejected Create new assignment due to possible save overwrite; NEVER bypass. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

15 Ninja Tools rows mapped, including2/5 Senbon source rows; NOT all content complete. Core30/30, Sensory21/21 and Sealing23/23 are separate counts. Complete ALL remaining creator content/integrations and five-step desktop/mobile verification, then present multiple UI concept art examples for approval BEFORE redesign. Preserve14TP/max7 paid purchases,D1/C2/B3/A5,no startingS,numeric signs/scrolling,no Leadership,approved anime art/full remote LFS. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain UNCONFIRMED. PR38 remains DRAFT/UNMERGED; never force-push or merge.
