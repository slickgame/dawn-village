# Advanced Sealing — v122

Adds Chakra Suppression Seal (FUU-015), Element Dampening Seal (FUU-016) and Seal Break (FUU-017). Sealing now has19/23 creator source rows mapped; this is not full content/integration completion. Source: live workbook Fuinjutsu Simple Pool A16:T18, Scaling Rules A141:H149 and Fuinjutsu Control; snapshot advanced-sealing-source-v122.json.

## Locked source behavior

| Move | TP | Chakra | Numeric signs | Cooldown | Runtime |
|---|---:|---:|---:|---:|---|
| Chakra Suppression Seal |3|12|3|3|68 base hostile Seal Control vs Chakra Stability;2 target turns; strongest25% Chakra strain and ×0.90 chakra-derived damage/healing/new barriers |
| Element Dampening Seal |3|14|4|3|Choose standard element and allied band; current occupants take35% less matching HP damage;2 caster own turns |
| Seal Break |3|12|4|2|Select one visible eligible seal effect or barrier layer; rank-adjusted contest; no HP damage |

Suppression requires Drag → Friction;6TP/three purchases. Dampening requires Minor Barrier → Barrier;6TP/three purchases. Seal Break alone costs3TP. All use Sealing Arts eligibility. Buying all three chains together costs15TP and is therefore NOT a legal14TP starting build. No existing character receives these moves automatically.

Seal Control = .50E(Control)+.35E(Sealing Arts)+.15E(Resolve). Suppression chance = clamp(10,95,68+.25[Seal Control−Chakra Stability]); Stability=.60E(Control)+.40E(Resolve). Seal Break Score=.45E(Control)+.35E(Sealing Arts)+.20E(Perception). Break chance=clamp(20,95,80+10[user move rank−effect rank]+.25[Break Score−recorded creator Seal Control]). Effective-stat soft caps are applied before weighting. New eligible effects record creator control/rank and unique revision. No hidden investigation minigame is introduced.

Dampening dynamically follows occupancy in the selected band, does not stack with another matching field, and reduces HP spillthrough after barriers. Matching Fire Burn ticks are included. It does not multiply barrier integrity. Both direct damage previews and execution include the reduction. Suppression modifies new chakra barriers/guards/walls, immediate chakra attacks and medical healing; previously created barrier integrity is preserved. Strain uses the existing strongest-only cost path and delayed-cast payment reservation.

Seal Break supports newly attributed combat Sealing conditions, individual barrier contributions and the Dampening field. It can target eligible effects on either side. It removes exactly one chosen revision; if the effect expires or is replaced during a cast, it does not silently substitute another. It does not damage HP or consume Clone/Substitution. Element/band/effect selection is available through small functional combat controls, preserved through casting/save reload. This is not the visual redesign.

## Working implementation choices and retained work

- Existing Jōnin Sealing specialty bridges to Sealing70 unless an explicit proficiency is present. Resolve uses the existing combat stat bridge. These are working calibration, not additional locked source values. Advanced Sealing/elemental theory currently use specialty and predecessor gates; no separate theory progression exists yet.
- Integer output rounding and current defense pipeline compatibility remain working choices. Physical tools/items and puppet mechanical commands are excluded from chakra-derived classification; medical/chakra attacks and new chakra defenses are included. Ordinary item healing is unchanged. Regeneration snapshots creator output at creation; dynamic ongoing-source suppression, mixed packets, maintained upkeep and departure preparation strain remain OPEN.
- Dampening field expires on caster turns and is inactive while its caster is incapacitated (working lifecycle policy). The older Working prepared-barrier extension (45 base integrity, skill scaling and35% filter) remains OPEN separately. The locked combat-band HP reduction does not close that extension.
- Seal Break mission objects, storage/Reserve seals, band walls, equipment wards, unknown-provenance legacy effects and future Chakra Lock interactions remain OPEN. Newly created known effects have metadata; old saves without it are not fabricated into eligible targets. Broader source removal/mission adapters must be reconciled before claiming all integrations complete.
- Canonical barrier-before-personal-defense ordering, combined defensive floor/single rounding, and older hostile-seal accuracy formulas remain OPEN. This batch implements the locked Suppression/Break contest formulas; it does not silently certify older formulas.
- All previously retained Fire Wall/Cinder Mine, alternative routes, environment/combo, Thread, Sensory, storage, ammo, Tools, Summoning and canonical integrations remain on the complete checklist.

## Verification

20 new focused tests pass. Selected cumulative suite:559 tests,556 pass,3 unchanged baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Manifest/results are included in the release package. Four older v89/v10 failures remain separately documented. No fresh local JSX compilation/full build: compiler unavailable in restored workspace. Exact-commit Vercel deployment must be checked after publication. No fresh live campaign or final visual verification; earlier automatic approval rejection of Create new assignment due to possible save overwrite is respected.

## Next

Source-check and implement the four A-rank Sealing rows: Grand Storage Seal, Barrier Array, Lockdown Array and Chakra Lock Seal. Then finish remaining confirmed Ninja Tools, eligible B/A Summoning, canonical source mappings and ALL retained integrations. Verify the complete five-step creator before presenting multiple UI concept art examples for approval. PR38 stays draft and unmerged.
