import React from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import { KEY_TIERS, keyCount } from './fieldTreasure.js';
import './ReviewDispatchSlate.css';

const archive = '/images/ui/seal-archive/';
const paint = '/images/ui/map-first/';
const marks = '/images/mission-preparation/dispatch-marks/';
const formatNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export const DEPARTURE_LABELS = {
  ready: 'Ready to deploy',
  caution: 'Ready with cautions',
  blocked: 'Review required',
};

const paths = {
  check: 'm5 12 4 4L19 6',
  caution: 'M12 7v6m0 4h.01',
  blocked: 'm7 7 10 10M17 7 7 17',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  bag: 'M8 6c0-3 8-3 8 0m-9 1h10l3 4v8c0 2-1 2-3 2H7c-2 0-3 0-3-2v-8zm-3 6 4 2h8l4-2',
  squad: 'M9 11c-4 0-4-6 0-6s4 6 0 6zm-6 8v-3c0-4 12-4 12 0v3zm14-8c-2 0-2-5 0-5m1 7c3 0 3 2 3 5',
  flag: 'M5 21V4c4-4 8 4 14 1v10c-6 3-10-4-14-1',
  key: 'M9 14a5 5 0 1 1 3 1l-6 6-3-3 3-3 2 2m-3 2 2 2',
  seal: 'M18 19v2H6v-2m0-15h12v9l-6 5-6-5zm3 4 3 3 4-5',
};

function Glyph({ name }) {
  return <svg className="glyph" viewBox="0 0 24 24" width="20" height="20" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true"><path d={paths[name]} /></svg>;
}

function resourcesFor(member) {
  return [['HP', member.hp, member.maxHp], ['Chakra', member.chakra, member.maxChakra]]
    .filter(([, value, max]) => Number.isFinite(value) && value >= 0 && Number.isFinite(max) && max > 0);
}

function Resources({ member, hero }) {
  const resources = resourcesFor(member);
  if (!resources.length) return null;
  return <div className={hero ? 'brush hero-resources' : 'crew-resources'} aria-label={`${member.name}’s condition`}>
    {resources.map(([name, value, max], index) => <span key={name}>
      {hero && index > 0 && <i aria-hidden="true"> · </i>}{name} {formatNumber.format(value)}/{formatNumber.format(max)}
    </span>)}
  </div>;
}

function Portraits({ run, members, onEditSquad }) {
  const leader = members.find(member => member.role);
  const crew = leader ? members.filter(member => member.id !== leader.id) : members;
  return <aside className="portrait-slate" aria-label="Departure squad">
    <div className="sentry-art" aria-hidden="true">
      <div className="jade-moon" />
      {leader && <div className="slate-figure"><FieldPortrait run={run} actorId={leader.id} name={leader.name} /></div>}
      <img src={paint + 'foliage-nw.webp'} className="foreground-leaves" alt="" />
      <img src={paint + 'foliage-se.webp'} className="low-leaves" alt="" />
    </div>
    <div className="squad-edge"><button className="edit edit-squad" type="button" onClick={onEditSquad}>
      <Glyph name="squad" /> Edit Squad
    </button></div>
    <div className="slate-portrait-ink">
      <span className="eyebrow">Dispatch Slate <i aria-hidden="true">◆</i> {leader?.role ?? 'Field cell'}</span>
      <h2>{leader?.name ?? 'Leader unassigned'}</h2>
      {leader && <><p>{[leader.rank, leader.status].filter(Boolean).join(' · ')}</p><Resources member={leader} hero /></>}
      {!leader && <p>Choose an eligible field leader before departure.</p>}
      {crew.length > 0 && <ul className="crew-strip" aria-label={leader ? 'Other assigned shinobi' : 'Assigned shinobi'}>
        {crew.map(member => <li className="crew-card" key={member.id}>
          <span className="medallion"><FieldPortrait run={run} actorId={member.id} name={member.name} />
            <img className="paint-ring" src={archive + 'jade-ring.webp'} alt="" /></span>
          <b>{member.name}</b>
          <small>{[member.rank, member.status].filter(Boolean).join(' · ')}</small>
          <Resources member={member} />
        </li>)}
      </ul>}
    </div>
  </aside>;
}

function Clearance({ state, notes }) {
  return <div className="approval-status" data-level={state} role="status">
    <span className="bound-check" aria-hidden="true">
      <img src={marks + state + '.webp'} alt="" />
      <Glyph name={state === 'ready' ? 'check' : state} />
    </span>
    <div><strong>{DEPARTURE_LABELS[state]}</strong>
      {notes.length === 1 ? <small>{notes[0]}</small> : <ul>{notes.map((note, index) => <li key={index}>{note}</li>)}</ul>}
    </div>
  </div>;
}

const isCount = value => Number.isFinite(value) && value >= 0;

function Counts({ member }) {
  return isCount(member.packCount) && isCount(member.capacity)
    ? <small>{formatNumber.format(member.packCount)} / {formatNumber.format(member.capacity)} slots</small>
    : null;
}

function ItemList({ items, empty = 'No consumables' }) {
  return items.length ? <ul className="supplies">{items.map(item =>
    <li key={item.id}>{item.label} ×{formatNumber.format(item.count)}</li>)}</ul>
    : <span className="empty">{empty}</span>;
}

function Manifest({ members, canPack, onEditSupplies }) {
  const readyFor = member => member.supplies.filter(item => !item.sealed);
  const sealedCarriers = canPack ? members.map(member => ({ member, items: member.supplies.filter(item => item.sealed) }))
    .filter(carrier => carrier.items.length > 0) : [];
  const readyCount = members.reduce((sum, member) => sum + (isCount(member.packCount) ? member.packCount : 0), 0);
  const capacity = members.reduce((sum, member) => sum + (isCount(member.capacity) ? member.capacity : 0), 0);
  const sealedCount = sealedCarriers.reduce((sum, carrier) => sum + carrier.items.reduce((n, item) => n + item.count, 0), 0);
  return <section className={`dispatch-manifest${canPack ? '' : ' is-standard'}`} aria-label="Dispatch manifest">
    <header>
      <div><h3 className="brush">Field kit &amp; supplies</h3><small>
        {canPack ? `${formatNumber.format(readyCount)} / ${formatNumber.format(capacity)} ready slots used · ${formatNumber.format(sealedCount)} sealed`
          : 'Standard issue'}
      </small></div>
      <button type="button" className="edit edit-equipment" onClick={onEditSupplies}>
        <Glyph name="bag" /> Edit Equipment &amp; Supplies
      </button>
    </header>
    {members.length ? <table className="dispatch-table" aria-label="Field kit & supplies">
      <colgroup><col className="carrier-col" /><col className="kit-col" />{canPack && <col className="packs-col" />}</colgroup>
      <thead><tr className="manifest-labels"><th scope="col">Carrier</th><th scope="col">Equipped kit</th>
        {canPack && <th scope="col">Ready consumables</th>}
      </tr></thead>
      <tbody className="slate-rows">{members.map(member => <tr className="manifest-row" key={member.id}>
        <th className="manifest-carrier carrier-name" scope="row"><b>{member.name}</b>{canPack && <Counts member={member} />}</th>
        <td className="manifest-ready"><div className="weapons">
          <span>{member.weaponArt && <img src={member.weaponArt} alt="" />}<b>{member.weapon}</b></span>
          <span>{member.toolArt && <img src={member.toolArt} alt="" />}<small>{member.tools || 'No ninja tools'}</small></span>
        </div></td>
        {canPack && <td className="manifest-packs"><ItemList items={readyFor(member)}
          empty={member.sealedCount > 0 ? 'None ready' : 'No consumables'} /></td>}
      </tr>)}</tbody>
    </table> : <p className="manifest-empty">No shinobi assigned.</p>}
    {sealedCount > 0 && <section className="manifest-sealed" aria-label="Sealed supplies">
      <h4><Glyph name="seal" /> Sealed Supplies</h4>
      <ul className="sealed-carriers">{sealedCarriers.map(({ member, items }) => <li className="sealed-carrier" key={member.id}>
        <b>{member.name}</b><ItemList items={items} />
      </li>)}</ul>
    </section>}
  </section>;
}

export default function ReviewDeployment({
  run, members, packCount, canPack, departureDay, returnDate, objective, clearance,
  clearanceNotes, onEditSquad, onEditSupplies,
}) {
  const departure = Number.isFinite(departureDay) ? `Day ${formatNumber.format(departureDay)}` : 'Unavailable';
  const stockNotice = clearance === 'blocked' ? 'Resolve the departure issue before deploying.'
    : !canPack ? 'Deploy starts the mission with this squad and standard supplies.'
    : isCount(packCount) && packCount > 0
      ? `Deploy opens the mission route with this squad and ${formatNumber.format(packCount)} packed ${packCount === 1 ? 'supply' : 'supplies'}. Unpacked supplies stay in the village.`
      : 'Deploy opens the mission route with this squad. Unpacked supplies stay in the village.';
  const keys = KEY_TIERS.map(tier => [tier, keyCount(run, tier)]).filter(([, count]) => count > 0)
    .map(([tier, count]) => `${tier} ×${formatNumber.format(count)}`).join(' · ');

  return <section className="workspace slate dispatch-workspace" aria-labelledby="preparation-step">
    <Portraits run={run} members={members} onEditSquad={onEditSquad} />
    <div className="slate-work dispatch-slate">
      <header className="dispatch-title"><span className="eyebrow">Departure Clearance</span><h2 id="preparation-step">Review &amp; Deploy</h2></header>
      <div className="dispatch-brief">
        <div>
          <div className="day-ribbon">
            <span className="brief-depart"><b>{departure}</b><small>Departing</small></span>
            <span className="brief-arrow"><Glyph name="arrow" /></span>
            <span className="brief-return"><b>{returnDate || 'Unavailable'}</b><small>Expected return</small></span>
          </div>
          {objective && <p>{objective}</p>}
        </div>
        <Clearance state={clearance} notes={clearanceNotes} />
      </div>
      <Manifest members={members} canPack={canPack} onEditSupplies={onEditSupplies} />
      <div className="dispatch-note"><p><Glyph name="flag" /><span>{stockNotice}</span></p>
        <span className="key-none" aria-label={keys ? `Team keys: ${keys}` : 'No team keys'}><Glyph name="key" /> {keys || 'No team keys'}</span>
      </div>
    </div>
  </section>;
}
