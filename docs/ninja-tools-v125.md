# Ninja Tools: Weapon Feint and Flash Bomb Burst — v125

Source: live Ninja Tools Simple Pool A1:T8 plus relevant Scaling Rules. The snapshot is ninja-tools-source-v125.json. Workbook balance is unchanged. These are two source mappings, not completion of all Tools or all creator content.

Weapon Feint (PLN-TOOL-001) is D/1TP,0 Chakra,0 signs, cooldown1,Power6,base Accuracy92. It uses the canonical multiplicative Strength × relevant Weapon Proficiency damage formula. A landed hit creates one +10 Accuracy opening for the next allied weapon attack attempt, hit or miss, expiring after2 target turns. It refreshes without stacking; other equivalent accuracy bonuses use the strongest value. Clones and Substitution cancel the opening; a hit absorbed by a Barrier still lands. It is distinct from the existing Kunai Feint, which retains its separate defense-debuff behavior.

Flash Bomb Burst (PLN-TOOL-005) is C/2TP,0 Chakra,0 signs,cooldown3,Power0. One personally packed, ready Flash Bomb pays for the whole action. Each selected enemy receives one independent70-base exposure check; success applies Accuracy−15 for1 target turn. The separate physical Flash condition neither replaces an illusion nor extends its duration. Strongest accuracy penalty wins. Clear Sight/ordinary physical accuracy treatment removes Flash while preserving an illusion. No HP damage or damage-triggered reactions.

Both purchases cost3TP in two selections and require the Ninja Tools specialty in the creator. No technique is automatically granted to an existing character. Normal14TP/seven paid purchase limits and D1/C2/B3/A5 remain.

## Stock and persistence

Flash Bombs are available as paid material preparation after learning Flash Bomb Burst. Pack on the acting ninja through existing Supplies. Other carriers' bombs and pooled/unassigned inventory cannot pay for this action. Sealed stock must first be retrieved by its owner; use still costs the normal action. Spending prioritizes that owner's retrieved unit, then their ordinary pack. Reports preserve exact remaining carrier allocation and sealed totals. Reload/next encounters cannot restore spent bombs. Legacy missions without an ownership ledger do not receive free usable Flash stock. Cat/herb ownership/report adapters are wired; other mission adapters remain open.

## Working choices, not newly locked rules

- Small enemy area currently means1–3 selected visible enemies in one band, using existing saved band selections. This coverage/visibility policy requires playtesting; broader zone visibility reconciliation remains open.
- Flash exposure uses70 +0.25×(0.4E(Agility)+0.3E(Perception)+0.3E(Tools)−0.5E(target Perception)−0.5E(target Resolve)), clamped10–95. Explicit flash immunity is respected. Source supplies the base and relevant attributes; these coefficients/resistance bridge are working.
- Feint execution uses92 +0.15×(mean effective Agility/Perception−target effective Agility), then existing accuracy modifiers/caps. Damage uses the locked physical formula and current common equipment multiplier1.00. Existing overall mitigation/order calibration remains tracked separately.
- Feint uses an equipped contact weapon (Sword, Staff, retained Kunai, Chain & Sickle, War Fan or Chakra Blades), selecting the first compatible active capability in that order. Relevant proficiency uses existing priority/familiarity calibration. Thrown feints, arbitrary weapon selection and ready-carried loadout switching remain open. Current creator always includes the ordinary Kunai tool.
- “Allied” includes the acting ninja's side, including the original feint user; unlike Call Opening, the authored text does not say “other ally.”
- Flash Bomb preparation costs15 ryō and one pack slot per bomb. These are working economy values. No starting stock is added. Other existing supplies retain their previous shared-use rules.

## Verification

18 new focused tests pass. Cumulative selected suite:615 tests,612 pass,3 unchanged documented baseline failures (accuracy-team checkpoint shape, Low Feint, Kunai Feint). Release package includes manifest/results. Four older v89/v10 failures remain separately documented.

No JSX was changed. No fresh local JSX compilation/full production build is claimed. Exact-commit Vercel status is checked after publishing. No fresh live campaign or final visual review: the earlier automatic approval rejection of Create new assignment due to save overwrite is not bypassed. Adult Genin18+/intro-age bug and unrelated Actions startup failures remain tracked.

## Next and retained scope

Next: Smoke Screen and Caltrop Scatter with formation-field lifetime, observation/Hidden and voluntary/forced movement triggers; then Quick Swap with real ready-carried weapon switching and Layered Trapline/Kill Zone with paid wire/anchors/tags. Continue projectile, confirmed weapon and Arsenal Scroll chains, eligible B/A Summoning and canonical alias/predecessor reconciliation.

No retained integration is dropped: physical storage media/economy, other mission/gear/ammo adapters, Seal Break/Reserve/wall provenance, prepared Dampening, upkeep/preparation strain, attributed ongoing/mixed damage, old accuracy/global defense ordering/floor, Sensory mission/range/confidence/clones, Fire Wall/Cinder Mine, alternative routes, environmental effects, combos and Thread links/objects/ammo. Keep the complete generated checklist. Core30/30, Sensory21/21 and Sealing23/23 remain separate mapped-row counts.

Finish all creator content and five-step verification, then present multiple UI concept art examples for approval BEFORE redesign. Preserve numeric signs, scrollable techniques, no Leadership and approved anime art/full remote LFS tree. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 stays DRAFT/UNMERGED; never force-push.
