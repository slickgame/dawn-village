# Sealing formation control — v120

Live source: Fuinjutsu Simple Pool A9:T13 and A23:T25, preserved in sealing-control-source-v120.json. S-rank Grand Containment remains outside creation.

| Source | Move | Rank/TP | Chakra | Signs | CD | Accuracy | Locked effect |
|---|---|---|---:|---:|---:|---|---|
| FUU-008 | Repulsion Seal | D/1 | 4 | 2 | 2 | 75 base | Push one band toward Back; Delay10 if displacement cannot resolve |
| FUU-023 | Attraction Seal | D/1 | 4 | 2 | 2 | 75 base | Pull one band toward Front; Delay10 if displacement cannot resolve |
| FUU-024 | Anchoring Seal | D/1 | 5 | 2 | 2 | Automatic | Ignore first hostile forced move that would displace recipient;2 target turns or triggered |
| FUU-012 | Binding Seal | C/2 | 8 | 3 | 2 | 75 base | Block voluntary formation movement/contact auto-advance;1 target turn |

Four purchases cost5TP with Sealing Arts. Binding requires Sealing control training; existing creator specialty eligibility is the working representation of that training, not an invented paid prerequisite. No automatic grants.14TP/seven purchases/D1 C2 B3 A5/no startingS preserved. Sealing15/23 rows mapped; core30/30 and Sensory21/21 are separate milestones, not all content completion.

## Integration

Hostile seals use a single attachment contest and zero direct HP damage. Invalid/hidden/friendly/missing targets reject before payment. Clones divert; damage-triggered defenses are not spent by zero-HP application. Delayed casts preserve paid target through reload and recheck legality/current band at resolution, never retargeting a lost recipient.

Repulsion/Attraction move one band without voluntary recovery, crossing authored boundary hazards once. Edges, blocking boundaries or forced-movement immunity use the authored Delay10 fallback, respecting the35 external Delay cap. An explicit control/bind immunity prevents application. Generic source Sealing stat/size/accuracy reconciliation remains OPEN;75 is the locked base, existing accuracy modifiers/clamps remain the working bridge.

Anchoring has an independent condition with one use, not permanent movement immunity. It permits voluntary movement and friendly rescue. It is consumed only when a successful hostile effect otherwise has a legal displacement. Blocked paths, edges, misses and diverted attacks do not spend it. Integrated with seal displacement, existing push riders, Vacuum Pull and summon Tongue Pull. Author-authored Delay fallback still applies when Anchor cancels a displacement; push-only moves without fallback do not gain one. This matches existing summon fallback semantics. Legacy non-seal anchors retain their own rules. Reapplication refreshes two recipient turns without stacking charges.

Binding is separate from existing illusion/physical Bind records and expires after one recipient turn. It blocks voluntary shifts, contact auto-advance and movement-dependent support paths, but not ranged attacks or hostile displacement. Existing older Bind/immobilization behavior is preserved. Seal Break and generalized source-dependent removal remain OPEN. New seals do not claim universal future movement/event coverage.

## Verification

16 new tests pass. Selected regression:523 tests/520 pass/3 unchanged baseline failures (accuracy-team snapshot and Low/Kunai Feint preservation). A subsequent Wind preview wording fix passed28 combined Wind/control tests. Four older v89/v10 failures remain separate. No JSX changed; no fresh local JSX/full build or live campaign claimed. Verify exact-commit Vercel after publication. Earlier automatic approval rejection of Create new assignment due to save overwrite remains binding.

## Next and retained scope

Eight Sealing rows remain: Chakra Reserve Seal, Chakra Suppression Seal, Element Dampening Seal, Seal Break, Grand Storage Seal, Barrier Array, Lockdown Array and Chakra Lock Seal. Next: source-check Reserve preparation/release and B-rank suppression/dampening/Seal Break in connected batches; then A-rank chains. Preserve all storage adapters, upkeep/prep strain semantics, attributed ongoing/mixed damage, Sensory mission/range/confidence/clones, Fire Wall/Cinder Mine, alternative routes, environments, combos, Thread links/objects, ammo and canonical formulas/defense ordering. Continue confirmed Tools, eligible B/A Summoning and canonical moves. Complete full five-step verification before multiple UI concepts for approval; no redesign yet. Adult Genin18+/intro-age bug and Actions startup failures remain tracked.
