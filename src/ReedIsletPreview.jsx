import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { makeReedIsletPractice, makeReedShallowsPractice, reedShallowsSample } from './reedIsletPreview.js';

const sampleLabels = { random: 'Fresh roll', steady: 'Replay steady crossing', fall: 'Replay fall' };
const shallowsUrl = (sample = 'random') => `?preview=reed-islet&scenario=shallows-control${sample === 'random' ? '' : `&sample=${sample}`}`;

function ReedIsletGuide({ shallows, sample }) {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>{shallows ? 'Reed Crossing · Shallows shortcut' : 'Reed Crossing · Reed Islet'}</strong>
      {shallows ? <>
        <p>From Rin’s start at <b>H8</b>, the east-bank shortcut to <b>H3</b> takes 5 steps instead of 15 via the dry bridge. The shortcut crosses shallows at <b>H7</b> and <b>H4</b>.</p>
        <p>Try <b>Move → H5</b> to see the Control odds before crossing. Rough current at <b>G7</b> is still blocked. To start toward the safe bridge instead, move west to <b>E8</b>.</p>
        <p>A failed check stops the move in the shallows and adds <b>10 Delay</b>. If a teammate goes first, take their action, then finish Rin’s delayed action. No action is spent by the fall.</p>
        <p>{Object.entries(sampleLabels).map(([id, label], i) => <React.Fragment key={id}>
          {i > 0 && ' · '}{sample === id ? <b>{label}</b> : <a href={shallowsUrl(id)}>{label}</a>}
        </React.Fragment>)}</p>
        <p><a href="?preview=reed-islet">Return to the standard Reed Islet drill</a></p>
      </> : <>
        <p>Defeat the Reed Lookout and Toll Enforcer to clear the footbridge. Both the dry bridge and walkable shallows offer ways across.</p>
        <p>Fire fizzles against targets in the shallows. The deep channel blocks movement, and the bridge and islet stay dry.</p>
        <p><a href={shallowsUrl()}>Try the shallows shortcut playtest</a></p>
      </>}
      <p>Reset Practice restores the opening formation. No campaign save, injury, supply, or reward is changed.</p>
      <p><a href="?preview=combat&amp;scenario=lantern-run">Compare Lantern Run</a></p>
    </div>
  </details>;
}

export default function ReedIsletPreview() {
  const query = new URLSearchParams(window.location.search);
  const shallows = query.get('scenario') === 'shallows-control';
  const sample = reedShallowsSample(query.get('sample'));
  const [revision, setRevision] = useState(0);
  const { run, battle } = useMemo(() => shallows ? makeReedShallowsPractice(sample)
    : { run: makeReedIsletPractice() }, [revision, shallows, sample]);
  // Unlike campaign combat, practice passes no save, checkpoint or result callbacks.
  return <div className="reed-islet-preview" data-reed-islet-preview="" data-reed-shallows-control={shallows ? sample : undefined}>
    <CombatSandbox key={revision} run={run} initialCheckpoint={battle ? { battle } : undefined} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <ReedIsletGuide shallows={shallows} sample={sample} /> }} />
  </div>;
}
