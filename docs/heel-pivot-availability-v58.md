# Heel Pivot availability comparison v58

Follow-up: [v59 pressure review](heel-pivot-pressure-v59.md) finds no HP/chakra/timing advantage across 24 paired ordinary-attack drills. Successful activation below did not establish usefulness. See v59 before further tuning.

PR #38 remains draft and unmerged. No gameplay, economy, learning, inventory or art changes.

The complete [v57 workflow](https://github.com/slickgame/dawn-village/actions/runs/35864698667) passed on source `81b84e05b01775dac19578df49988292b4d1dce1`, including all broader browser stages. Its reviewed screenshots remain committed in `docs/visual-review-v57/`.

## Comparison

`node scripts/playtest-heel-pivot.mjs` runs three five-mission production-API sequences on seed `five-missions-v55-7693`, using practice/rest routes and chakra-conserving attacks. Each sequence carries its own save, supplies, outcomes and learning through all five missions. Baseline uses the default curriculum; the other fixtures start with Heel Pivot known by the Jōnin or the entire squad. These deliberate knowledge fixtures isolate access and do not represent earned acquisition.

| Fixture | Recovery uses | Combat commands | Aid kits remaining | Final ryō |
|---|---:|---:|---:|---:|
| Baseline | 0 | 30 | 3 | 576 |
| Jōnin trained | 0 | 30 | 3 | 576 |
| Entire squad trained | 1 | 31 | 3 | 576 |

The natural mutant-cat battle took 20 commands and consumed one aid kit in each fixture, but offered no Heel Pivot use. The later Nao battle exposed one physical Off-Balance window for a Genin. Only the squad-trained fixture could recover there. The extra command is the recovery itself; assertions verify the same actor, unchanged battle clock and unchanged supplies. All final economy summaries match. Enemy stats, status rolls and drops were not modified.

## Validation and limits

The three comparisons, all six focused Heel Pivot tests, and all eight existing supply-pressure comparisons passed locally. The original v55 reference comparison remains identical. This update changes verification scripts and handoffs only; no new full browser run is claimed. See the [machine-readable report](balance-review-v58/heel-pivot.json).

One recovery does not establish the value of the two-turn cooldown or sixteen Shoulder Check uses/four qualified instruction lessons. Rates remain provisional. Next: controlled repeated physical-pressure sparring with earned learning, tracking useful recoveries and cooldown-blocked opportunities before changing numbers or expanding the next catalogue technique. Keep the training hub simple.
