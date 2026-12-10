# Medical creator continuation and Vercel preparation — v93

Continues v92 on `feature/mission-routes-v33`, based on `1b9c2ff8c7ee18a101eba02dfb6da41163e6409d`. PR #38 remains draft and unmerged.

## Newly playable Medical choices

Three existing source rows are now purchasable, bringing paid Medical choices from nine to twelve. No budget, attribute formula or free-foundation rule changed.

- Pain Suppression: C / 2TP, 8 Chakra, 4 signs, cooldown2. A Medical Touch buff reduces final direct damage by 15% for two positive hits or two recipient turns. Previews do not consume it; zero damage, misses, escaped hits and damage-over-time do not spend a hit. It applies after existing direct-hit defenses/barriers and works on damaging items too. Reapplication replaces the condition rather than stacking a second multiplier.
- Field Extraction: C / 2TP, zero Chakra/signs, cooldown2. Moves the medic and another same-band ally one band toward Back, consuming the main action without extra Formation Shift recovery. Works on a 0HP ally without healing, stabilization or revival. Rejects Back, different bands, self, restraints/movement limits and blocked boundaries. Large/Giant summons are excluded until their carrying/Strength rule is authored; no arbitrary numerical Strength threshold was invented.
- Triage Pulse: B / 3TP, 14 Chakra, 5 signs, cooldown3; requires Restorative Palm. Heals conscious allies in the selected allied band for base16. Caster receives the established 80% self-heal (12 before other modifiers); existing poison reduction applies. Does not heal 0HP targets or grant cleanse/buffs.

The existing Medical source records retain their original names, branches, source IDs, costs and prerequisites. All three automatically appear in creator browsing, finalization, known techniques and saved runs. Remaining incomplete Medical cards stay disabled. Numerical Medical proficiency/potency, Combat Medicine, regeneration and critical-deterioration outcomes remain pending as documented in v92; no claim that those systems are complete.

## Vercel preparation

Added `vercel.json` for Vite/dist and SPA rewrites, plus a build-time LFS image-pointer check with a direct instruction to enable project Git LFS. See `docs/vercel-playtest-setup.md` for the concrete account/project setup. Vercel installation was confirmed after the user installed it, but deployment operations did not appear in the current session tool registry. No live URL or deployment success is claimed.

## Focused validation

- Seven new tests in `scripts/test-medical-v93.mjs` passed, including actual damage resolution, player-action KO extraction, target restrictions, two-hit/two-turn limits, Triage band scope and its prerequisite.
- Nine v92 creator integration tests passed after the changes; existing `test-jonin-creation.mjs` passed.
- Changed CombatSandbox JSX transformed successfully; Vercel JSON parsed.
- LFS preflight checked with both pointer and ordinary-image fixtures.
- Full art-backed build and Vercel browser validation remain unverified because original art is incomplete locally and Vercel deployment operations are not exposed in this session. No repeated full build, CI startup investigation, broad summon regression or simulation pass was performed. Commit CI is deliberately skipped while that work remains deferred.
