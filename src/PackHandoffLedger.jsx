import React from 'react';
import './pack-handoff-ledger.css';

export function PackHandoffLedger({offer, record, selected}) {
  const data = record || offer;
  if (!data) return null;
  const moved = record?.moved ?? (selected === 'accept' ? data.quantity : selected === 'share' ? 1 : 0);
  const deciding = !record && selected === 'ask';
  const showChange = Boolean(moved);
  const title = record ? 'Recorded pack handoff' : 'Pack handoff forecast';
  const rows = [
    {name:data.carrierName, role:'Carrier', before:data.carrierLoad, capacity:data.carrierCapacity,
      after:record?.carrierAfter ?? data.carrierLoad - moved},
    {name:data.helperName, role:'Helper', before:data.helperLoad, capacity:data.helperCapacity,
      after:record?.helperAfter ?? data.helperLoad + moved},
  ];
  const summary = deciding ? 'The carrier can pass over one ration or keep both.'
    : showChange ? data.itemLabel + ' ×' + moved + (record ? ' moved to ' : ' would move to ') + data.helperName + '’s pack.'
    : record || selected ? 'No items move.'
    : data.itemLabel + ' ×' + data.quantity + ' available to hand over.';
  return <section className="pack-handoff-ledger" aria-label={title}>
    <h3>{title}</h3>
    {record?.stage != null && <p className="pack-handoff-stage">Stage {record.stage} · Between Squadmates</p>}
    <dl>
      {rows.map(row => <div key={row.role}>
        <dt><small>{row.role}</small><span>{row.name}</span></dt>
        <dd>{row.before}{showChange && <> <span className="pack-handoff-arrow">→</span> <strong>{row.after}</strong></>} <span> / {row.capacity} slots</span></dd>
      </div>)}
    </dl>
    <p className="pack-handoff-summary" aria-live={record ? undefined : 'polite'}>{summary}</p>
  </section>;
}

export function FiledPackHandoff({report}) {
  return <PackHandoffLedger record={report?.routeMap?.packHandoff}/>;
}
