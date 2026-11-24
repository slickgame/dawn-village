import React from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import './ReviewDeployment.css';

const formatNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function ResourceBar({ label, value, max }) {
  if (!Number.isFinite(value) || value < 0 || !Number.isFinite(max) || max <= 0) return null;
  return (
    <div className="deploy-cards-resource" data-resource={label.toLowerCase()}>
      <span>{label}</span>
      <meter aria-label={label} min={0} max={max} value={Math.min(max, value)} />
      <strong>{formatNumber.format(value)}<span> / {formatNumber.format(max)}</span></strong>
    </div>
  );
}

function MemberPack({ member }) {
  const supplies = member.supplies?.filter(({ count }) => Number.isFinite(count) && count > 0) ?? [];
  const hasCapacity = Number.isFinite(member.capacity) && member.capacity >= 0;
  const hasPackCount = Number.isFinite(member.packCount) && member.packCount >= 0;
  const hasSealed = Number.isFinite(member.sealedCount) && member.sealedCount > 0;

  return (
    <div className="deploy-cards-pack">
      <span>
        Pack{hasCapacity && hasPackCount && ` · ${formatNumber.format(member.packCount)}/${formatNumber.format(member.capacity)}`}
        {hasSealed && ` · ${formatNumber.format(member.sealedCount)} sealed`}
      </span>
      {supplies.length ? (
        <ul aria-label={`${member.name}’s packed supplies`}>
          {supplies.map(({ id, label, count, sealed }) => (
            <li key={`${id}-${Boolean(sealed)}`}>
              {label} <b>×{formatNumber.format(count)}</b>{sealed && <small> · sealed</small>}
            </li>
          ))}
        </ul>
      ) : <p>No consumables</p>}
    </div>
  );
}

function FieldCellCard({ run, member, canPack }) {
  const { id, name, rank, role, status, hp, maxHp, chakra, maxChakra, weapon, tools } = member;
  return (
    <li className="deploy-cards-member" data-leader={Boolean(role)}>
      <figure className="deploy-cards-portrait">
        <FieldPortrait run={run} actorId={id} name={name} />
        {role && <figcaption>{role}</figcaption>}
      </figure>
      <div className="deploy-cards-member-copy">
        <div className="deploy-cards-member-title">
          <h3>{name}</h3>
          {rank && <span>{rank}</span>}
        </div>
        {status && <p className="deploy-cards-condition" data-fit={status === 'Fit for duty'}>{status}</p>}
        <div className="deploy-cards-resources" role="group" aria-label={`${name}’s condition`}>
          <ResourceBar label="HP" value={hp} max={maxHp} />
          <ResourceBar label="Chakra" value={chakra} max={maxChakra} />
        </div>
        <dl className="deploy-cards-kit">
          <div><dt>Weapon</dt><dd>{weapon || 'Unarmed'}</dd></div>
          <div><dt>Ready tools</dt><dd>{tools || 'None'}</dd></div>
        </dl>
        {canPack && <MemberPack member={member} />}
      </div>
    </li>
  );
}

export default function ReviewDeployment({
  run, members, packCount, canPack, departureDay, returnDate,
  ready, caution, readinessNote, onEditSquad, onEditSupplies,
}) {
  const departure = Number.isFinite(departureDay) ? `Day ${formatNumber.format(departureDay)}` : '—';
  const packed = Number.isFinite(packCount) && packCount >= 0 ? `${formatNumber.format(packCount)} packed` : '—';
  return (
    <section className="deploy-cards" aria-labelledby="preparation-step">
      <section className="deploy-cards-lineup">
        <header className="deploy-cards-lineup-head">
          <div>
            <h2 id="preparation-step">Review &amp; Deploy</h2>
            <p>{members.length} shinobi assigned</p>
          </div>
          <button type="button" onClick={onEditSquad}>Edit squad</button>
        </header>
        <ul className="deploy-cards-member-list" style={{ '--deploy-card-count': Math.max(1, members.length) }}
          aria-label="Field cell loadouts">
          {members.map(member => <FieldCellCard key={member.id} run={run} member={member} canPack={canPack} />)}
        </ul>
      </section>
      <aside className="deploy-cards-clearance" aria-labelledby="review-deploy-clearance">
        <h3 id="review-deploy-clearance">Departure</h3>
        <dl className="deploy-cards-timing">
          <div><dt>Departing</dt><dd>{departure}</dd></div>
          <div><dt>Expected return</dt><dd>{returnDate || '—'}</dd></div>
          <div><dt>Supplies</dt><dd>{canPack ? packed : 'Standard issue'}</dd></div>
        </dl>
        <div className="deploy-cards-check" data-ready={Boolean(ready)} data-caution={Boolean(caution && ready)}>
          <strong>{ready ? 'Ready to deploy' : 'Review required'}</strong>
          {readinessNote && <p>{readinessNote}</p>}
        </div>
        <button type="button" onClick={onEditSupplies}>Edit equipment &amp; supplies</button>
      </aside>
    </section>
  );
}
