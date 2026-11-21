import React, { useEffect, useRef, useState } from 'react';
import {
  CURRENT_READING_COST, currentReadingAssignment, currentReadingChangeReason,
  currentReadingRoster, learnCurrentReading, prepareCurrentReading
} from './currentReading.js';
import { ferryEscort, reedCrossingSurvey } from './missionGeneration.js';
import './map-room.css';

const art = name => `${import.meta.env.BASE_URL}images/${name}`;

export default function MapRoom({ run, onChange, onClose, onBriefing, battlePending = false }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState('');
  const map = run.missions?.reedCrossingMap;
  const verified = map?.status === 'surveyed';
  const completed = run.missions?.ferryEscortRecord;
  const contract = map ? ferryEscort(run) : reedCrossingSurvey(run);
  const roster = currentReadingRoster(run);
  const assigned = currentReadingAssignment(run);
  const learner = roster.find(row => row.id === selectedId && row.available) ??
    roster.find(row => row.assigned && row.available) ?? roster.find(row => row.available);
  const blocked = currentReadingChangeReason(run, { battlePending });

  useEffect(() => {
    const panel = dialog.current;
    const opener = document.activeElement;
    panel.showModal();
    closeButton.current?.focus();
    return () => {
      panel.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  function apply(result) {
    setNotice(result.ok ? result.message : result.reason);
    if (result.ok) onChange(result.run);
  }

  return <dialog className="dv-map-room" ref={dialog} aria-labelledby="dv-map-room-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="dv-map-room-header">
      <div>
        <p>Dawn Village</p>
        <h1 id="dv-map-room-title">Tomoe’s Map Room</h1>
      </div>
      <span>Day {run.day || 1}</span>
      <button type="button" ref={closeButton} onClick={onClose}>Back to village</button>
    </header>
    <div className="dv-map-room-content">
      <figure className="dv-map-room-scene">
        <img src={art('tomoe-map-room-v206.webp')} alt="River chart spread across a lantern-lit cartography table" />
        <figcaption>
          <p className="dv-map-room-speaker">Tomoe <span>Village cartographer</span></p>
          <p>{map
            ? 'This is the copy that goes to the ferry. I leave the flood marks on it so the next squad can see where the river used to be.'
            : 'The river moved its banks in the flood. Bring me a route someone carrying a full basket can follow, and I’ll draw it here.'}</p>
        </figcaption>
      </figure>
      <aside className="dv-map-room-desk" aria-label="Charts and field preparation">
        <section className="dv-map-room-card">
          <h2>Reed Crossing chart</h2>
          {map ? <>
            <p className="dv-map-room-record">{verified ? 'Verified waterline' : 'High-bank detour'} · Filed day {map.filedDay}</p>
            <p>{verified ? 'The escort can follow the surveyed waterline to the landing.' : 'The escort will keep to the high bank above the damaged approach.'}</p>
          </> : <>
            <p>The crossing is waiting for a filed survey.</p>
            {contract && <button type="button" className="dv-map-room-primary" onClick={() => onBriefing(contract.id)}>View survey briefing</button>}
          </>}
        </section>
        {map && <section className="dv-map-room-card">
          <h2>Current Reading</h2>
          <p>Read the water and ground ahead. The prepared caster can spend {CURRENT_READING_COST} Chakra to scout the ferry approach and give the squad advance warning.</p>
          <p className="dv-map-room-record">{assigned ? `Prepared by ${assigned.actorName}` : 'No caster prepared'}</p>
          <label htmlFor="dv-map-room-learner">Squad member</label>
          <select id="dv-map-room-learner" value={learner?.id ?? ''} disabled={!learner || !!blocked}
            onChange={event => setSelectedId(event.target.value)}>
            {!learner && <option value="">No available members</option>}
            {roster.map(row => <option key={row.id} value={row.id} disabled={!row.available}>
              {row.name}{row.learned ? ' · Learned' : ''}{!row.available ? ' · Unavailable' : ''}
            </option>)}
          </select>
          {learner && <div className="dv-map-room-actions">
            {!learner.learned ? <button type="button" disabled={!!blocked} className="dv-map-room-primary"
              onClick={() => apply(learnCurrentReading(run, learner.id, { battlePending }))}>Train Current Reading · 1 day</button>
              : learner.id !== assigned?.actorId ? <button type="button" disabled={!!blocked} className="dv-map-room-primary"
                onClick={() => apply(prepareCurrentReading(run, learner.id, { battlePending }))}>Prepare Current Reading</button>
                : <button type="button" disabled={!!blocked}
                  onClick={() => apply(prepareCurrentReading(run, null, { battlePending }))}>Clear prepared caster</button>}
          </div>}
          {blocked && <p>{blocked}</p>}
          <p className="dv-map-room-notice" role="status">{notice}</p>
        </section>}
        {map && <section className="dv-map-room-card dv-map-room-ferry">
          <h2>Ferry at First Light</h2>
          <p className="dv-map-room-speaker">Mina Sazanami <span>Ferry keeper</span></p>
          <p>{completed ? 'The first boat is across. Tomorrow the families won’t have to wait for a shinobi squad.'
            : 'I can judge the river. I need someone to watch the bank while I bring the families to the boat.'}</p>
          {completed ? <p className="dv-map-room-record">Escort filed day {completed.filedDay}</p>
            : contract && <button type="button" className="dv-map-room-primary" onClick={() => onBriefing(contract.id)}>View ferry briefing</button>}
        </section>}
      </aside>
    </div>
  </dialog>;
}
