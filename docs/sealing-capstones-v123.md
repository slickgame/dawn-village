# Sealing combat capstones — v123

Barrier Array (FUU-019), Lockdown Array (FUU-020), and Chakra Lock Seal (FUU-021) are integrated into creator selection and combat. Sealing22/23 source rows mapped; Grand Storage Seal remains OPEN. Mapping is not completion of every retained integration.

Live source: Fuinjutsu Simple Pool A19:T23 and Scaling Rules A143:H155. See sealing-capstones-source-v123.json. The S-rank Grand Containment row is retained as later-only and is not offered at creation. Source workbook balance is unchanged.

## Locked rules implemented

| Move | TP | Chakra | Numeric signs | Cooldown | Behavior |
|---|---:|---:|---:|---|---|
| Barrier Array |5|24|6|Once per encounter|30 non-additive Barrier to each active squad member; breaks on damage or expires after2 recipient own turns |
| Lockdown Array |5|26|7|Once per encounter|Selected enemy band; independent70-base contest per occupant; success Bind1, resistance Slow I1 |
| Chakra Lock Seal |5|20|4|4 own turns|Exposed/controlled enemy;70-base contest; prevent Chakra-costing techniques for1 target turn |

Prerequisite chains: Minor Barrier → Barrier → Array costs8TP/three purchases; Binding → Lockdown costs7TP/two purchases; Drag → Friction → Suppression → Chakra Lock costs11TP/four purchases. These are individually legal builds within14TP/seven paid choices. No automatic grants to existing characters. Advanced access currently uses Sealing specialty plus prerequisites, consistent with prior batches.

Locked hostile chance is clamp(10,95,70+.25[Seal Control−resistance]). Lockdown uses Restraint Resistance=.45E(Resolve)+.35E(Strength)+.20E(Agility); Chakra Lock uses Chakra Stability=.60E(Control)+.40E(Resolve). Seal Control remains .50E(Control)+.35E(Sealing Arts)+.15E(Resolve). Equal matched profiles preserve70 base. Existing effective-stat soft caps apply.

Barrier Array keeps independent non-additive barrier layers and existing stronger defenses. Suppression reduces its newly created30 to27; it does not rescale existing barriers. Each contribution records source rank/control for Seal Break, which removes one selected contribution without deleting unrelated barriers.

Lockdown selects a band using a functional combat selector. The band is committed before payment and survives delayed casting/reload; each living occupant in that band at execution receives one contest. A target that leaves avoids the field; an entrant is eligible. Full control immunity prevents both outcomes; Bind immunity falls back to Slow. It deals no HP damage, and Slow changes gauge gain rather than raw Agility. Matching existing longer/stronger effects are preserved. Area delivery bypasses a decoy without spending damage-only Substitution.

Chakra Lock blocks paid techniques in availability, affordability/execution and pending-cast completion. Free actions, ordinary items and zero-cost Reserve release remain available. It does not remove stored Chakra or reduce HP. A helper can use Seal Break to remove the attributed lock; duration also expires normally after one target turn. Target exposure is checked both before payment and after delayed casting; there is no silent retarget. Encounter-use reservations are saved at the paid attempt, including interrupted casts.

## Working policies; not additional locked source rules

- Exposed/controlled maps to existing Defense Down/Off-Balance, Bind/Sealing Bind/restraint/immobilization, Paralysis, Freeze or Sleep. Slow, detection and tracking alone do not qualify. This compatibility list remains a working bridge until the global vocabulary is reconciled.
- Active squad means conscious non-summon/non-puppet independent combatants on the caster side, including the caster. KO actors are excluded. Array expiry uses each recipient clock and existing granting-turn revision handling.
- Lockdown occupancy is evaluated once at completion in the committed band. Empty bands reject before payment; a band that empties during casting still spends the reserved use. No identity/detection information is granted by hitting a concealed occupant. These targeting/lifecycle policies are explicit implementation decisions.
- A Chakra-costing cast that reaches completion while locked dissipates with no extra refund; if the lock clears first, it can complete normally. Lock does not retroactively undo completed jutsu. Ongoing maintained/upkeep behavior remains OPEN. Costs already reserved are not charged again.
- Existing specialty-to-Sealing70 calibration, Resolve bridge, integer rounding and current defense pipeline remain working compatibility values. This release does not finish the global defense-order/floor/rounding migration.

## Retained work and next batch

Grand Storage Seal is next:60% highest-only capacity,10 departure Chakra, real prepared stock and one quick retrieval per own turn without normal inventory-swap cost. Retrieval must not grant a free item use or attack. The existing pooled inventory has no complete retrieval/swap lifecycle, so only changing capacity would not complete the source move. Implement that connected inventory batch and preserve D/C storage behavior.

The source direct-upgrade presentation rule (hide lower Storage/Minor Barrier versions while retaining learned prerequisites) also remains to reconcile. Barrier Array remains a distinct command. Seal Break mission/Reserve/wall/legacy-provenance adapters, prepared Dampening45-integrity extension, older hostile accuracy, maintained upkeep/prep strain, attributed ongoing/mixed damage, other storage mission adapters, global defenses and all prior extensions remain OPEN. Chakra Lock's combat effect now has Seal Break support; this does not close all Reserve or mission-object interactions.

Continue confirmed Ninja Tools, eligible B/A Summoning, canonical moves and retained Fire Wall/Cinder Mine, alternative routes, environmental effects, combos, Thread objects/links, ammo and Sensory mission/range/confidence/clones. Core30/30, Sensory21/21 and Sealing22/23 are separate progress measures. Complete ALL content and five-step creator verification before multiple UI concepts for approval; no redesign.

## Verification and delivery

20 new focused tests pass. Cumulative selected suite:579 tests,576 pass,3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Manifest and raw results are in the release package. Four older v89/v10 failures remain separate. No fresh local JSX/full build: compiler unavailable in this restored workspace. Exact-commit Vercel status is checked after publication. No fresh live campaign/final visual review; preserve the earlier automatic rejection of Create new assignment due to save-overwrite risk. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain tracked.

PR38 stays DRAFT and UNMERGED; no force-push. Preserve full remote tree and approved Naruto art/Git LFS. Preserve14TP/seven paid choices/D1 C2 B3 A5/no startingS, numeric signs, scrollable techniques and no Leadership. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed.
