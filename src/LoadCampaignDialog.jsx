import React, { useState } from 'react';
import { getGeninAsset } from './geninAssets.js';
import { getJoninPortrait } from './joninAssets.js';
import './title-load.css';

const ART = `${import.meta.env.BASE_URL}images/title/dossier/`;

function DossierHeading() {
  const [unavailable, setUnavailable] = useState(false);
  return unavailable ? 'Load Game' : <img src={`${ART}heading.webp`} alt="Load Game" onError={() => setUnavailable(true)} />;
}

function Portrait({ src, name }) {
  const [failedSource, setFailedSource] = useState(null);
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
  return <div className="dvl-portrait" aria-hidden="true">
    {src && failedSource !== src ? <img src={src} alt="" onError={() => setFailedSource(src)} /> : <span>{initials}</span>}
  </div>;
}

function squadName(run) {
  return run.squadNumber ? `Squad ${run.squadNumber}` : 'Your squad';
}

function savedLocation(campaign) {
  if (campaign.screen === 'reveal') return 'Squad assignment';
  if (campaign.screen === 'training-results') return 'Training results';
  if (campaign.run.missions?.activeMission) return 'Mission in progress';
  return 'Village Overlook';
}

function DawnMark() {
  return <span className="dvl-mark" aria-hidden="true"><i /><i /><i /><i /></span>;
}

export default function LoadCampaignDialog({ Dialog, campaigns, continueCampaignId, onLoad, onClose, error }) {
  const [selectedId, setSelectedId] = useState(continueCampaignId);
  const campaign = campaigns.find(save => save.id === selectedId) || campaigns[0];
  const run = campaign?.run;
  const leader = run?.jonin?.name || 'Jōnin';

  return <Dialog title={<DossierHeading />} description="Saved on this device"
    className={`dvl-dialog${campaigns.length > 1 ? ' dvl-multiple' : ''}`} onClose={onClose}>
    <DawnMark />
    <div className="dvl-content">
      {campaigns.length > 1 && <div className="dvl-saves" role="group" aria-label="Saved campaigns">
        {campaigns.map(save => {
          const name = squadName(save.run);
          const day = save.run.day || 1;
          const owner = save.run.jonin?.name;
          const sameSquad = campaigns.filter(other => squadName(other.run) === name);
          const sameOwner = sameSquad.filter(other => other.run.jonin?.name === owner).map(other => other.id).sort();
          const file = sameOwner.length > 1 ? `File ${sameOwner.indexOf(save.id) + 1}` : null;
          const distinction = sameSquad.length > 1 ? [owner, file].filter(Boolean).join(' · ') : null;
          const label = [name, `Day ${day}`, owner, file].filter(Boolean).join(', ');
          return <button type="button" key={save.id} aria-label={label} aria-pressed={save.id === campaign?.id} onClick={() => setSelectedId(save.id)} className="dvl-plate dvl-slot">
            <strong>{name}{distinction && <span className="dvl-slot-file">{distinction}</span>}</strong><span>Day {day}</span>
          </button>;
        })}
      </div>}

      {run && <div className="dvl-save-details">
        <header className="dvl-save-meta" aria-live="polite">
          <h3 className="dvl-plate dvl-gold dvl-squad">{squadName(run)}</h3>
          <span className="dvl-location"><i aria-hidden="true" />{savedLocation(campaign)}</span>
          <span className="dvl-plate dvl-day">Day {run.day || 1}</span>
        </header>
        <div className="dvl-dossier">
          <section className="dvl-leader dvl-plate" aria-label="Squad leader">
            <Portrait src={getJoninPortrait()} name={leader} />
            <div className="dvl-leader-label"><strong>{leader}</strong><span>Jōnin leader</span></div>
          </section>
          <ul className="dvl-roster" aria-label="Saved squad roster">
            {run.squad.filter(Boolean).map((member, index) => <li key={member.id || index} className="dvl-recruit dvl-plate">
              <Portrait src={getGeninAsset(member)} name={member.name || 'Shinobi'} />
              <div className="dvl-recruit-label"><strong>{member.name || 'Shinobi'}</strong><span>{member.rank || 'Genin'}</span></div>
            </li>)}
          </ul>
          <div className="dvl-actions">
            {error && <p role="alert">{error}</p>}
            <button className="dvl-plate" type="button" onClick={onClose}>Back</button>
            <button className="dvl-plate dvl-gold" type="button" onClick={() => onLoad(campaign.id)}>Resume campaign</button>
          </div>
        </div>
      </div>}
      {!run && <div className="dvl-actions"><p role="status">{error || 'No saved campaigns.'}</p><button type="button" onClick={onClose}>Back</button></div>}
    </div>
  </Dialog>;
}
