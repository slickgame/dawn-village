import React from 'react';

const gainFormat = new Intl.NumberFormat('en', { signDisplay: 'always', maximumSignificantDigits: 3 });

export default function MissionAttributeGains({ report }) {
  if (!report?.finalized || !Array.isArray(report.attributeGains)) return null;

  const byActor = new Map();
  for (const { actorId, name, attribute, gain } of report.attributeGains) {
    if (!Number.isFinite(gain) || gain <= 0) continue;
    if (!byActor.has(actorId)) byActor.set(actorId, { name, gains: [] });
    byActor.get(actorId).gains.push(`${attribute} ${gainFormat.format(gain)}`);
  }
  if (!byActor.size) return null;

  return (
    <div role="group" aria-label="Attribute gains">
      <h3>Attribute gains</h3>
      <ul>
        {[...byActor].map(([actorId, { name, gains }]) => (
          <li key={actorId}><b>{name}</b> · {gains.join(' · ')}</li>
        ))}
      </ul>
    </div>
  );
}
