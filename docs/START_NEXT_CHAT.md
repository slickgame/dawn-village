# Dawn Village — v82 physical-control proposal awaits approval

Repository `slickgame/dawn-village` · branch `feature/mission-routes-v33` · PR #38 **draft and unmerged**. Read current remote head before edits and preserve the entire tree.

## New work: the numerical proposal is written

Read `docs/summon-physical-control-proposal-v82.md`, `docs/summon-physical-control-examples-v82.json` and `scripts/proposals/check-summon-physical-control-v82.mjs`. This is an explicit numerical design proposal, not another delivery layer or gameplay release.

Proposed pressure: 50% effective summon Strength + 20% effective summon Agility + 30% effective summon Taijutsu. Proposed resistance: 60% effective recipient Strength + 40% effective recipient Agility. Proposed final application: clamp(10,95,Base + 0.25*(Pressure - Resistance - applicable named resistance points) + bounded relative-size modifier + explicit control modifier - applicable disguise penalty). Size index Small/Medium/Large/Giant = 0/1/2/3; modifier = clamp(-20,20,10*(attackerIndex-targetIndex)). Proposed Bind strength is separately 70% effective Strength + 30% effective Taijutsu. Existing effective-value curve, bases/costs/durations/cooldowns/stats and tempo are preserved.

These are **PROPOSED, NOT APPROVED**. In particular, mapping Adhesive Body resistance points into the resistance score (so +15 means -3.75 percentage points before clamping) is a new explicit convention requiring approval. This does not silently replace the generic Working Grapple or locked Fuinjutsu profiles, borrow owner attributes or remove Resolve globally.

16 named standalone numerical assertion groups passed locally, zero failed. Their reproducible output contains six worked matchups, including Fresh Genin / Chunin / Jonin, synthetic larger targets and Mitsu. These are not new engine tests, CI, battle-balance evidence or screenshot review. No `src/` or workflow file was changed by v82.

## Immediate next step

Ask for/recognize the user's decision on the actual v82 numerical profile; do not redo the proposal or build another generic adapter. If approved, connect it to the existing v81 hostile-control bridge, implement the concrete eligible Protect/barrier routing, and validate normal player/enemy commands. Keep default controls gated until that integration is tested. Complete desktop/mobile targeting, confirmation, animation and reload review before retiring Hold. A response merely asking to see or discuss the proposal is not approval.

## Existing runtime and limits

v81 source `6cf1bd79a0907318c5551805eda8f37246bd8286`, focused workflow `37151975946`, had 152 passing production/bridge checks. Normal Tongue Pull, Tongue Snare and Constricting Coil remain disabled. Existing v80 Rescue Tongue, Tongue Lash, Venom Fang and Coiling Advance remain live. Hold remains a no-Chakra-recovery fallback. No changes to summon stats/resources/call costs, unlocks, art, growth or ordinary formulas.

SUM-SIM-001 remains blocked by the historical/canonical-versus-production formula/reference mismatch. Do not retune summon or enemy numbers to force a match. Yura/Roku/Rinbo kits and named AI remain separate; v81 callbacks do not implement those kits.

## Planning and history

Workbook: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit

Record the v82 proposal separately in Summoning Rebuild after the existing row 665, with a separate Battle Simulations proposal entry after v81 row 166. Do not mark canonical move rows Locked or call the proposal a successful engine battle. The full prior handoff is preserved byte-for-byte in `docs/START_NEXT_CHAT-through-v81.md`, original blob `45abe9380978f4bbab73560f09c8d6a2bb760eda`; older archives and `CONTINUE_VISUAL_REVIEW.md` remain intact. No merge is authorized.
