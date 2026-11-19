import React from 'react';

const ryo = amount => `${amount.toLocaleString()} ryō`;

export default function MissionPayout({report}) {
  const {gross,squad,dawn} = report.reward;
  const found = report.foundRyo || 0;
  return <section aria-label="Mission payout">
    <h3>Contract pay</h3>
    <p>{ryo(gross)} gross · {ryo(squad)} squad share · {ryo(dawn)} to Dawn</p>
    {found>0&&<p>{ryo(found)} found in the field</p>}
    <p><b>{ryo(squad+found)}</b> {report.finalized ? 'credited to the squad wallet' : 'to the squad wallet when filed'}</p>
  </section>;
}
