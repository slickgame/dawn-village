import React, { useState } from 'react';
import { adjacentChainLink } from './bandTargets.js';
import { wallRows } from './bandWalls.js';
import { FORMATION_BANDS, formationBandOf } from './formation.js';
import { sealingAnchorReady } from './sealing.js';
import { sensoryVisibleTo } from './sensory.js';
import { FOLLOWUP_RECIPES, followupKnowledgeKey, followupPairKey, liveTerrainFollowupFields, mudslideMovementBlocked, previewTerrainFollowup } from './terrainFollowups.js';
import { windPath } from './windMovement.js';
import './terrain-followup-queue.css';

function MudslidePreview({ battle, allies, targets, from, to, farther }) {
  const walls = wallRows(battle);
  const coverFor = (side, band) => walls.find(wall => wall.side === side && wall.band === band)?.element || null;
  const coverage = (side, destination) => {
    const before = coverFor(side, from), after = coverFor(side, destination);
    if (before === after) return '';
    return ` · ${after ? `moves into ${after} Wall cover` : `leaves ${before} Wall cover`}`;
  };

  return (
    <div>
      <p>Allied displacement</p>
      {!allies.length && <small>No grounded allies in this band.</small>}
      <ul>
        {allies.map(ally => {
          const blocked = mudslideMovementBlocked(ally) || sealingAnchorReady(ally);
          const canMove = to && !blocked && windPath(battle, ally, to);
          return <li key={ally.id}>{ally.name} · {canMove ? `toward ${to}${coverage(ally.side, to)}` : 'held in place'}</li>;
        })}
      </ul>
      {targets.length > 0 && <p>Enemy impact · {to}{farther ? ` or ${farther} on strong control` : ''}{coverage(targets[0].side, to)}{farther && coverage(targets[0].side, farther) ? ` (${farther}${coverage(targets[0].side, farther)})` : ''}</p>}
    </div>
  );
}

function FollowupOptions({ battle, current, recipe, fields, disabled, castProjection, onCast }) {
  const [choice, setChoice] = useState({ fieldId: '', direction: '', targetIds: [] });
  const thunder = recipe.id === 'CJ-002';
  const field = fields.find(entry => entry.id === choice.fieldId) || fields[0];
  const fieldIndex = FORMATION_BANDS.indexOf(field.band);
  const directions = [
    { id: 'Front', to: FORMATION_BANDS[fieldIndex - 1], farther: FORMATION_BANDS[fieldIndex - 2] },
    { id: 'Back', to: FORMATION_BANDS[fieldIndex + 1], farther: FORMATION_BANDS[fieldIndex + 2] }
  ].filter(direction => direction.to);
  const direction = directions.find(entry => entry.id === choice.direction) || directions[0];
  const candidates = battle.combatants.filter(target =>
    target.side !== current.side && target.hp > 0 && sensoryVisibleTo(current, target) &&
    (thunder || formationBandOf(target) === field.band && !target.airborne && target.grounded !== false)
  );
  const targetIds = choice.fieldId === field.id
    ? choice.targetIds.filter(id => candidates.some(target => target.id === id))
    : [];
  const request = { recipeId: recipe.id, actorId: current.id, fieldId: field.id, targetIds, direction: thunder ? null : direction?.id };
  const preview = previewTerrainFollowup(battle, request);
  const projectedRelease = castProjection?.entries?.find(entry => entry.type === 'cast' && entry.proposed);
  const fieldExpiresFirst = projectedRelease?.clock >= field.expiresAt;
  const nameOf = id => battle.combatants.find(actor => actor.id === id)?.name || id;
  const finalLink = candidates.find(target => target.id === targetIds.at(-1));
  const exposedAllies = battle.combatants.filter(target =>
    target.side === current.side && target.hp > 0 && formationBandOf(target) === field.band &&
    !target.airborne && target.grounded !== false
  );
  const knowledge = battle.comboKnowledge?.[followupKnowledgeKey(recipe.id, current.id, field.ownerId)];
  const chemistry = battle.pairChemistry?.[followupPairKey(current.id, field.ownerId)] ?? 0;
  const drill = knowledge?.drill ?? 0;
  const readyPair = knowledge?.learned === true && chemistry >= recipe.chemistry && drill >= recipe.drill;
  const addTarget = target => {
    const checked = targetIds.includes(target.id);
    const next = checked ? targetIds.filter(id => id !== target.id) : [...targetIds, target.id];
    setChoice({ ...choice, fieldId: field.id, targetIds: next });
  };

  return (
    <fieldset className="dv-terrain-followup" disabled={disabled}>
      <legend>{recipe.label}{preview.ok ? ' · Combo Ready' : ''}</legend>
      <label>Slick Ground
        <select value={field.id} onChange={event => setChoice({ fieldId: event.target.value, direction: '', targetIds: [] })}>
          {fields.map(entry => <option key={entry.id} value={entry.id}>{entry.band} · {nameOf(entry.ownerId)}</option>)}
        </select>
      </label>
      <small>Chemistry {Math.round(chemistry)}/{recipe.chemistry} · Drill {Math.round(drill)}/{recipe.drill}</small>
      {readyPair ? <>
        {!thunder && <label>Direction
          <select value={direction?.id || ''} onChange={event => setChoice({ ...choice, direction: event.target.value })}>
            {directions.map(entry => <option key={entry.id} value={entry.id}>Toward {entry.to}</option>)}
          </select>
        </label>}
        <p>{thunder ? `Choose up to four enemies in chain order. Include a target in ${field.band}.` : `Choose grounded enemies in ${field.band} to shift toward ${direction?.to}.`}</p>
        {thunder && <small>Synchronized damaging hits can apply Slow I and up to 15 Delay. Ordinary Chain Arc can reach up to three targets.</small>}
        <div className="dv-terrain-followup-targets" role="group" aria-label={thunder ? 'Ordered Thunder Current targets' : 'Mudslide Shift targets'}>
          {candidates.map(target => {
            const index = targetIds.indexOf(target.id);
            const added = index >= 0;
            const invalidLink = thunder && !added && (targetIds.length >= 4 || !!finalLink && !adjacentChainLink(finalLink, target));
            return (
              <label key={target.id}>
                <input type="checkbox" checked={added} disabled={invalidLink} onChange={() => addTarget(target)}/>
                {added && thunder ? `${index + 1}. ` : ''}{target.name} · {formationBandOf(target)}
              </label>
            );
          })}
          {candidates.length === 0 && <small>No visible eligible enemies.</small>}
        </div>
        {thunder ? <p className={exposedAllies.length ? 'dv-terrain-followup-risk' : ''}>
          Conductive risk in {field.band}{exposedAllies.length ? ` · ${exposedAllies.map(ally => ally.name).join(', ')} may take damage if the chain reaches the live wet band.` : ' · No grounded allies currently exposed.'}
        </p> : <>
          <MudslidePreview battle={battle} allies={exposedAllies} targets={candidates.filter(target => targetIds.includes(target.id))}
            from={field.band} to={direction?.to} farther={direction?.farther}/>
          <small>Anchors and blocked paths can prevent movement. Ordinary Ground Shift affects all grounded enemies in the band and leaves allies in place.</small>
        </>}
        <p role="status">{preview.ok
          ? `${preview.cost} Chakra · ${Math.round(preview.math.chance)}% synchronization · ${castProjection?.handSigns ?? preview.component.handSigns ?? 0} signs`
          : targetIds.length ? preview.reason : 'Select targets to preview cost and synchronization.'}</p>
        {preview.ok && castProjection?.interruptionRisk && <small>Enemies can act before the cast resolves.</small>}
        {preview.ok && fieldExpiresFirst && <p className="dv-terrain-followup-risk">Slick Ground is projected to expire before the signs finish. Expect {thunder ? 'Chain Arc without conductive splash' : 'ordinary Ground Shift'}.</p>}
        <button type="button" className="primary" disabled={!preview.ok} onClick={() => onCast(request, preview, castProjection)}>
          Cast {recipe.label}
        </button>
      </> : <p>{knowledge?.learned ? 'Build Chemistry and Drill with this Water teammate.' : 'Discover this recipe with this Water teammate before using it in combat.'}</p>}
    </fieldset>
  );
}

export default function TerrainFollowupQueue({ battle, current, disabled, getProjection, onCast, onCancel }) {
  const alliesCasting = battle.combatants.filter(actor => actor.side === current.side && actor.hp > 0 && actor.casting?.terrainFollowupId);
  const recipes = Object.values(FOLLOWUP_RECIPES).filter(recipe =>
    recipe.runtimeReady && current.actions?.some(action => action.id === recipe.component)
  );
  const fields = liveTerrainFollowupFields(battle).filter(field =>
    field.kind === 'slick' && field.ownerId !== current.id && field.ownerSide === current.side
  );
  if (!alliesCasting.length && (!recipes.length || !fields.length)) return null;

  return (
    <section aria-label="Terrain combo queue" className="dv-terrain-followup-queue">
      {alliesCasting.map(actor => {
        const cast = battle.terrainFollowups?.find(record => record.id === actor.casting.terrainFollowupId);
        if (!cast) return null;
        return <div className="dv-terrain-followup" key={actor.casting.terrainFollowupId}>
          <p>{actor.name} is casting {FOLLOWUP_RECIPES[cast.recipeId]?.label} through {cast.fieldBand}.</p>
          <button type="button" disabled={disabled} onClick={() => onCancel(actor.id)}>Cancel {actor.name}’s cast</button>
          <small>The casting cost stays spent. The active ninja keeps their action.</small>
        </div>;
      })}
      {fields.length > 0 && recipes.map(recipe => (
        <FollowupOptions key={`${current.id}:${recipe.id}`} battle={battle} current={current} recipe={recipe}
          fields={fields} disabled={disabled || !!current.casting} castProjection={getProjection(recipe.component)} onCast={onCast}/>
      ))}
    </section>
  );
}
