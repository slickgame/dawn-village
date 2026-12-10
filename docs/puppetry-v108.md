# Puppetry foundations, D/C commands and Medical delivery — v108

**Two foundations + six paid D/C choices are implemented. Five B/A choices remain open.** Core expansion remains30/30; the full creator checklist is not complete. PR38 stays draft/unmerged, and no UI redesign is implemented.

Live source: workbook Puppetry Simple Pool and Creator Expansion Rules, read October7,2026; complete rows preserved in `puppetry-source-v108.json`. Canonical direct-hit profile read Scaling Rules rows25–26. The authored v94 pool itself is a working specification, not locked balance. Workbook numbers are unchanged.

| Technique | Rank / TP | Chakra | Numeric signs | CD | Effect |
|---|---|---:|---:|---:|---|
| Puppet Deployment | D /0 |4|2|0|Deploy owned intact puppet; one owner action |
| Puppet Strike | E /0 |0|0|0|Power12, accuracy88, puppet contact |
| Threaded Step | D /1 |3|1|1|One adjacent puppet band; owner stays |
| Puppet Brace | D /1 |4|1|2|20% direct physical reduction, two subsequent owner turns |
| Hooking Arm | D /1 |3|1|1|Power8, accuracy90; positive hit enables45% base Slow10% for one target turn |
| Needle Chamber | C /2 |5|2|2|Three packed senbon; totalPower20, accuracy86 per needle |
| Pincer Assault | C /2 |6|2|2|Two contact hits; totalPower26, accuracy88 per hit |
| Field Rigging | C /2 |4|2|3|One packed Repair Kit; +20 intact Integrity, cap50 |

Recall Puppet is a zero-Chakra owner main action paired with Deployment, not another paid purchase. All six paid moves cost9 TP/six purchases together. Existing14 TP/seven-purchase limits and D1/C2/B3/A5 are unchanged.

## Creator and chassis

Puppetry is a Primary Specialty, separate from the unchanged three discipline choices. Newly finalized Puppetry characters receive one dedicated `puppetEquipment` chassis slot, Deployment and Strike. Starting Puppetry70 is an explicit working calibration matching other trained specialty baselines; source minimum20/35 applies. Existing characters/saves gain neither a puppet nor new moves automatically. No second puppet, human puppet, ammunition, toxins or repair kits are granted.

Field Training Puppet has50 Integrity, no Chakra pool/armor/independent timeline. Active equipment appears as a targetable construct in the friendly band, with an Integrity meter and a clearly provisional letter token (no approved character art replaced). Puppet commands stay on the owner's menu. Original anime background and LFS assets remain unchanged. Creator technique detail previews use isolated synthetic puppet state only; preview supplies are never awarded to a campaign.

Deployment spends4 Chakra and the owner's action. Each subsequent owner-turn start charges2 Chakra exactly once using a saved owner-turn token. Recall preserves Integrity/cooldowns. Owner incapacity, insufficient upkeep, break or battle end removes the active construct and cancels pending puppet commands. Loss of control prevents redeployment for the rest of that battle. Broken equipment cannot be repaired in combat.

Integrity is synchronized into owner equipment, combat checkpoints, ending-state reports, mission resources and postcombat progression. Next encounters begin undeployed at the saved Integrity. Coatings do not survive recall/battle end. Source-dependent B/A defenses are not present yet.

## Combat

Puppet contact attacks originate from its own band. Ordinary screening/contact auto-advance applies; recovery is charged to the owner, who stays put. Bind/Anchored/blocked paths prevent approach. Threaded Step and contact approaches process existing authored boundary hazards. Working edge policy: a hazard that breaks the puppet during approach spends the owner action without initiating the attack or paying its move materials/Chakra. General mission terrain authoring remains a separate existing extension.

Damage enters the existing shared damage/defense/Guard/Barrier/Substitution pipeline using Power×(1+E(Control)/100)×(1+.004E(Puppetry)), split by the stated hit count. Owner Strength never scales it. Hit execution uses the source physical contact50/20/30 or projectile40/30/30 effective Agility/Perception/Puppetry weights and the locked5–95 canonical hit formula with .15 execution/evasion contributions. This does not reconcile older non-Puppetry hit/damage formulas, which remain tracked separately. Physical Slow resistance uses the existing physical contest with Puppetry substituted for Taijutsu. No automatic Bind or interrupt was added.

Incoming physical/chakra damage reduces Integrity. Poison/Burn/Bleed/biological regeneration, medical healing and mental Genjutsu cannot affect the construct. Puppet Brace competes with equivalent Defense Up instead of adding; ordinary distinct defenses retain shared pipeline behavior. Puppet conditions and module payloads tick against owner turns, never phantom puppet turns.

## Supplies, repairs and toxin delivery

Field materials exposes paid Puppet Repair Kits (20 ryō) and individual puppet-chamber senbon (2 ryō each). **These prices and one slot per needle are explicit working economy choices**, not source locks. They use normal stock, packing capacity, material reservation, mission consumption and returns. Needle Chamber spends three packed needles even on misses; delayed casts reserve once. The packed needle stock is distinct from the older equipped Senbon throw supply pools; generic ammo-pool unification remains open, with no duplication or transfer API introduced.

Field Rigging restores20 to an active unbroken puppet. The existing field-materials panel also offers village servicing: spend one owned kit to restore50, including broken chassis; unavailable during active assignments. No passive/free repair.

Medical coating commands now select self, an accessible same-band allied weapon carrier, or a deployed same-band puppet. The medic prepares; the recipient need not have Medical skill. Preparation consumes the medic's turn/material/cooldown and snapshots Medical effect strength. Puppet Contact and Puppet Needles keep independent payloads; preparing a new coating replaces only that module's coating. Compatible attempts reserve and spend one payload, including miss/clone/Substitution/fully absorbed hits. Multihit delivery checks once at the first positive HP hit. Incompatible ordinary-owner attacks preserve module payloads. Two-carrier-turn expiry uses owner turns for puppets. Existing self-targeting paid coating casts retain their committed shape; known action metadata is refreshed for new target selection without granting techniques.

## Verification and retained work

**328 tests:325 pass,3 previously documented baseline failures** across33 restored focused/regression test files;18 new Puppetry tests pass. The same three v107 failures remain: accuracy-team undefined toxinCoating JSON comparison, Low Feint and Kunai Feint debuff-preservation expectations. Four older v89/v10 failures remain separately tracked and were not rerun. Test results and manifest are in the release archive. CombatSandbox, JoninCreator and FieldMaterialsWorkshop JSX compile; React review checked labeled controls, hook ordering and functional state updates. No full local production build, visual campaign test or saved-campaign overwrite is claimed. Original remote tree/art must be preserved and exact-commit Vercel status checked after push.

Next Puppetry batch: **Binding Frame, Shelter Frame, Spiral Combination, Grand Needle Array, Fortress Frame**. Implement physical Bind/escape/source-break rules; nonstacking post-defense interception; source-dependent barriers; A-rank selected-band volleys and their coating exclusion. Do not mark Puppetry complete yet. Final puppet artwork/visual layout verification remains open.

Then finish remaining Sensory, Sealing, confirmed Ninja Tools, eligible B/A Summoning, canonical move reconciliation and all tracked extensions: Fire Wall/Cinder Mine, alternative prerequisites, environments, combos, Thread object/trap/maintained links and ammo unification. Verify the complete five-step creator before presenting multiple UI concepts for approval. Unconfirmed weapon families, adult-Genin intro-age bug and unrelated Actions startup failures remain tracked. No scope has been dropped.
