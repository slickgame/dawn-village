# Sealing debuffs and protection — v118

Locked source: planning workbook Fuinjutsu Simple Pool A4:T7; preserved in sealing-debuffs-source-v118.json.

| Source | Move | Rank/TP | Chakra | Signs | Cooldown | Effect |
|---|---|---|---:|---:|---:|---|
| FUU-003 | Hindering Seal | D/1 | 4 | 2 | 2 | Enemy Slow I: −10% turn-gauge gain, 2 target turns |
| FUU-004 | Disrupting Seal | D/1 | 5 | 2 | 2 | Enemy Accuracy Down I: −5, 2 target turns |
| FUU-005 | Dulling Seal | D/1 | 5 | 2 | 2 | Enemy Attack Down I: −10% outgoing HP damage, 2 target turns |
| FUU-006 | Fortifying Seal | D/1 | 5 | 2 | 2 | Self/ally Defense Up I: −10% incoming physical HP damage, 2 recipient turns |

All require Basic Sealing Arts, with no paid move prerequisite. Four purchases cost4TP. Hostile seals have locked80 base accuracy and zero HP damage; Fortifying is automatic. No existing characters receive free moves. Creator rules remain14TP/seven purchases/D1 C2 B3 A5/no startingS.

## Runtime integration

Separate timed sealing conditions preserve existing condition provenance. Strongest matching modifiers apply without additive stacking or deleting weaker effects; weaker effects resume while their duration remains. Ordinary matching cures remove seals while preserving an illusion record; Genjutsu Release remains illusion-specific. Gauge updates retain raw Agility. Dulling affects direct HP attacks and damaging items; healing/resource items remain unchanged. Item damage now shares the existing damage-factor pipeline, including other attack buffs/debuffs.

One hostile delivery contest; no secondary rider contest. Clone diversion consumes the clone without applying the seal. Zero-damage application does not spend HP-triggered Substitution/barriers, interrupt damage-sensitive casts or trigger Predicted Counter. Hostile use breaks Hidden. Invalid/missing/friendly/concealed targets fail before payment; a committed delayed target lost after payment causes dissipation rather than retargeting. Saved casts retain target/payment. Buff refresh and recipient-turn expiry are tested.

## Working values and retained source work

80 is the locked base; delivery currently uses the existing accuracy pipeline/clamps and strongest modifiers, not a newly asserted canonical Sealing-stat formula. Physical protection currently classifies taijutsu/weapon packets. Generalized mixed/source damage classification and global canonical defense ordering remain OPEN. Fixed ongoing Burn/Poison ticks are not dynamically rescaled by the caster's Dulling status; ongoing attributed damage reconciliation remains OPEN. Generalized Seal Break/source metadata interactions remain OPEN. These limits do not silently close the full source integration checklist.

## Verification

19 new focused tests pass. Full selected manifest:494 tests,491 pass,3 unchanged baseline failures (accuracy-team snapshot shape and Low/Kunai Feint condition preservation). Four older v89/v10 failures remain separate. No JSX changed; no fresh local full build or JSX compile claimed. Exact-commit Vercel status is checked after publishing. No fresh live campaign/final visual review: the earlier automatic approval rejection of Create new assignment due to save overwrite remains binding. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain tracked.

## Next

Sealing8/23 rows now mapped; core30/30 and Sensory21/21 are separate milestones, not all creator completion. Read source for Chakra Drag Seal, Chakra Friction Seal and Weakening Seal next, then remaining control/resource/B-A chains. Retain all source rows, storage adapters, confirmed Tools, eligible B/A Summoning, canonical moves and every tracked integration. Complete five-step verification before presenting multiple UI concepts for approval.
