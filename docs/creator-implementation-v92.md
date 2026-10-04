# Jōnin creator implementation v92

2026-10-04. Implements the immediate v91 creator batch on `feature/mission-routes-v33`; PR #38 stays draft and unmerged. Base: `1454c9d798cbe117b17bf519eeeaf100935f287a`. This is a partial creator milestone, not completion of every specialty.

## Working changes

- The five-step creator, approved background and character art are retained. Attributes display on the 100-point scale; existing 60 baseline / 90 creation cap / 140 allocation formula is unchanged.
- 14 TP, seven paid picks; D1/C2/B3/A5. Foundations are free and excluded from the paid count. No S purchases.
- One free Summoning contract; ten implemented D/C named calls purchasable within the selected family. Mito/Gamae, Nagi/Seki, Mitsu/Yura, Kobu/Roku, Maro/Rinbo. Call cost/sign counts come from the existing summon runtime. Finalization saves `jonin.knownSummonIds`, which the existing mission initializer consumes. No auto-deployment, extra slots, or creature attacks granted to the Jōnin.
- Intended B/A summons remain visible but disabled until their kits exist. Uru, Sairen, Miyo, Hakuzen, Sengo and Daigoro remain later/restricted.
- Medical includes Healing Palm and Emergency Stabilization for zero TP. Nine paid Medical entries are connected: Burn Treatment, Nerve Release, Clear Sight, Chakra Stimulus, Restorative Palm, Adrenal Push, Cellular Mend, Combat Stimulant and Purifying Pulse. No extra free paid picks or mandatory Medical purchases.
- All Eligible / Primary / Secondary / Nature / Specialty browsing, optional branch filters, purchased list with explicit invalid-selection reasons, separate later/restricted/pending section. Changes to nature, specialty, equipment and contract retain selections for resolution.
- Review separates foundations, paid TP, equipped/reserve gear, free contract and learned calls. Names open details with rank, Chakra, numerical signs, cooldown, targets, effects and prerequisites.
- Nature A requires Primary Ninjutsu; Nature B requires Primary/Secondary Ninjutsu. Secondary discipline A remains blocked. Specialty A is no longer rejected by a blanket Primary-channel requirement, but source-specific prerequisites/readiness still apply.
- Generalist remains two D/C Flex entries, max four TP within normal limits. Medical rows explicitly requiring Medical Arts cannot bypass that via Generalist. Equipment-gated purchases require matching equipped starter gear, not merely reserve ownership.

## Medical source reconciliation and limits

Source: `02 - Jutsu & Moves Database`, spreadsheet `1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0`, `Medical Simple Pool!A1:T28`, read 2026-10-04, plus repository v91 menu and Medical framework. `medicalCatalogue.js` preserves source IDs, branches, prerequisites and planned pending rows.

Existing Healing Palm now has source cooldown 1, three signs, base 20, and 80% final combat self-healing. The three approved D cures retain their identities and use one sign, cost 5, cooldown 1. Legacy unrelated Medical actions remain in the runtime for old saves but are no longer misrepresented as the v91 creator pool. No unrelated move was renamed.

Restorative Palm requires Healing Palm; Cellular Mend requires Restorative Palm and removes one physical Damage Down / Defense Down / Slow. Stimulus/Adrenal advance the target gauge immediately by 15/25 points, not a speed buff. Combat Stimulant applies Damage +15% and Speed +20% for two recipient turns. Purifying Pulse removes non-illusion Poison and Burn. Medical Touch currently requires the same formation band; ordinary healing rejects 0 HP.

Emergency Stabilization accepts a same-band incapacitated non-summon ally, costs five Chakra/two signs, leaves HP at zero, adds no action access, and records a once-per-critical-episode finite protection window. Since KO actors have no active turns, the window is three nominal target-turn durations using existing gauge speed. The guard resets after consciousness is restored by another mechanic. This actor state survives existing battle JSON checkpoints. **The game has no automatic critical-deterioration/death-check pipeline yet. The window and query are implemented, but no claim is made that injury, extraction or death outcomes are now calculated differently.** The details panel states this limit. A future critical pipeline must consume `criticalDeteriorationPaused` and reconcile nominal versus scheduled KO turns.

Healing currently uses source base values plus existing poison reduction and the 80% self modifier. Numerical broad Medical proficiency and the proposed potency formula are not connected; no new floor/cap was invented. Source A entries requiring Medical 65+ stay disabled. Nerve Tap/Precision Palm require Medical + Taijutsu35; Chakra Scalpel requires45; they remain visibly pending rather than using unrelated legacy damage/status behavior. Regenerative Surge preserves its Cellular Mend prerequisite but stays disabled until its exact regeneration behavior exists.

Other pending Medical entries: Pain Suppression, Field Extraction, Trauma Guard, Triage Pulse, Recovery Wave and Battle Stimulant. Later entries retain their acquisition restrictions. Pending choices cannot consume TP or finalize into dead actions.

## Validation

- `node scripts/test-jonin-creation.mjs`: passed. Updated the old Generalist test to two eligible Genjutsu entries; Medical-specific training is no longer silently bypassed.
- `node --test scripts/test-creator-v92.mjs`: nine focused tests passed. Covers all ten summon calls, contract changes, pending/restricted blocks, budget and prerequisites, equipped/reserve distinction, Medical signs/effects, finite non-reviving stabilization, and player-timeline KO targeting.
- Finalized records were JSON-round-tripped and passed through the same `ensureIntegratedRun` hydration used by current `AppM2.jsx`. Actual `completeCreator` retains the entire finalized Jōnin, initializes reserve stock, hydrates, then serializes the run. No legacy App.jsx flow was substituted.
- Both changed JSX components passed the installed Rolldown transform.
- `npm run build`: blocked by missing original art imports in this restored workspace (including Jōnin reference and Training Plan assets). No full build, browser screenshot or visual approval claimed. Original remote art/tree is preserved in the commit.
- No summon simulations, tactical AI expansion, exhaustive regressions or Actions investigation performed. Actions startup failure remains unresolved and deferred. SUM-SIM-001 remains blocked.

## Next batch

Finish Medical numerical proficiency and exact remaining mechanics, especially Combat Medicine and critical-state integration, before enabling their cards. Then connect Sensory (Basic Chakra Sense/Analyze and distinct detection/reveal/callout behavior), Sealing pools and prerequisites, Ninja Tools/fieldcraft/arsenal-scroll lines, and remaining discipline/nature live-ID aliases. Preserve the visible roadmap gaps: Puppetry starter/control/repertoire, fuller D/C Toxins, and Nunchaku/Tonfa/Dagger/Claws/Bow/Crossbow. No automatic merge or CI investigation is authorized by this checkpoint.
