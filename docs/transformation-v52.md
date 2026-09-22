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

149 canonical local gameplay tests pass, including seven focused disguise tests: free persistent settings, cast cost and exposure, recognition failure, observer/area limits, real ally diversion before Clone/Substitution, damage/expiry and save migration. Current source build and original-art desktop/tablet/phone evidence follow after CI. The preceding v51 full workflow 35775095357 completed successfully.

## Next

1. Actual two-target Shuriken Fan with displayed targets and real ammunition.
2. Nao's gradual herb-technique learning and prepared herb supplies, preserving peaceful paths and report deduplication.
3. Dedicated phone battlefield layout pass and multi-mission human balance playtesting.

Keep PR #38 draft and unmerged. Preserve existing supplies, persistence, art and simple training menus.
