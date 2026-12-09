import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { earthWallResponseSetup, makeEarthWallPractice } from './earthWallPractice.js';

const responseDrills = {
  breach: { label: 'Breach the islet exit', tile: 'H6', note: 'The wall cuts the Reed Lookout off from the islet’s only exit. Watch the wall’s HP as the squad Guards.' },
  detour: { label: 'Take the dry detour', tile: 'E8', note: 'The Toll Enforcer has room to go south around this wall. Check its HP as the Enforcer moves past it on the first turn.' },
  pressure: { label: 'Keep ranged pressure', tile: 'C8', note: 'The Toll Enforcer approaches on the bridge and can still find a clear attack on the squad without breaking the wall.' }
};

const responseUrl = (setup, stock = false) => `?preview=earth-wall&scenario=enemy-response&setup=${setup}${stock ? '&policy=stock' : ''}`;

function ResponseGuide({ setup, stock }) {
  const drill = responseDrills[setup];
  return <>
    <p>On Rin’s opening turn, choose <b>Techniques → Browse All → Ninjutsu → Earth Wall</b> and raise it at <b>{drill.tile}</b>. Have the rest of the squad use <b>Tactics → Guard</b> to watch the enemy response.</p>
    <p>{stock ? 'Original AI comparison. Try the same opening here and in the updated drill.' : drill.note} All three drills use the same untimed, 40 HP wall.</p>
    <p>{Object.entries(responseDrills).map(([id, entry], index) => <React.Fragment key={id}>
      {index > 0 && ' · '}{id === setup ? <b>{entry.label}</b> :
        <a href={responseUrl(id, stock)}>{entry.label}</a>}
    </React.Fragment>)}</p>
    <p><a href={responseUrl(setup, !stock)}>{stock ? 'Try the updated AI' : 'Compare with the original AI'}</a>
      {' · '}<a href="?preview=earth-wall">Return to terrain targeting practice</a></p>
  </>;
}

function EarthWallGuide({ chokePoint, durability, response, setup, stock }) {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>{response ? `Earth Wall · ${responseDrills[setup].label}` : durability ? 'Earth Wall · Durability drill' : chokePoint ? 'Earth Wall · Bridge choke-point drill' : 'Earth Wall · Reed Islet prototype'}</strong>
      {response ? <ResponseGuide setup={setup} stock={stock}/> : durability ? <>
        <p>On Rin’s opening turn, choose <b>Techniques → Browse All → Ninjutsu → Earth Wall</b> and raise it on the soil at <b>E8</b>. The wall starts at <b>40 HP</b> and does not expire.</p>
        <p>Have Suiren use <b>Tactics → Guard</b>. From E9, have Aiko use <b>Straight Punch</b> on the wall at <b>E8</b> to chip its HP without destroying it.</p>
        <p>Have Aya Guard. Then have Rin use <b>Kunai Throw</b> on the wall at <b>E8</b>. At zero HP it disappears, reopening the tile and the line of sight.</p>
        <p><a href="?preview=earth-wall">Return to terrain targeting practice</a></p>
      </> : chokePoint ? <>
        <p>The Toll Enforcer starts on the bridge at <b>C5</b>. Try <b>Tactics → Guard</b> on Rin’s first turn. Keep the squad in place with Guard and watch where the Enforcer ends his first turn.</p>
        <p>Reset, then choose <b>Techniques → Browse All → Earth Wall</b> and raise it on the soil at <b>C8</b>. Guard again with the rest of the squad and compare. The wall can block the crossing without stopping every ranged attack.</p>
        <p>The wall only disappears when damage brings it to zero HP. <a href="?preview=earth-wall&scenario=durability">Try the durability drill</a> or <a href="?preview=earth-wall">return to terrain targeting practice</a>.</p>
      </> : <>
        <p>On Rin’s opening turn, choose <b>Techniques → Browse All → Ninjutsu → Earth Wall</b>. Aim at an empty soil tile such as <b>E8</b> or <b>G8</b>, then confirm the cast.</p>
        <p>Compare the dry gravel at <b>H6</b>, timber bridge at <b>C7</b>, walkable shallows at <b>H7</b>, and rough current at <b>G7</b>. The technique will explain which tiles can support a wall.</p>
        <p><a href="?preview=earth-wall&scenario=choke-point">Try the bridge choke-point drill</a> or <a href="?preview=earth-wall&scenario=durability">the durability drill</a>.</p>
        <p><a href="?preview=earth-wall&scenario=enemy-response">Try the enemy response drills</a></p>
      </>}
      <p>Reset Practice restores the opening. Campaign saves, supplies, and rewards are not changed.</p>
    </div>
  </details>;
}

export default function EarthWallPreview() {
  const query = new URLSearchParams(window.location.search);
  const scenario = query.get('scenario');
  const chokePoint = scenario === 'choke-point';
  const durability = scenario === 'durability';
  const response = scenario === 'enemy-response';
  const setup = earthWallResponseSetup(query.get('setup'));
  const responsePolicy = query.get('policy') === 'stock' ? 'stock' : 'updated';
  const [revision, setRevision] = useState(0);
  const { run, battle } = useMemo(() => makeEarthWallPractice({ scenario, setup, responsePolicy }), [revision, scenario, setup, responsePolicy]);
  return <div className="earth-wall-preview" data-earth-wall-preview="" data-earth-wall-choke={chokePoint || undefined}
    data-earth-wall-durability={durability || undefined} data-earth-wall-response={response ? setup : undefined}
    data-earth-wall-response-policy={response ? responsePolicy : undefined}>
    <CombatSandbox key={revision} run={run} initialCheckpoint={{ battle }} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <EarthWallGuide
        chokePoint={chokePoint} durability={durability} response={response} setup={setup} stock={responsePolicy === 'stock'} /> }} />
  </div>;
}
