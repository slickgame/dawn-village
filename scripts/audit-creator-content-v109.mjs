import {readFileSync,writeFileSync} from 'node:fs';
import {CREATOR_CATALOGUE,SUMMON_CALLS} from '../src/joninCreation.js';
const data=JSON.parse(readFileSync(new URL('../docs/creator-content-source-v98.json',import.meta.url),'utf8'));
const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
let text='# Jōnin creator content completion checklist — v109\n\nContent work precedes the visual UI overhaul. Do not remove, silently defer, or label an unfinished move complete to close this checklist. Later-only/S-rank rows are deliberately outside creation; the six disputed weapon families remain unconfirmed.\n\nRuntime mappings below use source IDs where available. A name match is only a candidate mapping and still requires effect/prerequisite verification. A selectable source-ID entry must also pass its combat tests.\n\n';
for(const [tab,values] of Object.entries(data.sources)){
 const rows=values.slice(1).filter(r=>r[0]&&['Yes','Conditional','Foundation'].includes(r[6]));
 text+=`## ${tab}\n\n${rows.filter(r=>r[6]!=='Foundation').length} planned paid choices; ${rows.filter(r=>r[6]==='Foundation').length} foundations.\n\n| Source | Technique | Rank | TP | Implementation state |\n|---|---|---|---:|---|\n`;
 for(const r of rows){
  const exact=CREATOR_CATALOGUE.find(t=>t.sourceId===r[0]);
  const named=CREATOR_CATALOGUE.find(t=>norm(t.label)===norm(r[1]));
  const state=exact?(exact.combatUsable&&!exact.unavailableReason?'Runtime mapped; selectable when eligible':exact.runtimeReady?'Effect tested; predecessor locked':exact.unavailableReason||'Runtime pending'):named?'Name match only — verify full source behavior':'No creator source mapping — implement/verify';
  text+=`| ${r[0]} | ${r[1]} | ${r[4]} | ${r[5]??'—'} | ${state.replaceAll('|','/')} |\n`;
 }
 text+='\n';
}
const matrix=JSON.parse(readFileSync(new URL('../docs/creator-eligibility-source-v98.json',import.meta.url),'utf8')).values;
const poolIds=new Set(Object.values(data.sources).flatMap(rows=>rows.slice(1).map(r=>r[0])));
text+='v100 completes Nerve Shock and Chain Arc prerequisite entries plus Disrupting Current and Storm Circuit. Core expansion30/30 playable after v107 adds Chakra Thread and Chakra Tether Rescue. This is not full creator completion. Legacy Spark Needle remains its existing runtime version; canonical source numerical reconciliation is still open.\n\n';
text+='Genjutsu v103 maps GEN-001–006 for creator/combat. Ambiguous auditory targets, infiltration dialogue, full sensor-confidence tiers and generic maintained techniques remain explicit integration work; see genjutsu-chains-v103.md. Runtime mapping does not close these source extensions.\n\n';
text+='Wind v104 maps NIN-410/411/413/414 for creator/combat. Deflection Current and its alternative Vacuum Pull prerequisite are live in v105. Generic airborne payload/smoke-volume reactions and direction-specific arcs remain open; see wind-defense-v105.md. Optional guard pressure, global collateral/terrain destruction, Shrapnel Cyclone/Firestorm Vortex combos and generalized movement hazards remain OPEN; see wind-content-v104.md.\n\n';
text+='Fire v106 maps NIN-111/114 through the Ember Shot prerequisite path. Fire Wall, Cinder Mine, alternative prerequisite routes, canonical Ember Shot numerical reconciliation, ignition/collateral, heated-band aftermath and global combos remain OPEN. See fire-area-v106.md.\n\n';
text+='Medical Toxins weapon delivery is live in v99. v108 adds owned puppet control and Medical contact/needle-module delivery, separate payloads and saved preparer strength. All13 authored Puppetry pool rows are live after v109:2 foundations plus11 paid choices. Array coating exclusion, saved target selection, physical Bind and source-dependent defenses are tested. Final puppet art, broader visual playtesting and ammo unification remain OPEN.\n\n';
text+='Chakra Thread/Tether v107 maps NIN-018 and PLN-NIN-703. Thread uses explicitly authored light-object interactions only. Generic mission object placement, trap payloads, inventory recovery, ongoing thread links and canonical Puppetry reconciliation remain OPEN; see chakra-thread-v107.md. Three additional baseline failures reproduce on untouched v106 in accuracy-team/contact-cover/disruption suites; retain the four older v89/v10 failures too.\n\n';
text+='Puppetry v108 adds specialty selection,50-Integrity chassis, owner-only commands,2-Chakra upkeep, paid packed needles/repair kits and persistent repairs. New numeric economy defaults and starting Puppetry70 are working choices. No free ammo/repair or automatic grants to existing saves. v109 implements Binding Frame, Shelter Frame, Spiral Combination, Grand Needle Array and Fortress Frame with all predecessor gates. Bind escape timing/formula and interception edge policies are explicitly working choices. Next: Sensory foundation and D/C detection/information chains, then the remaining source checklist. See puppetry-v109.md and preserved source snapshot.\n\n';
text+='## Canonical creator matrix — additional source IDs\n\nThese rows supplement the specialty pools. Different IDs may describe an older version of a specialty-pool move; reconcile aliases and exact effects before counting distinct purchases. Do not sum all tables blindly.\n\n| Source | Technique | Rank | Access | State |\n|---|---|---|---|---|\n';
for(const r of matrix.slice(1).filter(r=>r[0]&&['Free','Yes','Conditional'].includes(r[7])&&!poolIds.has(r[0]))){
 const exact=CREATOR_CATALOGUE.find(t=>t.sourceId===r[0]);
 const named=CREATOR_CATALOGUE.find(t=>norm(t.label)===norm(r[1]));
 text+=`| ${r[0]} | ${r[1]} | ${r[4]} | ${r[7]} | ${exact?'Source mapped — verify requirements':named?'Name match — reconcile source behavior':'Map implementation / complete prerequisite line'} |\n`;
}
text+='\n';
text+='## Summoning\n\n| Call | Rank | Contract | State |\n|---|---|---|---|\n';
for(const s of SUMMON_CALLS)text+=`| ${s.label} | ${s.rank} | ${s.contract} | ${s.unavailableReason||'Playable call/kit'} |\n`;
text+='\n## Completion gate before UI redesign\n\n- Every creator-eligible source row has an explicit implementation or a user-approved scope decision. Name matches do not prove complete gameplay.\n- Complete prerequisite chains fit legal builds within14 TP/seven paid choices; rank, affinity, specialty, equipment and material gates work.\n- Each choice displays numeric signs/casting time, chakra, damage/healing, effects, duration and cooldown.\n- Supplies, persistent summons/puppets, save/reload, interrupted casts and source-dependent effects work in combat.\n- Verify the full five-step flow on desktop and mobile without overwriting an existing campaign.\n- Present multiple UI concept art examples for user approval before implementing the redesign. Then improve hierarchy, navigation, comparison, scrolling, touch targets and final review.\n\nKnown separate blockers: four baseline failures in older v89/v10 test suites (reproduced on v102); adult Genin intro age bug; older combat formulas outside the reconciled Medical paths; unrelated GitHub Actions startup failures. None are claimed fixed here.\n';
writeFileSync(new URL('../docs/creator-content-checklist-v109.md',import.meta.url),text);
console.log('Generated complete source-row checklist, including Summoning.');
