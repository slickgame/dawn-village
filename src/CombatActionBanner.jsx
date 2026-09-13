import React from 'react';
import { actionReadout } from './combatReadability.js';
import { reactionAnnouncement } from './combatReactions.js';

export default function CombatActionBanner({ frame, actors, stageMessage }) {
  const readout = actionReadout(frame?.beat, actors, frame?.phase);
  if (!readout) return <div className="m4-animation-status" role="status">{stageMessage}</div>;
  const extra = ['protect', 'protective'].includes(frame.beat.type)
    ? reactionAnnouncement(frame.beat, actors, frame.phase) : readout.detail;
  return <div className={`m4-animation-status m4-action-banner ${readout.side}`} role="status" aria-atomic="true">
    <div key={frame.beat.eventId} className="m4-action-heading">
      <span>{readout.actor}</span><strong>{readout.action}</strong>
      {readout.target && <small>Target: {readout.target}</small>}
    </div>
    <div className="m4-action-detail"><small>{readout.phase}</small>{extra && <b>{extra}</b>}</div>
  </div>;
}
