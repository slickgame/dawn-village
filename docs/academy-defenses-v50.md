# Academy combat preparations

Implements the Clone/Substitution portion of the accepted [Drive combat revision](https://drive.google.com/file/d/1xe0iXA7V2ukix4uUAFwVXHSOktZ3MBjO/view). Working costs/cooldowns remain provisional. Existing mission Clone uses keep their separate 4-chakra behavior.

| Technique | Preparation | Limits |
| --- | --- | --- |
| Clone Technique | One nonphysical decoy, shown with the existing character artwork. A direct single-target attack selects real or clone with exactly one 50/50 roll before accuracy. If the clone is selected, remove it and apply no damage or on-hit effects to the real caster. | Base 5 chakra, cooldown 2 own turns. No independent actor, attack, inventory or experience. Replaces rather than stacks. Expires at START of the third subsequent own action opportunity. Area-marked attacks clear the decoy and resolve against the real caster. |
| Substitution | Arm one escape. Choose next damaging hit, fatal hit, or damage at least 20%, 30% or 50% of max HP. The UI shows the threshold in HP. | Base 8 chakra, cooldown 2. Expires at START of the next own opportunity. Trigger after rolled damage and Guard/cover/barrier mitigation, before HP/on-hit effects. Consume only on a qualifying hit. No damage-over-time protection, revival, status cleansing or activation refund. |

Cost and cooldown are paid on casting. Changing the choice before casting uses no action or chakra and survives reload. The armed response keeps the committed choice. Misses and clone diversion preserve Substitution. Existing Burn/Poison continue. Status-only attacks do not trigger a damage-based escape. Preparations also expire on skipped own opportunities and encounter end.

Area attacks can trigger Substitution for this character while other targets resolve normally. A future explicitly inescapable attack can carry `inescapable: true`; previews disclose that limitation. The current catalogue still has no playable multi-target player attack. The shared resolver accepts `area: true`/`AoE`; this is defense groundwork, not a claim that Shuriken Fan has become AoE. Current combination descriptions resolve as one damage roll. Future true multi-hit sequences must pass their whole sequence once through this defense resolution, not call diversion separately per component.

Trusted Protect reduction now happens before HP and the Substitution trigger. Its relationship feedback remains, without applying the old post-hit refund twice. This also avoids deciding a fatal escape using damage that trusted cover would have reduced. Offensive items share the defense path and still spend exactly one carried item on commitment.

## Save compatibility

Combat rules migration 50 updates existing technique definitions and preserves HP, chakra, items, queued actor and pending casts. It grants no technique or free preparation. Previously paid legacy Clone/Substitution Guard flags finish as their existing Guard effect; only a new cast creates the new preparation. Prepared state and selected thresholds use the normal combat checkpoint. No raw-stat, loot, inventory-accounting, mission-reward or learning changes.

## Validation

134 canonical gameplay tests pass locally, including 13 new defense checks. Tests cover the exact 50/50 boundary; decoy versus real selection; no on-hit Water/Burn effects through defenses; area bypass; fatal/threshold boundaries; Guard/cover ordering; misses; real explosive-tag consumption; start-of-own-turn expiry; choices, armed state and JSON migration. Existing inventory/persistence and field-practice checks remain included.

At source `78844b16380b8fb675505a7dc54a207172c341ae`, [run 35772035649](https://github.com/slickgame/dawn-village/actions/runs/35772035649) passes all 134 CI tests, original-art integrity, loot audit, production build and the new Academy browser stage. The wider combat/mission browser stages have also completed successfully. The entire workflow is green, including supply preparation and carried loot.

Reviewed [desktop clone](visual-review-v50/clone-1440.webp), [phone clone](visual-review-v50/clone-390.webp), [desktop settings](visual-review-v50/substitution-1440.webp), [tablet settings](visual-review-v50/substitution-768.webp), [phone settings](visual-review-v50/substitution-390.webp) and [phone details](visual-review-v50/substitution-details-390.webp). The ghost uses the original character silhouette and is not an independent selectable fighter. Selectors, threshold HP, cost and expiry warning are readable; phone Confirm is reachable. Interior panel scrolling can move the heading out of view while showing settings. The existing crowded phone battlefield is unchanged in layout.

Comparison uses the established navy/gold visual language from the approved [participant picker](https://drive.google.com/file/d/1tYkSh70zBLpMrwBWeoQ8ZYnByN4qHFX6/view). This is a style reference, not a claim of approval for the whole combat layout. [Browser assertions](visual-review-v50/checks.json) also verify that choosing settings spends no resources, explicit confirmation pays/arms the selected response, and saved settings/armed state survive reload before the next own turn.

The subsequent evidence commit changes documentation/captures only. Drive planning copy: [Academy defenses v50](https://drive.google.com/file/d/1gUAlycOe8kH4TClaqJfvyuVjymNthFH7/view).

## Next

1. Give False Sound and Distracting Image clear non-damaging illusion roles, resistance and Release counterplay. Review Minor Veil alongside them.
2. Contextual combat Transformation options from the same approved plan, keeping recognition and risky ally diversion explicit.
3. Real two-target Shuriken Fan, then Nao's gradual Bitterleaf Flick insight with authored carried materials.
4. Continue ordinary-mission balance playtests and simplify the crowded phone battlefield in a dedicated visual pass.

Keep draft PR #38 unmerged. Original Genin/Jōnin art is reused, not regenerated.
