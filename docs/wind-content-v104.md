# Wind creator offense and mobility — v104

Adds Wind Blade, Gust Step, Cutting Gale and Vacuum Pull, unlocking Vacuum Spear and Gale Front. **Core expansion: 27/30 playable.** Deflection Current and Crosswind Screen are still explicitly pending; this is not a claim that every Wind source row or global extension is complete.

Source: planning workbook Moves!A200:AU204, read October 6, 2026, preserved in `wind-source-v104.json`; A-rank expansion rows remain in the immutable full source snapshots. Canonical rank, cost, power, base accuracy and cooldown retained. Old source sign counts and exact Pull resistance numbers are qualitative: the chosen signs and resistance formula are **working implementation decisions**, not alleged locked spreadsheet values. No numerical workbook rules were overwritten.

| Technique | Rank / TP | Chakra | Signs | Cooldown | Power / accuracy | Behavior |
|---|---|---:|---:|---:|---|---|
| Wind Blade | D / 1 | 6 | 1 | 0 | 14 / 85 | Single ranged Wind hit; normal defenses |
| Gust Step | C / 2 | 7 | 0 | 1 | 0 / automatic | Main action: move up to two legal bands; zero ordinary formation recovery |
| Cutting Gale | B / 3 | 16 | 5 | 2 | 26 / 72 | 1–3 selected enemies in Front+Mid or Mid+Back; independent hits |
| Vacuum Pull | B / 3 | 14 | 4 | 2 | 8 / 72 | 1–2 enemies in one band; light hit then independent resisted pull toward Front; Delay 10 fallback on successful but blocked displacement |
| Vacuum Spear | A / 5 | 27 | 8 | 3 | 42 / 90 | Single ranged Wind hit; no automatic bleed or defense bypass |
| Gale Front | A / 5 | 29 | 8 | 4 | 22 / 88 | 1–3 enemies in one band; positive HP damage enables 60% base push contest toward Back; no blocked-movement fallback |

Costs are base values; existing affinity/proficiency cost modifiers still apply. D/C/B proficiency thresholds20/35/50; A requires Primary Ninjutsu65. Each entry exposes signs, costs, power/effect, duration and cooldown. Existing saves do not automatically learn the new moves.

## Legal creator chains

- Wind Blade → Cutting Gale → Vacuum Spear: **9 TP / 3 purchases**.
- Gust Step → Vacuum Pull → Gale Front: **10 TP / 3 purchases**.
- Both fit14 TP/seven-purchase creation limits individually. Wind affinity and actual predecessors are required. Gust Step is basic shaping, without an invented paid D-rank prerequisite.
- Vacuum Pull's source also permits Deflection Current. That alternative remains pending with the defensive branch; it is not silently substituted or claimed implemented.
- Legacy Wind Cutter and Gale Step remain distinct runtime entries. They are not falsely aliased to these canonical moves.

## Targeting, movement and saves

Cutting Gale has an explicit adjacent-band pair selector plus the existing target checkboxes. The pair and target IDs are snapshotted on commitment and survive JSON save/reload. A selected occupant may move within the committed pair; one who leaves it, becomes hidden without detection, or is incapacitated is dropped. No substitute targets, automatic third target or extra cost/cooldown. Front+Back is invalid. The two-band helper also supports future authored adjacent-band attacks without changing Chain Arc's separate sequential rules.

Gust Step offers legal destination options and spends the main action. It respects remaining two-band voluntary allowance, movement blocks, both boundaries in a two-band crossing, and authored hazard damage. It does not erase earlier movement recovery. Blurred Distance adds its own10 recovery per crossed band even though ordinary recovery is zero. Invalid plans are rejected before payment. The command remains selectable when its remembered destination is invalid but another legal destination exists, so the player can change the selection.

Vacuum Pull uses ordinary damage delivery first. A miss or Substitution prevents Pull. On successful delivery against a surviving recipient, a second contest uses:

`clamp(60 + .25 × (0.6 Control + 0.4 Ninjutsu − 0.45 target Strength − 0.35 target Agility − 0.2 target effective Resolve) − size penalty − anchor penalty − forcedMovementResistance, 10, 90)`.

Working size penalties: Large20, Giant35; anchored20. Explicit control immunity means0%. A successful contest moves one band toward Front; already-Front, anchored, blocked, or immovable targets instead receive Delay10, subject to the existing shared35-point cap. A resisted contest has no displacement or Delay. Guard/Barrier may absorb HP damage without cancelling this separate movement contest; Substitution cancels the delivered packet and movement. Gale Front retains its different positive-HP-damage requirement and has no fallback on blocked displacement.

The newly authored Wind crossing hook uses saved `formationBlockedBoundaries` and `formationBoundaryHazards` from the active mission. Boundaries use side/from/to/blocked; hazard entries use side/from/to/damage/active. Crossing hazards apply in path order and stop movement on KO, with no negative HP. Gust Step, Vacuum Pull and Gale Front use this hook. No existing encounters were silently assigned hazards. Generic terrain/trap behavior and integration into other movement commands remain separate open work; this is not a claim of a completed global terrain system.

## Explicit remaining source extensions

Wind Blade's qualitative optional strong-margin armor/guard pressure is not invented as an automatic status. Cutting Gale's global collateral/cover destruction and Shrapnel Cyclone combo hooks, and Vacuum Pull's Firestorm Vortex combo hooks, remain in the source-completion checklist. Normal existing defenses apply. General combo acceptance, terrain destruction and mission narrative unlock conditions remain separate systems. These are not removed to reach27/30.

## Validation

**250 focused/regression tests pass**, including12 new Wind tests, the previous214 suite, formation substrate and v90 summon control coverage. Tests cover legal creation/hydration, target counts and pair restrictions, per-target damage and single cost, committed selections through casting/save/reload, Gust Step turn/cost/cooldown, blocked crossing rejection, hazard ordering/KO, distortion recovery, Pull resistance/fallback/cap, Barrier/Substitution, and Gale Front's positive damage requirement. CombatSandbox/JoninCreator JSX compilation passes. No fresh browser/campaign verification: prior automatic approval review blocked potentially overwriting a saved campaign.

Four older baseline failures found in v103 remain tracked (three v89 undefined toxinCoating JSON comparisons and one v10 pending-cast fixture), along with unrelated GitHub Actions startup failures. They are not claimed fixed or included in the250-pass suite.

Remaining core expansion: **Chakra Tether Rescue, Flamebreak Wave, Crosswind Screen**, with their source prerequisites. Then full Puppetry including Medical toxin delivery, remaining Sensory/Sealing/confirmed Tools, eligible B/A Summoning and full source-extension reconciliation. UI concept examples require approval after content completion. PR38 remains draft/unmerged.
