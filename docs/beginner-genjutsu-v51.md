# Beginner Genjutsu: distinct roles and counters

Implements the three existing-move revisions in the accepted [Drive combat plan](https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view). Costs and chances remain provisional.

| Move | Base chakra / cooldown | Effect |
| --- | --- | --- |
| False Sound | 5 / 1 own turn | No direct damage. Base 55% resisted Accuracy Down application after delivery; −15 percentage points attack accuracy for two target turns. |
| Distracting Image | 6 / 2 | No direct damage. Base 45% resisted Off-Balance application. Creates the existing next-physical-hit opening and casting-interruption contest. Expires after one target turn or when exploited. No longer a generic damage/Defense Down attack. |
| Minor Veil | 6 / 2 | Choose one enemy observer. Base 55% resisted application of Veiled Target. Their next direct attack against this caster loses 20 accuracy points, then consumes the effect even on a miss or clone diversion. Other targets and area attacks are unaffected. Expires after two observer turns if unused. No universal Guard or damage reduction. |

The delivery hit roll remains separate from the conditional application/resistance roll. Caster Control/Genjutsu and target Resolve/Perception affect the existing contest. The preview explicitly labels the conditional chance and no-damage effect. Proficiency still affects cast reliability, costs and delivery accuracy; base table numbers are not guaranteed final costs/chances.

Every delivered attempt of one of these three illusions increases that target's resistance to the same move by 10 percentage points, including a delivered attempt that is resisted. This caps at 30 points and the usual 10–90% application bounds remain. A delivery miss or clone diversion does not increase exposure. Exposure persists through combat reload and resets with a new encounter; it does not alter raw attributes or permanent resistance. No repeat-exposure change to other techniques in this batch.

Minor Veil records the caster on the observer's condition; only that caster benefits. Multiple copies do not stack: the latest application replaces the condition. Accuracy Down, conditional Veil and existing herbal irritation use the strongest applicable penalty, not their sum. The penalty is subtracted from the ordinary bounded hit chance, so the stated 15/20-point changes are actual percentage-point reductions. Offensive items follow the same penalties and consume the applicable one-attack Veil on an attempt.

Genjutsu Release removes one illusion through its existing Control/Resolve contest. It can remove these conditions from oneself or a conscious ally. Medical cures cannot remove them. Release cannot undo an already completed interruption. Zero-damage illusion applications do not spend Guard, cause physical injury, wake Sleep through damage or trigger damage-based Substitution. Clone can still divert a direct single-target delivery.

## Learning and saves

Existing known moves stay known. Existing False Sound → Drowsy Whisper study keeps priority; Distracting Image follows it. Distracting Image → Minor Veil → Genjutsu Release supplies additional gradual paths. Every four recorded source uses grant the existing 25 learning; 100 unlocks use, not mastery. Known qualified teachers can use existing instruction, with no new training menu.

Migration 51 updates these three definitions, including original cost, power and Minor Veil's enemy targeting. Existing resources, inventory, gauge, learned progress and conditions remain intact. Already-paid legacy casts retain their committed action snapshot (including an old self-target Minor Veil). An already-active old Guard lasts as paid; it does not become a free new illusion. New casts use the revised definitions.

## Validation

All 142 canonical gameplay tests pass locally, including eight focused Genjutsu checks. They cover no damage/Guard consumption, distinct conditions, repeat resistance, higher-stat resistance, caster-specific penalties, strongest-only stacking, miss consumption, Release versus medical cures, physical follow-up, legacy paid casts and gradual learning. Existing inventory/persistence, Academy, status, mission and balance checks are included.

New original-art browser review exercises all three previews and Release at 1440/768/390. It checks resistance disclosure, enemy observer targeting, details, confirmation reachability and unchanged exposure/conditions/gauge after browsing and reload. The source build, all 142 CI tests, loot calibration and this browser stage pass at the source/run below. The wider Academy/combat/mission browser stages are still running at this handoff; this is not a claim of full current-workflow completion. The previous v50 full workflow is green.

## Next

1. Contextual Transformation: enemy disguise and risky ally impersonation, recognition checks, no copied stats or abilities. Preserve authored mission disguises.
2. Actual two-target Shuriken Fan, with per-target previews and real ammunition.
3. Nao's gradual Bitterleaf Flick learning opportunity and authored carried herb packets.
4. A dedicated pass on the crowded phone battlefield, then multi-mission human balance playtesting.

Keep PR #38 draft and unmerged. Preserve existing artwork and provisional balance.

Source: `bf1fc9d55a0ee6b03c8b75ed65f92fe58888ea71`. [Validation run](https://github.com/slickgame/dawn-village/actions/runs/35775095357). [Drive planning copy](https://drive.google.com/file/d/1xijvNRxa00II29mOXysBu3hCuLAFCipy/view).

The first browser run stopped on a test wording mismatch (expected “One enemy”; the existing UI says “Single enemy”). The assertion now checks the actual targeting label. Minor Veil prose also explicitly says its penalty applies only if the illusion takes hold.

## Actual-game visual comparison

Reviewed original-art captures at [desktop](visual-review-v51/minor-veil-1440.webp), [tablet](visual-review-v51/minor-veil-768.webp), [phone controls](visual-review-v51/minor-veil-390.webp), [phone details](visual-review-v51/veil-details-390.webp) and [False Sound](visual-review-v51/false-sound-1440.webp). [Browser checks](visual-review-v51/checks.json) pass with no page/resource errors. Artifact 10715946690 belongs to the corrected source above.

The navy panels, thin gold borders, cream headings and gold confirmation retain the approved [participant-picker visual language](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view). That reference is not a combat-layout approval. Original battlefield and character art remain intact. The status names, no-damage roles, resistance text and target restrictions are readable; phone details scroll within the panel and keep Back reachable. The command inspector scrolls for longer text. The phone battlefield remains crowded and vertically cropped while using commands; a dedicated layout pass is still needed. These captures validate this Genjutsu interaction, not full combat visual polish or human balance.
