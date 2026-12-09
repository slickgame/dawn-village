import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { combatPracticeCast, makeCombatMenuPractice } from './combatMenuPractice.js';
import { makeExtractionHandoffPractice, makeExtractionLanePractice } from './extractionLanePractice.js';
import { makeHoshinoScoutingPractice } from './hoshinoScoutingPractice.js';
import { makeLanternRunPractice } from './lanternRunPractice.js';

const scoutingOn = 'scouting-sensory';
const scoutingOff = 'scouting-no-sensory';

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
  ['ally', 'Ren’s full squad profile'],
  [scoutingOn, 'Hoshino scouting with Chakra Pulse'],
  [scoutingOff, 'Hoshino scouting without Chakra Pulse'],
  ['lantern-run', 'Lantern Run: courier extraction'],
  ['extraction-lanes', 'Lantern Run: two-lane extraction'],
  ['extraction-handoff', 'Lantern Run: carrier handoff']
];

const tricksterInspection = { point: { row: 5, col: 1 }, subjectKind: 'unit' };

function ScoutingGuide({ withSensory }) {
  const other = withSensory ? scoutingOff : scoutingOn;
  return <details className="hud-practice-hint" data-scouting-practice={withSensory ? 'sensory' : 'no-sensory'}>
    <summary>Practice Guide</summary>
    <div><strong>Hoshino scouting {withSensory ? 'with' : 'without'} Chakra Pulse</strong>
      <p>Both versions start from the same Lantern Road Patrol checkpoint. Only Rin’s access to <b>Chakra Pulse: Scan</b> changes. Neither version has passive Basic Chakra Sense.</p>
      <p>On Rin’s opening turn, move from <b>B9 to B8</b> and confirm the move. {withSensory
        ? <>Select <b>Browse All → Ninjutsu → Chakra Pulse: Scan</b> and confirm. The scan spends Chakra and uses the action.</>
        : <>Select <b>Tactics → Guard</b> and confirm if no enemy is in clear attack range.</>}</p>
      <p>Compare when you can first select an enemy and when an attack has a clear line. Reset and try B9 to B6 for a direct advance. The scan uses normal detection rolls, so results can vary.</p>
      <p><a href={'?preview=combat&scenario=' + other}>Try the same checkpoint {withSensory ? 'without' : 'with'} Chakra Pulse</a> · <a href="?preview=combat">Standard practice</a></p>
      <p>Reset Practice returns to the matched opening. Nothing in this preview changes campaign saves or progression.</p>
    </div>
  </details>;
}

function LanternRunGuide() {
  return <details className="hud-practice-hint" data-lantern-practice="">
    <summary>Practice Guide</summary>
    <div><strong>Lantern Run · Courier Extraction</strong>
      <p>Reach the courier near the old roadblock and choose <b>Secure courier</b> from an adjacent tile. Escort them south to the lantern exit and choose <b>Extract courier</b>.</p>
      <p>If the carrier goes down, another shinobi can recover the courier. Guard and ordinary techniques can cover the retreat. No special kit is required.</p>
      <p>This practice uses the same encounter as the contract. Reset Practice starts over without saving injuries, supplies or rewards.</p>
      <p><a href="?preview=combat">Standard practice</a></p>
    </div>
  </details>;
}

function ExtractionLaneGuide() {
  return <details className="hud-practice-hint" data-extraction-lane-practice="">
    <summary>Practice Guide</summary>
    <div><strong>Lantern Run · Two-Lane Extraction</strong>
      <p>The courier is already secured. Get their carrier to the lantern exit and choose <b>Extract courier</b>. Enemies can still be standing.</p>
      <p><b>Breach the center.</b> Break the rock at the choke point to open a shorter route. That takes attacks and removes cover. <b>Go west.</b> Take the longer way around and leave the rock standing.</p>
      <p>If the carrier goes down, another shinobi can recover the courier. If nobody is left to carry them, the attempt fails.</p>
      <p>Reset Practice returns to the same setup. This run does not save injuries, supplies or rewards.</p>
      <p><a href="?preview=combat&amp;scenario=extraction-handoff">Test a carrier knockout</a> · <a href="?preview=combat&amp;scenario=lantern-run">Try the original Lantern Run practice</a></p>
    </div>
  </details>;
}

function ExtractionHandoffGuide() {
  return <details className="hud-practice-hint" data-extraction-handoff-practice="">
    <summary>Practice Guide</summary>
    <div><strong>Roadblock Escape · Carrier Handoff</strong>
      <p>For this drill, move wounded Rin from <b>D8</b> onto the wire snare at <b>D10</b>. Confirm the move and commit an action to trigger the knockout.</p>
      <p>On the adjacent teammate’s turn, choose <b>Recover courier</b> at D10. That spends the teammate’s action and makes them the new carrier.</p>
      <p>Try the center breach or the west detour, then use <b>Extract courier</b> at the lantern. You can leave with enemies still standing.</p>
      <p>Reset Practice restores the same opening for the other route. Nothing in this drill changes campaign saves.</p>
      <p><a href="?preview=combat&amp;scenario=extraction-lanes">Return to the normal two-lane drill</a></p>
    </div>
  </details>;
}

export default function CombatMenuPreview() {
  const [revision, setRevision] = useState(0);
  const scenario = new URLSearchParams(window.location.search).get('scenario');
  const lanternRun = scenario === 'lantern-run';
  const extractionLanes = scenario === 'extraction-lanes';
  const extractionHandoff = scenario === 'extraction-handoff';
  const withSensory = scenario === scoutingOn;
  const scouting = withSensory || scenario === scoutingOff;
  const area = scenario === 'area';
  const defenses = scenario === 'defenses';
  const reach = scenario === 'reach';
  const inspect = scenario === 'inspect';
  const findings = scenario === 'findings';
  const castArea = scenario === 'cast-area';
  const hazardInterrupt = scenario === 'interrupt-hazard';
  const blockedInterrupt = scenario === 'interrupt-cover' || hazardInterrupt;
  const interrupt = scenario === 'interrupt' || blockedInterrupt;
  const pendingCast = scenario === 'cast' || castArea;
  const ally = scenario === 'ally';
  const field = scenario === 'field' || inspect;
  const setupFindings = findings || ally || pendingCast || interrupt;
  const { run, battle, openingAim } = useMemo(() => {
    if (extractionHandoff) return makeExtractionHandoffPractice();
    if (extractionLanes) return makeExtractionLanePractice();
    if (lanternRun) return makeLanternRunPractice();
    if (scouting) return makeHoshinoScoutingPractice({ withSensory });
    return makeCombatMenuPractice({ area, defenses, reach, field, findings:setupFindings,
      castArea, interrupt, blockedInterrupt, hazardInterrupt });
  }, [extractionHandoff, extractionLanes, lanternRun, scouting, withSensory, area, defenses, reach, field, setupFindings,
    castArea, interrupt, blockedInterrupt, hazardInterrupt, revision]);
  const leader = ally && battle.combatants.find(actor => actor.side === 'ally' && actor.kind === 'jonin');
  const openingInspection = leader
    ? { point: battle.chartedBattlefield.positions[leader.id], subjectKind: 'unit', fullProfile: true }
    : inspect || findings ? tricksterInspection : null;
  const cast = !scouting && !lanternRun && !extractionLanes && !extractionHandoff && combatPracticeCast(battle);
  const reset = () => setRevision(value => value + 1);
  const exit = () => { window.location.assign(window.location.pathname); };
  const hint = extractionHandoff ? <ExtractionHandoffGuide/> : extractionLanes ? <ExtractionLaneGuide/> : lanternRun ? <LanternRunGuide/>
    : scouting ? <ScoutingGuide withSensory={withSensory}/> : <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div><strong>Combat Menu Practice</strong>
      {interrupt ? <p>Choose Range beside the pending Wind Cutter in Turn Order, then open the Interrupt forecast to check a technique from your current position. You can also preview a normal move or select an area aim yourself before opening the forecast.</p> : pendingCast ? <p>Choose Range beside the Trickster’s pending {castArea ? 'Vacuum Pull' : 'Wind Cutter'} in Turn Order to see {castArea ? 'its locked aim tile and potential area' : 'its locked target'}. On a small screen, open Full Order if the cast is farther up the timeline.</p> : ally ? <p>Ren’s squad profile is open. Return to inspection for his current field status, or close the profile to inspect another fighter.</p> : findings ? <p>Ren has analyzed the Roadside Trickster on B6 and read its Wind Cutter cast. Close and reopen the archive to review the findings. Reset Practice to see them arrive again.</p> : field ? <><p>Recover the patrol dispatch and evacuate the courier to complete both field objectives. Wind Blade starts aimed through the C6 barrier. The purse is at B9, and the A8 key opens the A9 lockbox.</p>
        <p>Inspect the enemy on B6 and open its information icon. Then leave Inspect and use Tactics → Analyze on that enemy. Reopen its information to read Ren’s findings. Ren also knows Cast Read for interruptible enemy casts.</p></> : reach
        ? <p>Ren is previewing B7 with Straight Punch aimed at B6. Choose Move and try B8 to see the same target fall out of range. Try Wind Blade, or undo to return to B9.</p>
        : <p>Try moving Ren to B7, then confirm the move and aim a technique. Undo Move brings Ren back to the starting tile before you act.</p>}
      {cast && !setupFindings && <p>Select Browse All, then Ninjutsu and {cast.label}. The purple projected cast appears before you commit. Choose a legal tile and confirm to see it become pending in the turn order.</p>}
      {defenses && <p>Wind Blade starts aimed at the guarding Bruiser on B5. Tap the Trickster on B6 to see how a Barrier changes the damage estimate.</p>}
      {area && <p>Open Browse All → Ninjutsu → Gale Front, then aim at B6 to see how Guard and Agility affect the Bruiser’s forecast.</p>}
      {!area && !defenses && !reach && !field && !setupFindings && <p>Select Wind Blade and aim at B6 from Ren’s starting tile. Straight Punch shows Out of range. Aim Wind Blade at the contact on C5 to see which barrier will take the hit.</p>}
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
