import React, { useMemo, useState } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import {
  makeReedBridgeCoverPractice, makeReedIsletPractice, makeReedShallowsPractice, reedBridgeCoverSetup, reedShallowsSample, reedShallowsUnit
} from './reedIsletPreview.js';

const sampleLabels = { random: 'Fresh roll', steady: 'Replay steady crossing', fall: 'Replay fall', compare: 'Replay roll of 80' };
const shallowsUrl = (sample = 'random', unit = 'rin') => `?preview=reed-islet&scenario=shallows-control${unit === 'genin' ? '&unit=genin' : ''}${sample === 'random' ? '' : `&sample=${sample}`}`;
const bridgeUrl = (setup = 'approach', cover = 'mantlets') => `?preview=reed-islet&scenario=bridge-cover&setup=${setup}${cover === 'stock' ? '&cover=stock' : ''}`;

function BridgeCoverGuide({ setup, cover, pilot }) {
  const contact = setup === 'contact';
  const stock = cover === 'stock';
  return <>
    {contact
      ? <p>Rin starts on <b>C6</b>, with the squad close behind. Hold position to see which lines the poachers use, or move and try a different angle.</p>
      : <p><b>{pilot.name}</b> starts on <b>F8</b>. The bridge mouth at <b>C8</b> and the shallows at <b>H7</b> are both three steps away. Advance together, take the flank, or split the squad as you see fit.</p>}
    <p>{stock ? 'This is the same opening without mantlets.' : <>The timber mantlets at <b>B5</b> and <b>D6</b> catch some shots from either side. They can block your own fire, too. The deck stays open and a destroyed mantlet leaves blocked rough water.</>}</p>
    <p>Shallows still check Control. A fall stops movement and adds <b>10 Delay</b> without spending the action. Rough water stays blocked.</p>
    <p>{contact ? <a href={bridgeUrl('approach', cover)}>Start on the bank</a> : <a href={bridgeUrl('contact', cover)}>Start under fire on the bridge</a>}
      {' · '}<a href={bridgeUrl(setup, stock ? 'mantlets' : 'stock')}>{stock ? 'Try timber mantlets' : 'Compare without mantlets'}</a>
      {' · '}<a href="?preview=reed-islet">Standard Reed Islet drill</a></p>
  </>;
}

function ReedIsletGuide({ shallows, bridge, sample, unit, pilot, setup, cover }) {
  return <details className="hud-practice-hint">
    <summary>Practice Guide</summary>
    <div>
      <strong>{bridge ? 'Reed Crossing · Bridge cover' : shallows ? 'Reed Crossing · Shallows shortcut' : 'Reed Crossing · Reed Islet'}</strong>
      {bridge ? <BridgeCoverGuide setup={setup} cover={cover} pilot={pilot}/> : shallows ? <>
        <p><b>{pilot.name}</b> starts at <b>H8</b> with <b>{pilot.stats.Control} Control</b>. To reach <b>H3</b>, take the 5-step shortcut through the shallows at H7 and H4, or the 15-step dry bridge route. Those distances assume neither route is blocked by a fighter.</p>
        <p>Try <b>Move → H5</b> to see the Control odds before crossing. Rough current at <b>G7</b> is still blocked. To start toward the safe bridge instead, move west to <b>E8</b>.</p>
        <p>A failed check stops the move in the shallows and adds <b>10 Delay</b>. If a teammate goes first, take their action, then finish {pilot.name}’s delayed action. No action is spent by the fall.</p>
        <p>{unit === 'rin' ? <b>Rin</b> : <a href={shallowsUrl(sample, 'rin')}>Test with Rin</a>}
          {' · '}{unit === 'genin' ? <b>Lower-Control Genin</b> : <a href={shallowsUrl(sample, 'genin')}>Test with a lower-Control Genin</a>}</p>
        <p>{Object.entries(sampleLabels).map(([id, label], i) => <React.Fragment key={id}>
          {i > 0 && ' · '}{sample === id ? <b>{label}</b> : <a href={shallowsUrl(id, unit)}>{label}</a>}
        </React.Fragment>)}</p>
        <p><a href="?preview=reed-islet">Return to the standard Reed Islet drill</a></p>
      </> : <>
        <p>Defeat the Reed Lookout and Toll Enforcer to clear the footbridge. Both the dry bridge and walkable shallows offer ways across.</p>
        <p>Fire fizzles against targets in the shallows. The deep channel blocks movement, and the bridge and islet stay dry.</p>
        <p><a href={shallowsUrl()}>Try the shallows shortcut playtest</a></p>
        <p><a href={bridgeUrl()}>Try the bridge cover playtest</a></p>
      </>}
      <p>Reset Practice restores the opening formation. No campaign save, injury, supply, or reward is changed.</p>
      <p><a href="?preview=combat&amp;scenario=lantern-run">Compare Lantern Run</a></p>
    </div>
  </details>;
}

export default function ReedIsletPreview() {
  const query = new URLSearchParams(window.location.search);
  const shallows = query.get('scenario') === 'shallows-control';
  const bridge = query.get('scenario') === 'bridge-cover';
  const setup = reedBridgeCoverSetup(query.get('setup'));
  const cover = query.get('cover') === 'stock' ? 'stock' : 'mantlets';
  const sample = reedShallowsSample(query.get('sample'));
  const unit = reedShallowsUnit(query.get('unit'));
  const [revision, setRevision] = useState(0);
  const { run, battle, pilot } = useMemo(() => bridge ? makeReedBridgeCoverPractice({ setup, cover })
    : shallows ? makeReedShallowsPractice(sample, unit) : { run: makeReedIsletPractice() },
    [revision, bridge, setup, cover, shallows, sample, unit]);
  // Unlike campaign combat, practice passes no save, checkpoint or result callbacks.
  return <div className="reed-islet-preview" data-reed-islet-preview="" data-reed-shallows-control={shallows ? sample : undefined}
    data-reed-shallows-unit={shallows ? unit : undefined} data-reed-shallows-pilot={shallows ? pilot?.id : undefined}
    data-reed-bridge-cover={bridge ? cover : undefined} data-reed-bridge-setup={bridge ? setup : undefined}>
    <CombatSandbox key={revision} run={run} initialCheckpoint={battle ? { battle } : undefined} onClose={() => window.location.assign(import.meta.env.BASE_URL)}
      practice={{ onReset: () => setRevision(current => current + 1), hint: <ReedIsletGuide
        bridge={bridge} setup={setup} cover={cover} shallows={shallows} sample={sample} unit={unit} pilot={pilot} /> }} />
  </div>;
}
