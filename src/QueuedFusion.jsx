import React, { useState } from 'react';
import { combinationTurnWindow } from './combinationTimeline.js';
import { FORMATION_BANDS, formationBandOf } from './formation.js';
import { activeSteamZones } from './queuedFusionEffects.js';
import { sensoryVisibleTo } from './sensory.js';
import { liveTerrainFollowupFields, followupKnowledgeKey, followupPairKey } from './terrainFollowups.js';
import {
  QUEUED_FUSION_RECIPES,
  activeQueuedFusion,
  previewQueuedFusion,
  previewQueuedFusionCompletion,
} from './queuedFusions.js';
import './terrain-followup-queue.css';
import './queued-fusion.css';

const descriptions = {
  'CJ-003': {
    geometry: 'Shared attack lane',
    effect: 'Kunai Fan and Cutting Gale share one damage budget. Synchronized hits lower enemy Defense for one turn. Unsynchronized release is limited to 65% of each enemy’s share.',
  },
  'CJ-005': {
    geometry: 'Steam zone',
    effect: 'Full steam scalds all enemies in the band for two turns and can inflict Burn I. A near miss creates one turn of steam that disrupts aim without scalding.',
  },
};

export function CombinationEndNotice({ outcome, onDismiss, label = 'Paired fusion outcome', dismissLabel = 'Dismiss combo outcome' }) {
  return <section className="dv-queued-fusion-outcome" aria-label={label}>
    <div role="status" aria-atomic="true">
      <strong>{outcome.title}</strong>
      <p>{outcome.detail}</p>
      <small>{outcome.resources}</small>
    </div>
    <button type="button" onClick={onDismiss} aria-label={dismissLabel}>Dismiss</button>
  </section>;
}

export function SteamZoneChips({ battle }) {
  return activeSteamZones(battle).map(zone => (
    <details key={zone.id} className="dv-queued-fusion-steam">
      <summary>{zone.partial ? 'Partial steam' : 'Steam veil'} · {zone.band}</summary>
      <small>{zone.partial
        ? `Cross-band visual aim −${zone.concealment} when an opponent of the caster is inside. Those opponents also lose ${zone.precision} Precision. No scald or Burn.`
        : `Both sides have −${zone.concealment} cross-band visual aim when either fighter is inside. The caster’s opponents inside also lose ${zone.precision} Precision and can take scald damage and Burn I.`}</small>
      <small>Only the larger aim penalty applies. Same-band shots, area attacks and sensor detection bypass the sight penalty. Targets remain selectable.</small>
    </details>
  ));
}

function hasMove(actor, id) {
  return actor.actions?.some(move => move.id === id);
}

function validPrimerComponents(current, partner, recipe) {
  return recipe.components.filter((moveId, index) => hasMove(current, moveId) && hasMove(partner, recipe.components[1 - index]));
}

function possiblePartners(battle, current, recipe) {
  return battle.combatants.filter(actor => actor.hp > 0 && actor.side === current.side && actor.id !== current.id &&
    !actor.noIndependentTurn && validPrimerComponents(current, actor, recipe).length > 0);
}

function visibleNames(battle, ids) {
  return (ids || []).map(id => battle.combatants.find(actor => actor.id === id)?.name).filter(Boolean);
}

function QueuedFusionStats({ record, pending = false, partnerUnspent = false }) {
  const payment = pending
    ? `${record.primerCost} paid · ${record.partnerCost} ${partnerUnspent ? 'unspent' : 'held'}`
    : `${record.primerCost} now · ${record.partnerCost} on release`;
  return (
    <dl className="dv-queued-fusion-stats">
      <div><dt>Chakra</dt><dd>{payment}</dd></div>
      {record.kunaiCost > 0 && <div><dt>Kunai at release</dt><dd>{record.kunaiCost}</dd></div>}
      <div><dt>Chemistry</dt><dd>{Math.round(record.chemistry)}</dd></div>
      <div><dt>Drill</dt><dd>{Math.round(record.drill)}</dd></div>
      <div><dt>Synchronization</dt><dd>{Math.round(record.math.successChance)}%</dd></div>
    </dl>
  );
}

function PendingFusion({ battle, current, record, disabled, onAct }) {
  const recipe = QUEUED_FUSION_RECIPES[record.recipeId];
  const partnerTurn = record.partnerId === current.id;
  const completion = partnerTurn ? previewQueuedFusionCompletion(battle, current.id) : null;
  const names = visibleNames(battle, [record.primerId, record.partnerId]);
  return (
    <fieldset className="dv-terrain-followup" disabled={disabled}>
      <legend>{recipe.label} · Primed</legend>
      <p>{names.join(' → ')} · {record.band} band</p>
      <QueuedFusionStats record={record} pending partnerUnspent={completion?.collapsedWater && record.partnerComponent === 'water-wall'} />
      {completion?.collapsed && <p className="dv-terrain-followup-risk">{completion.collapsedWater
        ? 'The selected Slick Ground is gone. Completing now releases only reduced Flame Arc.'
        : 'The shared area has changed. Completing now attempts the available fallback.'}</p>}
      {!completion?.ok && completion?.reason && <p role="status">{completion.reason}</p>}
      {!partnerTurn && <p>Only the paired teammate can complete the fusion.</p>}
      <div className="dv-queued-fusion-actions">
        {partnerTurn && <button type="button" className="primary" disabled={!completion?.ok} onClick={() => onAct('complete')}>Complete {recipe.label}</button>}
        <button type="button" className="secondary" onClick={() => onAct('cancel')}>Cancel fusion</button>
      </div>
      <small>Cancellation keeps the primer’s spent action and Chakra. The partner’s held resources are freed.</small>
    </fieldset>
  );
}

function FusionChoice({ battle, current, timeline, recipeId, partners, disabled, onAct }) {
  const recipe = QUEUED_FUSION_RECIPES[recipeId];
  const description = descriptions[recipeId];
  const steam = recipeId === 'CJ-005';
  const [selection, setSelection] = useState({ partnerId: '', primerComponent: '', band: 'Front', targetIds: [], fieldId: '' });
  const partner = partners.find(actor => actor.id === selection.partnerId);
  const roles = partner ? validPrimerComponents(current, partner, recipe) : [];
  const candidates = partner ? battle.combatants.filter(target => target.hp > 0 && target.side !== current.side &&
    formationBandOf(target) === selection.band && sensoryVisibleTo(current, target) && sensoryVisibleTo(partner, target)) : [];
  const fields = steam ? liveTerrainFollowupFields(battle).filter(field => field.band === selection.band && field.ownerSide === current.side) : [];
  const choice = {
    recipeId,
    partnerId: partner?.id || '',
    band: selection.band,
    targetIds: selection.targetIds.filter(id => candidates.some(target => target.id === id)),
    ...(roles.includes(selection.primerComponent) && { primerComponent: selection.primerComponent }),
    ...(selection.fieldId && { fieldId: selection.fieldId }),
  };
  const preview = previewQueuedFusion(battle, current.id, choice);
  const update = changes => setSelection(previous => ({ ...previous, ...changes }));
  const pairKnowledge = partner && battle.comboKnowledge?.[followupKnowledgeKey(recipeId, current.id, partner.id)];
  const chemistry = partner && (battle.pairChemistry?.[followupPairKey(current.id, partner.id)] || 0);
  const allyNames = visibleNames(battle, preview.allyRiskIds);
  const allyRisk = steam
    ? `${allyNames.length ? `${allyNames.join(', ')} may have reduced aim in full steam. ` : ''}Allies take no scald damage.`
    : allyNames.length ? `Allies exposed in ${selection.band}: ${allyNames.join(', ')}.` : 'No allies currently exposed.';
  const selectedField = fields.find(field => field.id === choice.fieldId);
  const selectedFieldExpired = choice.fieldId && !selectedField;
  const status = !partners.length ? 'Requires a teammate who knows the other component.' :
    !partner ? 'Choose a teammate.' : selectedFieldExpired ? 'The selected Slick Ground has expired. Choose another water source.' : preview.reason;
  const turn = timeline.findIndex(entry => entry.type === 'actor' && entry.actor.id === current.id);
  const timing = preview.ok && turn >= 0 ? combinationTurnWindow(timeline, current.id, partner.id, turn + 1) : null;
  const expiresFirst = timing?.expiryTurn >= 0 && timing.partnerTurn < 0;
  const fieldExpiresFirst = timing?.partnerTurn >= 0 && selectedField?.expiresAt <= battle.gauge?.readyAt?.[partner.id];

  return (
    <fieldset className="dv-terrain-followup" disabled={disabled}>
      <legend>{recipe.label}</legend>
      <label>Partner
        <select value={choice.partnerId} onChange={event => update({ partnerId: event.target.value, primerComponent: '', targetIds: [] })}>
          <option value="">Choose teammate</option>
          {partners.map(actor => <option value={actor.id} key={actor.id}>{actor.name}</option>)}
        </select>
      </label>
      {partner && <>
        {roles.length > 1 && <label>Your component
          <select value={selection.primerComponent} onChange={event => update({ primerComponent: event.target.value })}>
            <option value="">Use a ready component</option>
            {roles.map(id => <option key={id} value={id}>{current.actions.find(move => move.id === id)?.label}</option>)}
          </select>
        </label>}
        <label>{description.geometry}
          <select value={selection.band} onChange={event => update({ band: event.target.value, fieldId: '', targetIds: [] })}>
            {FORMATION_BANDS.map(band => <option key={band} value={band}>{band} band</option>)}
          </select>
        </label>
        {steam && <label>Water source
          <select value={selection.fieldId} onChange={event => update({ fieldId: event.target.value })}>
            <option value="">Water Wall placement</option>
            {fields.map(field => <option key={field.id} value={field.id}>Slick Ground in {field.band}{visibleNames(battle, [field.ownerId]).map(name => ` · ${name}`)}</option>)}
            {selectedFieldExpired && <option value={selection.fieldId}>Expired Slick Ground</option>}
          </select>
        </label>}
        {steam && <small>Choose at least one enemy to anchor the steam. Reduced Flame Arc uses the selected targets still in reach.</small>}
        <div className="dv-terrain-followup-targets" role="group" aria-label={`${recipe.label} targets`}>
          {candidates.map(target => {
            const selected = choice.targetIds.includes(target.id);
            return <label key={target.id}>
              <input type="checkbox" checked={selected} disabled={!selected && choice.targetIds.length >= recipe.maxTargets}
                onChange={() => update({ targetIds: selected ? choice.targetIds.filter(id => id !== target.id) : [...choice.targetIds, target.id] })} />
              {target.name}
            </label>;
          })}
          {!candidates.length && <small>No enemies visible to both ninjas in {selection.band}.</small>}
        </div>
        {!preview.ok && <small>Chemistry {Math.round(chemistry)}/{recipe.minimumChemistry} · Drill {Math.round(pairKnowledge?.drill || 0)}/{recipe.minimumDrill} · {pairKnowledge?.learned ? 'Recipe known' : 'Recipe undiscovered'}</small>}
      </>}
      <p>{description.effect}</p>
      {preview.ok && <>
        <p>{current.name} · {preview.components.primer.label} → {partner.name} · {preview.components.partner.label}</p>
        <QueuedFusionStats record={preview} />
        <p className={allyNames.length ? 'dv-terrain-followup-risk' : undefined}>{allyRisk}</p>
        {(timing?.partnerTurn >= 0 || expiresFirst) && <p className={expiresFirst || fieldExpiresFirst ? 'dv-terrain-followup-risk' : undefined}>
          <b>Projected order</b> · {expiresFirst
            ? `${current.name} acts again before ${partner.name} can complete the fusion.`
            : fieldExpiresFirst ? `Slick Ground is projected to expire before ${partner.name} acts. Choose Water Wall placement to attempt steam.`
              : `${partner.name} can complete the fusion before ${current.name} acts again.`}
        </p>}
        <small>The partner must act before the primer’s next turn. An interruption breaks the queue. A change in the shared area can lead to reduced effects on release.</small>
      </>}
      <p role="status">{preview.ok ? '' : status}</p>
      <button type="button" className="primary" disabled={!preview.ok} onClick={() => onAct('prime', choice)}>Prime {recipe.label}</button>
    </fieldset>
  );
}

export default function QueuedFusion({ battle, current, timeline, disabled, onAct }) {
  const [chosenRecipe, setChosenRecipe] = useState('');
  if (!current || current.side !== 'ally') return null;

  const pending = activeQueuedFusion(battle, current.id);
  if (pending) return <PendingFusion battle={battle} current={current} record={pending} disabled={disabled} onAct={onAct} />;

  const recipes = Object.entries(QUEUED_FUSION_RECIPES).filter(([, recipe]) => recipe.components.some(id => hasMove(current, id)));
  if (!recipes.length) return null;
  const [recipeId] = recipes.find(([id]) => id === chosenRecipe) || recipes[0];
  return (
    <section aria-label="Paired fusion queue" className="dv-terrain-followup-queue">
      {recipes.length > 1 && <label className="dv-queued-fusion-picker">Paired fusion
        <select value={recipeId} disabled={disabled} onChange={event => setChosenRecipe(event.target.value)}>
          {recipes.map(([id, recipe]) => <option value={id} key={id}>{recipe.label}</option>)}
        </select>
      </label>}
      <FusionChoice key={`${current.id}:${recipeId}`} battle={battle} current={current} timeline={timeline} recipeId={recipeId}
        partners={possiblePartners(battle, current, QUEUED_FUSION_RECIPES[recipeId])} disabled={disabled} onAct={onAct} />
    </section>
  );
}
