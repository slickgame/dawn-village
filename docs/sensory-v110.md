# Sensory detection chain — v110

Implemented Basic Chakra Sense (foundation), Chakra Pulse (D1), Signature Focus (D1), Signature Pursuit (C2). Three paid choices cost4TP; Pursuit requires Focus. This is4 of21 creator-eligible Sensory pool rows, not complete Sensory or full creator content. Core expansion remains30/30. PR38 remains draft/unmerged.

Live source: Sensory Simple Pool A1:T23 in the planning workbook, read October7,2026 and preserved in sensory-source-v110.json. The snapshot includes all creator rows and the later-only Shadow Clone Relay row so none disappear from scope. Source numerical values are unchanged.

| Move | Chakra | Numeric signs | CD | Runtime |
|---|---:|---:|---:|---|
| Basic Chakra Sense |0|0|Passive|Conscious trained observer senses ordinary Nearby chakra automatically; one concealment check per squad/event; success Detected through end of target's next turn. |
| Chakra Pulse |7|3|2|Scan all Nearby enemies; automatic ordinary signatures, +20 detection points against Hidden/suppressed;2 target turns Detected. No Revealed. |
| Signature Focus |4|1|2|Detected target only; +15 target-specific detection points for2 target turns, including future concealment events and active scans. |
| Signature Pursuit |8|3|3|Detected target only; +25 tracking contest; success2 target turns squad-relative Revealed; failure preserves prior intelligence. |

New Sensory creators gain the passive foundation and working starting Sensory70. No existing character gains a technique/proficiency automatically. Analyze remains the existing Tactics/Bingo Book action, NOT falsely mapped to the authored foundation: its source cooldown/information/next-attack +10pp critical chance must be reconciled in the next tactical-relay batch. Existing Analyze records and Call the Opening dependencies are preserved. Its target validation now respects squad detection.

## Saved information and working numerical bridge

Sensor Score=.60E(Perception)+.40E(Sensory), with existing diminishing effective-value function and sensory-noise Perception penalty. **Working contest:** clamp5–95(50+.5×(Sensor Score + move bonus + active target Focus15 − concealment score − explicit concealment bonus)). Authored concealmentScore is preferred; otherwise working fallback=.60E(Control)+.40E(Sensory). This formula and starting70 are implementation choices, not locked source rules. Future suppression must author its+20 bonus and revision through this interface; the suppression move itself is not implemented here.

**Working range bridge:** existing three-band encounters are Nearby by default. Explicit outsideSensoryRange, non-Nearby sensoryDistance, squad sensoryBlockedFrom or absent chakraSignature exclude the actor. Constructs do not emit ordinary biological chakra signatures. This adds no mission-radius simulation or invented grid. World/mission observation points remain open.

Saved intel is keyed by observer squad, with target-own-turn deadlines. Ordinary passive knowledge is separate from successful concealment detection, so toggling Hidden cannot inherit an automatic successful contest. Detected/ Revealed access is shared with squadmates; current band reads update from actual formation position while a conscious in-range sensor remains. It does not mark affinity known, record Bingo Book profiles, identify clones, expose techniques or rewrite enemy stats. Full visual information masking and world-map information quality remain separate tracked work.

Each squad/target stores its last processed concealment event. Entering Hidden, activating suppression, authored concealment revisions or re-entering range trigger a check. The strongest eligible observer (including active Focus) supplies one contest; extra sensors do not multiply rolls. Unchanged concealment cannot reroll on hover, refresh, Continue, or ordinary turn passage. Explicit paid Pulse/Pursuit casts can make their own authored contest. Detection deadlines expire on the target clock without extending on reload. Losing range removes current band knowledge; stored successfully established detection lasts its authored duration.

Revealed is squad-relative: that squad can target an otherwise Hidden target and the target cannot benefit from ordinary concealment against it while active. It does not globally delete Hidden for third parties. Full Hunter/stealth Ambush Opening creation, damage bonus and break rules are still open with those source moves; do not claim those moves implemented.

## Integration

The existing creator/catalogue, action cost/cooldown, hand-sign casting and checkpoint paths are used. Focus/Pursuit revalidate detected/range eligibility before spending and at cast resolution. Pulse scans current eligible targets on resolution; it is not a selected-target attack. Direct ordinary attacks, items and Analyze now reject Hidden targets not detected by the attacking squad; formation and existing band-selection restrictions still apply. A detected enemy is not automatically within contact reach.

Committed gameplay transitions process passive events; read-only previews never draw RNG or mutate intel. Source effects do not alter health, damage, turn gauge or accuracy. Combat target details show a squad sensory band read; approved character art/background remain intact. No redesign or automatic existing-save grants.

## Verification / next

358 tests across35 restored focused/regression files:355 pass,3 known baseline failures. All12 new Sensory tests pass. CombatSandbox JSX compiles. The same accuracy-team undefined toxinCoating comparison and Low Feint/Kunai Feint preservation failures remain; four older v89/v10 failures remain separately tracked, not rerun. Exact-commit Vercel status is checked after publishing. No full local production build, live campaign test, final visual review or save overwrite is claimed.

Next meaningful batch: reconcile source Analyze and add Target Callout, Threat Read, Route Callout, Opening Call and Threat Relay through shared critical/accuracy/movement rules. Then Chakra Suppression, Blindspot Entry, Concealment Veil, B/A Sensory and mission information integrations. Keep all19 paid Sensory choices/two foundations in the checklist; only3 paid/one foundation close here.

Remaining Sealing, confirmed Ninja Tools, eligible B/A Summoning, Fire Wall/Cinder Mine, alternative prerequisites, environment/collateral, combos, Thread object/trap/maintained links, canonical aliases, ammo unification and broader creator verification are not dropped. Adult Genin intro-age bug and unrelated Actions startup failures remain. After full content completion, present multiple UI concepts for approval before redesign.
