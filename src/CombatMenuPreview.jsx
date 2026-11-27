import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { combatPracticeCast, makeCombatMenuPractice } from './combatMenuPractice.js';

const modes = [
  ['', 'Standard practice'],
  ['area', 'Area attack practice'],
  ['defenses', 'Guard and Barrier practice'],
  ['reach', 'Movement and reach practice'],
  ['field', 'Cover and field objects'],
  ['inspect', 'Sensory Seal inspection'],
  ['findings', 'Fresh Analyze and Cast Read findings'],
  ['cast', 'Pending cast range'],
  ['cast-area', 'Pending area cast'],
  ['interrupt', 'Cast interruption practice'],
  ['interrupt-cover', 'Opening a line around cover'],
  ['interrupt-hazard', 'Interrupt route and wire snare'],
  ['ally', 'Ren’s full squad profile']
];

const tricksterInspection = { point: { row: 5, col: 1 }, subjectKind: 'unit' };

export default function CombatMenuPreview() {
  const [revision, setRevision] = useState(0);
  const scenario = new URLSearchParams(window.location.search).get('scenario');
  const area = scenario === 'area';
  const defenses = scenario === 'defenses';
  const reach = scenario === 'reach';
  const inspect = scenario === 'inspect';
  const findings = scenario === 'findings';
  const castArea = scenario === 'cast-area';
  const hazardInterrupt = scenario === 'interrupt-hazard';
  const coverOrder = scenario === 'interrupt-cover';
  const blockedInterrupt = coverOrder || hazardInterrupt;
  const interrupt = scenario === 'interrupt' || blockedInterrupt;
  const pendingCast = scenario === 'cast' || castArea;
  const ally = scenario === 'ally';
  const field = scenario === 'field' || inspect;
  const setupFindings = findings || ally || pendingCast || interrupt;
  const { run, battle, openingAim } = useMemo(() => makeCombatMenuPractice({
    area, defenses, reach, field, findings:setupFindings, castArea, interrupt, blockedInterrupt, hazardInterrupt, coverOrder
  }), [area, defenses, reach, field, setupFindings, castArea, interrupt, blockedInterrupt, hazardInterrupt, coverOrder, revision]);
  const leader = ally && battle.combatants.find(actor => actor.side === 'ally' && actor.kind === 'jonin');
  const openingInspection = leader
    ? { point: battle.chartedBattlefield.positions[leader.id], subjectKind: 'unit', fullProfile: true }
    : inspect || findings ? tricksterInspection : null;
  const cast = combatPracticeCast(battle);
  const reset = () => setRevision(value => value + 1);
  const exit = () => { window.location.assign(window.location.pathname); };
  const hint = <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div><strong>Combat Menu Practice</strong>
      {interrupt ? <p>Choose Range beside pending Wind Cutter in Turn Order, then select {blockedInterrupt ? 'Wind Blade to see paths around the rock' : 'Straight Punch to find a tile within reach'}. {hazardInterrupt ? 'Compare the wire snare on B10 with the safe detour to B11.' : 'Tap a marked tile to compare before moving.'}</p> : pendingCast ? <p>Choose Range beside the Trickster’s pending {castArea ? 'Vacuum Pull' : 'Wind Cutter'} in Turn Order to see {castArea ? 'its locked aim tile and potential area' : 'its locked target'}. On a small screen, open Full Order if the cast is farther up the timeline.</p> : ally ? <p>Ren’s squad profile is open. Return to inspection for his current field status, or close the profile to inspect another fighter.</p> : findings ? <p>Ren has analyzed the Roadside Trickster on B6 and read its Wind Cutter cast. Close and reopen the archive to review the findings. Reset Practice to see them arrive again.</p> : field ? <><p>Recover the patrol dispatch and evacuate the courier to complete both field objectives. Wind Blade starts aimed through the C6 barrier. The purse is at B9, and the A8 key opens the A9 lockbox.</p>
        <p>Inspect the enemy on B6 and open its information icon. Then leave Inspect and use Tactics → Analyze on that enemy. Reopen its information to read Ren’s findings. Ren also knows Cast Read for interruptible enemy casts.</p></> : reach
        ? <p>Ren is previewing B7 with Straight Punch aimed at B6. Choose Move and try B8 to see the same target fall out of range. Try Wind Blade, or undo to return to B9.</p>
        : <p>Try moving Ren to B7, then confirm the move and aim a technique. Undo Move brings Ren back to the starting tile before you act.</p>}
      {cast && !setupFindings && <p>Select Browse All, then Ninjutsu and {cast.label}. The purple projected cast appears before you commit. Choose a legal tile and confirm to see it become pending in the turn order.</p>}
      {defenses && <p>Wind Blade starts aimed at the guarding Bruiser on B5. Tap the Trickster on B6 to see how a Barrier changes the damage estimate.</p>}
      {area && <p>Open Browse All → Ninjutsu → Gale Front, then aim at B6 to see how Guard and Agility affect the Bruiser’s forecast.</p>}
      {!area && !defenses && !reach && !field && !setupFindings && <p>Select Wind Blade and aim at B6 from Ren’s starting tile. Straight Punch shows Out of range. Aim Wind Blade at the contact on C5 to see which barrier will take the hit.</p>}
      {interrupt && <p>On a safe comparison, choose Stage this move to preview the route on the normal map. Confirm or undo there. Staging does not choose or use a technique.</p>}
      {blockedInterrupt && <p>Safe routes show their added recovery before you stage one. Each tile traveled adds 5 points to your next-turn recovery, not to the technique’s hand signs.</p>}
      {coverOrder && <p>Compare B10 and B11. The shorter route leaves the projected order alone, while the B11 detour gives Ren another turn before Aya returns. Stage either route to keep that note beside Confirm Move.</p>}
      {blockedInterrupt && <p>Undo a staged move, then choose Return to forecast to compare another opening without finding Wind Cutter again.</p>}
      <p>{modes.filter(([id]) => id !== (scenario || '')).map(([id, title], index) =>
        <React.Fragment key={id}>{index > 0 && ' · '}<a href={'?preview=combat' + (id ? '&scenario=' + id : '')}>{title}</a></React.Fragment>
      )}</p>
      <p>Favorites opens first. Star any technique in Browse All to pin it. Switching pages keeps your aim and selected technique.</p>
      <p>Reset Practice restarts this encounter, including its Favorites. Campaign saves and preferences are not read or changed.</p>
    </div>
  </details>;
  return <CombatSandbox key={revision} run={run} initialCheckpoint={{ battle }} onClose={exit}
    practice={{ onReset: reset, hint, openingAim, openingInspection }}/>;
}
