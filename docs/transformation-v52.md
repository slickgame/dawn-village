# Transformation: contextual combat disguises

Implements the two combat modes in the accepted [Drive plan](https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view). Reuses the known Academy technique; does not grant it to everyone. Existing authored courier field use remains intact. Values are provisional.

| Choice | Effect after successful execution and failed recognition |
| --- | --- |
| Enemy appearance | Selected observer's next direct attack against the caster loses 15 accuracy points. Strongest accuracy penalty applies; no stacking with Veil/dust. |
| Ally appearance | Selected observer's next direct attack aimed at the chosen squadmate goes to the disguised caster. The caster risks real damage. Player selection authorizes this squad diversion. |

Base cost 4, cooldown two subsequent own turns. Select a living visible appearance and one living enemy observer using compact existing command-panel controls. Default is the first visible enemy; selection alone spends nothing. Preview names the observer, model, risk and recognition chance. Original portraits remain identified correctly; a Disguise badge names the imitated appearance rather than replacing actor identity or copying the model's combat stats/art data.

Recognition: chance to fool = 55 + 0.5 × (caster Control − observer Perception) + 0.15 × (Transformation proficiency − 50) − 15 × prior exposure, bounded 10–85%. Execution reliability remains separate. Each completed cast records exposure for this caster/model on this observer, up to three. Repeated reads, menu browsing and reload never reroll. New encounters reset recognition. No Release requirement: this is physical appearance deception, not an implanted Genjutsu condition.

Disguise expires at start of next own turn, on actual damage (including Burn/Poison), after its qualifying attack attempt, or when taking another action. Area attacks bypass deception. An attack redirected to the caster then resolves their own Clone, hit roll, Guard and Substitution normally; a miss still consumes the diversion. No extra action, allegiance change, credentials or bloodline. Failed recognition is saved, as is successful recognition. If multiple allies imitate one model, the first eligible caster in combatant order receives the one attack; no recursive redirection.

Queued casts keep their committed appearance/observer choices. If either is no longer valid at resolution, no disguise is created; already-reserved casting resources are not refunded. Checkpoint migration 52 updates existing definitions and restores Transformation to older Genin action lists only if their saved known-technique list contains it. Inventory, raw attributes, HP/chakra, progress and gauge remain intact.

## Validation

149 canonical local gameplay tests pass, including seven focused disguise tests: free persistent settings, cast cost and exposure, recognition failure, observer/area limits, real ally diversion before Clone/Substitution, damage/expiry and save migration. Current source passes all 149 CI tests, loot calibration, production build and Transformation browser checks at 1440/768/390. The full workflow has since completed successfully, including the later Genjutsu/Academy/mission stages. The preceding v51 full workflow 35775095357 completed successfully.

## Next

1. Actual two-target Shuriken Fan with displayed targets and real ammunition.
2. Nao's gradual herb-technique learning and prepared herb supplies, preserving peaceful paths and report deduplication.
3. Dedicated phone battlefield layout pass and multi-mission human balance playtesting.

Keep PR #38 draft and unmerged. Preserve existing supplies, persistence, art and simple training menus.

Source: `1066e2d0db13943f4f5afc808d6c5a4bb32247b1`. [Current CI run](https://github.com/slickgame/dawn-village/actions/runs/35783130082). [Drive copy](https://drive.google.com/file/d/1IOLx_J4qk4mPnTDM75-ucgEJPv7I_TQk/view).

The first browser attempt used the wrong discipline tab. The corrected test selects Special, the existing Academy category; no gameplay change was needed for that correction.

The corrected browser stage passed on 7b1681d3. A follow-up adds focused settings captures because full-page phone screenshots initially showed the battlefield above the internal command scroll. Gameplay code is unchanged by the capture follow-up.

## Actual-game visual review

Reviewed [desktop battle](visual-review-v52/ally-disguise-1440.webp), [tablet](visual-review-v52/enemy-disguise-768.webp), [phone battle](visual-review-v52/ally-disguise-390.webp), [desktop selectors](visual-review-v52/ally-settings-1440.webp), [phone ally diversion](visual-review-v52/ally-settings-390.webp) and [phone enemy disguise](visual-review-v52/enemy-settings-390.webp). [Checks](visual-review-v52/checks.json) pass with no page/resource errors. Current-source artifact: 10719540634.

Actual selector captures show the appearance and observer names, recognition chance, who risks receiving damage, area bypass and expiry. Both dropdowns and their text fit the phone width; the command panel scrolls and confirmation remains reachable. The navy/cream/gold treatment follows the approved [participant-picker reference](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view), which is a style reference rather than approval of the combat layout. The battlefield remains crowded on phones. These are actual-game controls with original art; no claim of complete combat visual polish or appearance-swapping sprite animation.
