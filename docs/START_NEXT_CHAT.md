# Dawn Village — creator content completion, v99

Repo slickgame/dawn-village; branch feature/mission-routes-v33; PR38 stays DRAFT and UNMERGED. Preserve the full remote base tree and LFS art. No merge authorized.

User direction: finish all Jōnin creation CONTENT without cutting planned content, THEN UI improvements. When UI work begins, present concept art examples for approval BEFORE implementing the redesign. This is a hard handoff requirement, not an optional polish step.

v99 implements all eight authored Medical Toxins expansion techniques for the currently available compatible weapons: Venom Coating, Toxin Assessment, Numbing Coating, Irritant Coating, Debilitating Coating, Toxin Suppression, Concentrated Venom, Broad Antitoxin Treatment. Medical now has27 paid choices plus2 foundations in runtime. Puppet contact-module coating support is still explicitly open with the full Puppetry system. Do not label that integration finished.

Read docs/toxins-content-v99.md and docs/creator-content-checklist-v99.md. Regenerate the latter using scripts/audit-creator-content-v99.mjs, which retains immutable v98 source snapshots. The complete source-row checklist includes Medical, Puppetry, Sensory, Sealing, confirmed Tools, core expansion and Summoning. Name matches are not proof of correct effects. Core expansion remains16/30 live. Missing prerequisite chains, full Puppetry, remaining specialty pools and eligible B/A Summoning are still CONTENT work; none were dropped.

Toxin preparation materials are distinct from existing Poison Dose. Workshop prices15/30/20 ryō are documented working balance values, not alleged locked source rules. No free supplies. Pack via the normal mission preparation flow. New moves are not granted automatically to existing saves. New Poison tiers tick at target-turn END to match the existing poison lifecycle. Linked riders are nested in the poison instance to preserve unrelated statuses. Suppression snapshots a poison revision, pauses its duration and riders, does not block a newly applied poison. Antitoxin-resistant bespoke poison bypasses treatment/protection.

Full source workbook: https://docs.google.com/spreadsheets/d/1GGhfbDhGUc7GDM_yEaE5FJYZsGfOtkZhPOpxJilsWe0/edit . Drive planning folder1Raf7y2Mn9r-fl1gnyYsLLVXbnvwRlEkk. Release archives/checklists are saved there; source workbook numerical rules are unchanged.

Playtest https://dawn-village-playtest.vercel.app/ ; feature branch auto-deploys. Verify exact-head Vercel status. Original LFS assets absent in local restoration; do not replace them. No fresh live campaign/browser test: automatic review previously rejected Create new assignment because it could replace a save; do not bypass. Known separate limitations remain: unrelated GitHub Actions startup failures, adult Genin intro age12–14 bug, older non-Medical combat formulas. 177 focused/regression tests and two edited JSX compilation checks pass for v99.

Preserve five-step creator,14 TP/seven purchases,numeric signs,styles defined through play,background/art. Six disputed weapon families remain UNCONFIRMED: Nunchaku,Tonfa,Dagger,Claws,Bow,Crossbow. The next content batches are remaining core prerequisite/effect chains, full Puppetry including coating delivery, then full checklist closure. UI concept approval follows content verification.
