# Wind projectile defense — v105

Deflection Current and Crosswind Screen now form a playable creator chain. Vacuum Pull also accepts its source's alternative Deflection Current prerequisite. Core expansion is **28/30 playable**; Chakra Tether Rescue and Flamebreak Wave remain, with their prerequisites. Full specialty/source-extension completion is still required before the UI redesign.

Source: Moves!A202:AU202, read October 6, 2026, preserved in wind-defense-source-v105.json. Crosswind Screen's expansion source is preserved in the complete source snapshots. No source workbook numbers were overwritten.

| Technique | Rank / TP | Base chakra | Signs | Cooldown | Target / duration |
|---|---|---:|---:|---:|---|
| Deflection Current | C / 2 | 9 | 0 | 1 | Self or one conscious same-band ally; two recipient turns or first eligible landed projectile |
| Crosswind Screen | B / 3 | 15 | 5 | 3 | 1–3 selected conscious allies in any one friendly band; two recipient turns |

Both deal zero damage. Creator requirements: Wind affinity; Ninjutsu35 for Deflection and50 for Screen. Deflection requires Wind Blade OR Gust Step; Screen requires Deflection. The Wind Blade→Deflection→Screen chain costs6 TP; Gust Step variant7. Vacuum Pull now accepts Gust Step OR Deflection, including full validation at finalization and saved-action hydration. No automatic grants to existing characters.

## Deflection Current

The old source is qualitative about timing, scope, potency and partial outcomes. The following are **explicit working implementation choices**, not alleged locked planning rules:

- Spend one main action and9 base Chakra to prepare a short arc for one recipient in the caster's current band. Zero signs; no follow-up cost or modal reaction prompt. Stored strength is captured at preparation; this brief emitted arc does not require continued casting.
- On the first landed eligible attack, before HP damage and riders, resolve one deflection contest. Ordinary missed attacks do not spend the preparation. Clone diversion occurs first.
- Eligible: single Ranged weapon/ninjutsu projectile with power≤30. Area, band-target, Heavy, Contact, Point Blank and explicit Automatic attacks bypass and preserve the preparation. Recipient must remain in the protected band; leaving disables the arc, returning before expiry re-enables it.
- Defender strength = .5 Control + .2 effective Perception + .3 Ninjutsu. Incoming execution = .5 attacker Control + .2 effective Perception + .3 weapon Tool score/Ninjutsu + .4 base power. Chance = clamp(65 + .35×(defender strength−incoming execution),10,90).
- Success margin≥25 disperses the packet and riders and stops its strike sequence; lower positive margin halves damage; failure leaves normal damage. Every eligible contest spends the preparation. Partial success does not independently reduce status chances.
- Full dispersion preserves Guard, Barrier, Substitution and other later defenses. Partial/failed packets continue through normal defenses. No reflected damage or uncontrolled target redirection.
- Preview reports the contest and a conservative zero-to-normal damage interval, not guaranteed mitigation. Logs report deflected, weakened or failed.

## Crosswind Screen

Each selected recipient receives incoming weapon-projectile accuracy−15 percentage points, before normal60–99 hit caps. The strongest equivalent attacker accuracy penalty or Screen value applies, not their sum. Contact attacks, elemental projectiles, ninjutsu projectiles and explicit automatic attacks are excluded. Eligible weapon area projectiles still receive Screen's accuracy penalty; Screen and Deflection have deliberately different eligibility.

Screen's recipient IDs and band are committed when signs begin. Surviving targets still in that band receive the buff; no replacement targets or repeat payment. Ordinary recipient-turn duration, non-additive buff handling, save/reload and preview behavior use shared combat systems. Target UI now describes Screen rather than the unrelated Antidote text used by older generic friendly-band selection.

## Remaining integration, not silently dropped

The current implementation covers the fight-action projectile pipeline. Unimplemented generic airborne payloads/smoke volumes, explosive-tool reaction integration, direction-specific arcs, broad environmental projectile redirection and future independent reaction-window UI remain explicit source-extension work. Existing area attacks are ineligible for Deflection rather than secretly handled as weak single projectiles. This does not complete the entire terrain/Tools/combo system.

## Verification

**258 focused/regression tests pass**, including8 new Wind defense tests. Coverage includes both creator OR prerequisite paths, same-band preparation, costs/cooldown, full/partial/failure results, miss and ineligible preservation, defense/rider ordering, Screen's pre-cap strongest penalty, recipient selection/duration, and delayed casts through JSON reload with single payment. CombatSandbox and JoninCreator JSX compile. No fresh browser/campaign verification was performed; previous automatic review blocked an action that could overwrite a campaign.

Four older baseline failures from v103 (three v89 undefined toxinCoating JSON comparisons and one v10 pending-cast fixture) remain documented, outside this passing suite. Unrelated GitHub Actions startup failures also remain. Do not claim all tests or CI pass.

Next: Chakra Thread/Tether Rescue and the Fire prerequisites/Flamebreak Wave, then Puppetry with Medical coating delivery, remaining Sensory/Sealing/confirmed Tools, eligible B/A Summoning and full source-extension reconciliation. UI concept art needs approval after content closure. PR38 stays draft and unmerged.
