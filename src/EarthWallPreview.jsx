import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { makeEarthWallPractice } from './earthWallPractice.js';

function EarthWallGuide({ chokePoint, durability }) {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>{durability ? 'Earth Wall · Durability drill' : chokePoint ? 'Earth Wall · Bridge choke-point drill' : 'Earth Wall · Reed Islet prototype'}</strong>
      {durability ? <>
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
      </>}
      <p>Reset Practice restores the opening. Campaign saves, supplies, and rewards are not changed.</p>
    </div>
  </details>;
}

export default function EarthWallPreview() {
  const scenario = new URLSearchParams(window.location.search).get('scenario');
  const chokePoint = scenario === 'choke-point';
  const durability = scenario === 'durability';
  const [revision, setRevision] = useState(0);
  const { run, battle } = useMemo(() => makeEarthWallPractice({ scenario }), [revision, scenario]);
  return <div className="earth-wall-preview" data-earth-wall-preview="" data-earth-wall-choke={chokePoint || undefined}
    data-earth-wall-durability={durability || undefined}>
    <CombatSandbox key={revision} run={run} initialCheckpoint={{ battle }} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <EarthWallGuide chokePoint={chokePoint} durability={durability} /> }} />
  </div>;
}
