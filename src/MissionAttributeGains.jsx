import React, { useState } from 'react';
import { getGeninAsset } from './geninAssets.js';

const gainFormat = new Intl.NumberFormat('en', { signDisplay: 'always', maximumSignificantDigits: 3 });
const valueFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
const gainLabel = row => `${row.attribute} ${gainFormat.format(row.gain)}`;

function GainPortrait({ name, student }) {
  const [failed, setFailed] = useState(false);
  const art = getGeninAsset(student, 'portrait', 'neutral');
  if (art && !failed) return <img src={art} alt="" onError={() => setFailed(true)}/>;
  const initials = String(name || '').trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
  return <span className="dv193-gain-initials" aria-hidden="true">{initials}</span>;
}

export default function MissionAttributeGains({ report, mobileReceipt = false, squad = [] }) {
  if (!report?.finalized || !Array.isArray(report.attributeGains)) return null;

  const byActor = new Map();
  for (const row of report.attributeGains) {
    const { actorId, name, gain } = row;
    if (!Number.isFinite(gain) || gain <= 0) continue;
    if (!byActor.has(actorId)) byActor.set(actorId, { name, gains: [] });
    byActor.get(actorId).gains.push(row);
  }
  if (!byActor.size) return null;

  if (mobileReceipt) {
    const details = [...byActor.values()].flatMap(({ name, gains }) => gains
      .filter(({ before, after }) => Number.isFinite(before) && Number.isFinite(after))
      .map(row => ({ ...row, name })));
    return (
      <div className="dv193-receipt-gains" role="group" aria-label="Attribute gains">
        <h3>Attribute gains</h3>
        <ul>
          {[...byActor].map(([actorId, { name, gains }]) => (
            <li className="dv193-gain-row" key={actorId}>
              <GainPortrait name={name} student={squad.find(student => student.id === actorId)}/>
              <div><b>{name}</b><div className="dv193-gain-chips">
                {gains.map(row => <span key={row.attribute}>{gainLabel(row)}</span>)}
              </div></div>
            </li>
          ))}
        </ul>
        {details.length > 0 && <details>
          <summary>View gain details</summary>
          <ul>{details.map(({ actorId, name, attribute, before, after }) => (
            <li key={`${actorId}-${attribute}`}><b>{name}</b> · {attribute} {valueFormat.format(before)} → {valueFormat.format(after)}</li>
          ))}</ul>
        </details>}
      </div>
    );
  }

  return (
    <div role="group" aria-label="Attribute gains">
      <h3>Attribute gains</h3>
      <ul>
        {[...byActor].map(([actorId, { name, gains }]) => (
          <li key={actorId}><b>{name}</b> · {gains.map(gainLabel).join(' · ')}</li>
        ))}
      </ul>
    </div>
  );
}
