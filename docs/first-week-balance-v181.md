# First-week campaign balance in v181

The balance pass compares ordinary and technique-equipped squads through Missing Cat Recovery, Silverleaf, and Lantern Road Patrol. It follows field decisions through filing and checks how wounds, treatment and the five-day planner affect the next deployment.

## Missing Cat Recovery

Across 512 paired campaign seeds, conventional investigation led to an unambiguous location in 511 cases. Leading with Chakra Pulse: Scan solved 512 and averaged 0.70 collected finds per run versus 1.04 with three conventional actions. The scan spends 7 Chakra and replaces an attempt that could yield a find. It can be saved for a missing clue instead of cast immediately.

Body Flicker secured a stable rooftop position in 154 of 165 eligible trials. Both the ordinary reach and the reach after the cast recovered the cat in 157 trials. The guaranteed feeding call remains available and the early route keeps its current difficulty. Recovery art and image descriptions follow the selected hiding place. Jōnin field practice from either authored mission now persists when the report is filed.

## Silverleaf

Contested tracks use Reconnaissance difficulty 54. Quiet tracks and herb identification retain difficulty 24. This gives reconnaissance specialists a stronger reason to lead against a claimant and leaves Scan and Veil available if conventional scouting fails. The clinic chart, sharing, and withdrawal are still available.

In 41 contested runs, conventional Genin tracks found cover in 31 cases, compared with 36 in v180. The Jōnin cleared 36 with ordinary tracks. Scan found cover in 38 and Veil in 39 on their own. Using Scan only after the Genin missed rescued nine of ten attempts, for 40 of 41 total. In the same sample, Looping Corridor delayed Nao in 40 contested encounters for an average of 17.7 opening gauge points at 12 Chakra. The two independent survey casts were measured from the same checkpoint. Each live survey still allows one paid cast.

## Lantern Road Patrol

The 64 paired runs used the same Genin and a damage-focused combat policy with ordinary preparation or Distant Voice followed by Looping Corridor. All first and repeat patrols filed successfully under that policy.

| First patrol metric | Ordinary | Technique-equipped |
| --- | ---: | ---: |
| Contacts fought | 2.00 | 1.00 |
| Combat actions | 19.61 | 9.89 |
| Missions with a treatable wound | 41 of 64 | 16 of 64 |
| Mean lowest ending ally HP | 44.9% | 65.2% |
| Mean credited squad pay | 717.19 ryō | 734.38 ryō |
| Elapsed campaign days | 3 | 3 |

Distant Voice bypassed 64 of 64 optional lookouts with the tested Genjutsu build. The roadblock still required combat. The two casts spent 16 Chakra, and Looping Corridor averaged 18.1 gauge points of opening delay for 12 Chakra. These results depend on the selected build and combat policy.

Mission briefings show the amount payable to the squad. Cat and Silverleaf also display gross and village share on filing. Patrol uses the existing generic contract schedule, with pay affected by objective quality. Its one-day travel estimate is the travel component of the three-day run.

## Hospital and training

| Wound | Untreated opening HP | Treatment | Time to discharge |
| --- | ---: | ---: | ---: |
| Moderate | 85% | 20 ryō | 1 day |
| Severe | 65% | 40 ryō | 2 days |
| Critical | 40% | 60 ryō | 3 days |

The audit verifies wound filing, single payment, eligibility of the remaining squad, discharge, and full opening HP on redeployment. A new low-HP wound requires losing at least 10% of max HP in the encounter and ending below 55%. Knockouts and severe bleeding are tracked separately. Among runs with a selected patient, care averaged 29.27 ryō and 1.46 days for ordinary squads and 22.50 ryō and 1.13 days after paid preparation. An untreated squad could depart again on day 4. The existing five-day training block allowed care to overlap with practice for available Genin and put the next departure on day 9. The day-by-day planner shows when each ninja returns and excludes absent ninja and Jōnin supervision before that date. The advanced planner commits attendance when its five-day block begins.

## Reproduce

- Run `node scripts/audit-authored-routes-v181.mjs` for 512 paired authored-route seeds.
- Run `node scripts/audit-first-week-patrol-v181.mjs 64` for the live Patrol, care and training simulation.
- Run `node --test $(cat v181-test-manifest.txt)` for the selected campaign and combat regressions.

## Verification

All 1,669 selected gameplay regressions passed. The hosted desktop playthrough on the preceding build verified the full creator, Cat filing and reload, Shiori’s hospital entry, a five-day training block, and reload inside a Patrol battle. Generic Patrol enemies used silhouettes. Latest-build mobile play still needs a device or an available mobile viewport.

## Next campaign review

Review the starter economy and calendar together. Compare a one-day hospital rest, a five-day practice block, and immediate redeployment while a patient remains in care. Validate the decision points in the full-art mobile game. Prepare visual concepts for approval before redesigning the relevant screens.
