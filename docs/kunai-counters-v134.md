# Kunai counters — v134

Source:live planning workbook1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0,Ninja Tools Simple Pool A22:T25,read2026-10-09. Saved source:kunai-counters-source-v134.json. Maps PLN-TOOL-034/035;Explosive Tag Kunai PLN-TOOL-032 remains OPEN.

| Move | Rank/TP | Chakra/signs/CD | Source behavior |
|---|---|---|---|
| Counter Throw | B/3 | 0/0/3 | After eligible direct physical attack is evaded or successfully deflected,spend1 Kunai to attack the attacker at Power20/Accuracy90;no recursive counters |
| Adaptive Kunai Form | A/5 | 0/0/4 | Two own turns:+10 Accuracy to Kunai attacks;first eligible direct physical attack per own-turn cycle suffers−10 Accuracy;on that miss,spend1 Kunai for Power16/Accuracy90 counter;no recursion |

Creator requires equipped Priority Kunai/Ninja Tools and Deflecting Kunai→Counter Throw→Adaptive. This chain costs9TP/three purchases. All five currently mapped Kunai moves cost12TP/five purchases. Learned predecessors serve the existing working mastery bridge;later mastery acquisition/training remain open.

Counter Throw is an automatic learned reaction,not a manually fireable attack. Manual selection rejects before spending or fallback. It triggers on a natural accuracy miss or successful Kunai deflection;fully deflected eligible physical projectiles from Deflection Current also trigger. Clone diversion and Substitution are not ordinary evasion events. Missed counters still spend ammunition and set the3-own-turn cooldown. No independent turn or turn meter movement is granted to the reactor.

Adaptive Form is activated with a main action. Its accuracy bonus applies to Kunai attacks before current accuracy caps. First eligible incoming attack consumes the saved own-cycle allowance whether it hits or misses;subsequent packets in a multi-hit sequence do not receive the10-point penalty. The first attack's Clone diversion also consumes the opportunity but never counts as an evasion/counter trigger. Two own-turn status expiry uses existing condition lifecycle. A JSON save preserves usage token,remaining duration,cooldowns and ammunition.

Both counters require a conscious,noncasting,unlocked defender with equipped Priority Kunai,one real carried Kunai,a living visible attacker,and a legal ranged formation path requiring no movement. One counter is resolved immediately through ordinary physical attack,defense,coating and knockout handling. It cannot provoke another reaction. If it incapacitates the attacker,remaining incoming packets stop. Coatings can apply once,never duplicated. No automatic grants to existing characters.

## Working policies and limitations

Adaptive's Power16 reply takes precedence over Counter Throw for the triggering miss,so one event cannot spend two Kunai/fire two replies. It does not start Counter Throw's cooldown;later eligible events may still trigger that learned move if ready. This precedence is an explicit working choice because source overlap is unspecified. Defensive eligibility excludes area,zone,elemental,automatic and counter/noReactions packets. The direct-physical classifier uses existing weapon/Taijutsu formulas;future mixed-damage packets remain open.

Normal Kunai range uses current legal ranged formation targeting plus visibility,not a new distance grid. Existing cooldown timing applies three future own-turn completions after Counter. Accuracy modifier coefficients/caps,damage scaling,mastery bridges and global defense order remain working runtime policies. Prepared Deflecting Kunai retains v133's documented timing/Power20 light cutoff. Counter Throw currently prefers its response over Staff Riposte on the same miss;existing Predicted Counter has separate legacy handling and broader cross-system reaction precedence remains tracked rather than declared globally reconciled.

Explosive Tag Kunai is NOT implemented here:source24 primary/14 up to2 same-band enemies,78 placement,one Kunai+one personally ready tag,friendly-fire and Item Force scaling still next. No blast behavior has been silently replaced with a plain throw. General ammo packing/acquisition/quality/weight,Genin/later training and all prior integration work remain OPEN.

## Verification

18 new focused tests pass;cumulative784 selected/781 pass/3 unchanged baseline failures:accuracy-team checkpoint shape,Low Feint,Kunai Feint. Four older v89/v10 failures separately tracked. Tests cover creator dependencies,manual denial,miss/deflection triggers,cooldowns,unready actors,Adaptive accuracy/cycle/expiry,reload,coating,counter KO and recursion prevention. No JSX edits/no fresh local full build. Verify exact-commit Vercel after publishing. No fresh live campaign/final visual review. Earlier automatic approval rejected Create new assignment due to save overwrite;NEVER bypass. Adult Genin18+/intro-age and unrelated Actions startup failures remain tracked.

## Next and retained scope

23 Ninja Tools rows mapped,5/6 Kunai rows,NOT full creator completion. Next:Explosive Tag Kunai and its blast/supply/friendly-fire integrations. Then remaining confirmed contact weapons/Arsenal Scroll,eligible B/A Summoning kits and canonical aliases/rows.

Keep ALL integrations:Fire Wall/Cinder Mine;alternative prerequisites/environment/combos;Thread links/objects/ammo;Sensory mission/range/confidence/clones;storage media/economy/other mission/gear/ammo;post-KO fields/special smoke contests;Ricochet geometry and attached payloads;Seal Break/Reserve/walls;prepared Dampening/upkeep/prep strain;ongoing mixed damage/older global defenses;Senbon alternate training/mastery acquisition;cross-system reaction precedence. Nothing dropped to rush UI.

Core30/30,Sensory21/21,Sealing23/23 are separate counts. Finish ALL content and five-step desktop/mobile verification before multiple UI concepts for approval BEFORE redesign. Preserve14TP/max7,D1/C2/B3/A5,no startingS,numeric signs/scrolling,no Leadership,approved anime art/full remoteLFS. Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow remain unconfirmed. PR38 DRAFT/UNMERGED;no merge/force-push. Update GitHub and Drive after each batch.
