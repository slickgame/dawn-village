import React from 'react';
import { FORMATION_BANDS, formationBandOf } from './formation.js';
import { bodyFlickerDestinations, bodyFlickerPlan } from './bodyFlicker.js';

export default function BodyFlickerControls({ battle, actor, action, targetId, preview, disabled, onTarget, onDestination }) {
  const carrying = action.targetType === 'ally';
  const teammates = carrying ? battle.combatants.filter(candidate =>
    candidate.side === actor.side && candidate.id !== actor.id
  ) : [];
  const hasTeammate = teammates.some(candidate => candidate.id === targetId);
  const destinationOptions = !carrying || hasTeammate
    ? bodyFlickerDestinations(battle, actor, action, targetId)
    : [];
  const plan = destinationOptions.length ? bodyFlickerPlan(battle, actor, action, targetId) : null;
  const chosen = actor.bodyFlickerBandChoice ?? plan?.to ?? '';
  let note = '';
  if (carrying && !hasTeammate) note = 'Choose an ally to preview the extraction route.';
  else if (!destinationOptions.length) note = 'No legal destination for this move.';
  else if (!plan) note = 'Choose an available destination.';
  else if (!preview && !disabled) note = 'Not enough Chakra for this route.';

  return (
    <fieldset className="dv50-substitution" disabled={disabled}>
      <legend>{carrying ? 'Extraction route' : 'Reposition route'}</legend>
      {carrying && (
        <label>
          Ally to carry
          <select value={hasTeammate ? targetId : ''} onChange={event => onTarget(event.target.value)}>
            <option value="">Choose ally</option>
            {teammates.map(candidate => (
              <option
                key={candidate.id}
                value={candidate.id}
                disabled={!bodyFlickerDestinations(battle, actor, action, candidate.id).length}
              >
                {candidate.name} · {formationBandOf(candidate)}{candidate.hp > 0 ? '' : ' · knocked out'}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Destination
        <select value={chosen} disabled={!destinationOptions.length} onChange={event => onDestination(event.target.value)}>
          <option value="" disabled>Choose destination</option>
          {FORMATION_BANDS.map(band => (
            <option key={band} value={band} disabled={!destinationOptions.includes(band)}>{band}</option>
          ))}
        </select>
      </label>
      {note && <small role="status">{note}</small>}
    </fieldset>
  );
}
