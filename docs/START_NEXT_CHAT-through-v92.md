# Dawn Village — creator implementation v92

Continue creator implementation. Repository `slickgame/dawn-village`, branch `feature/mission-routes-v33`, PR #38 DRAFT AND UNMERGED. No merge authorized. Read the current remote head before editing; preserve newer work and the complete tree.

Read `docs/creator-implementation-v92.md` first, then `docs/jonin-creator-menu-v91.md`. Previous handoff preserved exactly at `docs/START_NEXT_CHAT-through-v91.md`; older archives remain intact.

Working: named D/C summon purchases and real knownSummonIds finalization; two free Medical foundations; nine paid Medical choices with runtime behavior; source-based pending cards; branch filters and clear invalid selections; final review equipment/reserve/contract/calls. Budget stays 14TP/seven; 100-point attribute display with unchanged 90 creation cap. Five steps and art retained.

Important limits: broad numerical Medical scaling is pending. Emergency Stabilization records finite protection at 0HP with no revival, but no critical-deterioration/death-check engine exists yet; it does not yet change post-battle injury outcomes. Exact pending Medical mechanics stay disabled. Do not present this milestone as completion of all specialties.

Next: finish those Medical gaps, then Sensory, Sealing, Ninja Tools and discipline/nature catalogue wiring using the v91 plan. Keep Puppetry, D/C Toxins and planned additional weapon families explicit on the roadmap. Do not revert to generic Scout/Guardian/Striker summon classes.

Validation: existing creator suite and nine focused v92 tests pass; JSX transforms pass. Full build blocked by missing original art in restored workspace. No browser/visual pass claimed. Do not repeatedly rerun broad summon regressions or simulations.

Planning folder: https://drive.google.com/drive/folders/1Raf7y2Mn9r-fl1gnyYsLLVXbnvwRlEkk . v92 code/notes package is saved there after commit.

Deferred: Actions startup failure (no executed steps; cause unknown) and SUM-SIM-001 canonical/reference-versus-production mismatch. Neither is a prerequisite to this creator batch.
