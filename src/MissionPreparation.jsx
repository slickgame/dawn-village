import React, { useMemo, useRef, useState } from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import MissionPacking from './MissionPacking.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import PreparationDialogs from './PreparationDialogs.jsx';
import ReviewDeployment from './ReviewDeployment.jsx';
import { createCombat } from './combatFixes.js';
import { describeLoadout } from './equipment.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import {
  missionDeploymentDraft, missionDeploymentReadiness, missionDeploymentRoster, missionDeploymentRules,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from './missionDeployment.js';
import { allPackedTotals, beginPacking, PACK_SLOTS, packSize, validatePacking } from './missionPacking.js';
import { Crest, missionScene } from './missionPresentation.jsx';
import { missionEstimateLabel, missionSchedule } from './missionSchedule.js';
import { getJoninKnownTechniqueLabels } from './techniqueLearning.js';
import './MissionPreparation.css';

const steps = ['Choose Squad', 'Equipment & Supplies', 'Review & Deploy'];

function preparationRoster(run) {
  const profiles = new Map(createCombat(run).combatants.map(actor => [actor.id, actor]));
  return missionDeploymentRoster(run).map(entry => {
    const actor = profiles.get(entry.id);
    const jonin = entry.id === 'player-jonin';
    const member = entry.member;
    return {
      ...entry,
      eligible: entry.available,
      hp: actor?.hp,
      maxHp: actor?.maxHp,
      chakra: actor?.chakra,
      maxChakra: actor?.maxChakra,
      affinity: jonin ? member.affinity : member.visible?.affinity,
      attributes: jonin ? actor?.stats : member.visible?.attributes,
      knownTechniques: jonin ? getJoninKnownTechniqueLabels(member) : member.visible?.techniques,
      status: entry.reason || (entry.injuries.length > 0 ? 'Injured · deployable' : 'Fit for duty'),
    };
  });
}

function Resource({ name, value, max }) {
  const ratio = Number.isFinite(value) && max > 0 ? Math.min(100, Math.max(0, value / max * 100)) : 0;
  return (
    <div className={`meter ${name.toLowerCase()}`}>
      <span>{name}</span>
      <span className="fill" aria-hidden="true"><i style={{ width: `${ratio}%` }} /></span>
      <b>{value ?? '—'}</b>
    </div>
  );
}

function SlotCard({ run, slot, member, leader, leaderLabel, requiresSenior, openPicker, openInfo, assignLeader }) {
  if (!member) {
    return (
      <button type="button" className="empty-slot" data-slot-trigger={slot}
        aria-label={`Add shinobi to slot ${slot + 1}`} aria-haspopup="dialog" onClick={openPicker}>
        <span className="slot-index">Slot {slot + 1}</span>
        <span className="slot-plus" aria-hidden="true" />
        <strong>Add shinobi</strong>
      </button>
    );
  }
  return (
    <article className="member">
      <div className="portrait-btn" data-portrait={member.id === 'player-jonin' ? 'jonin' : undefined}>
        <FieldPortrait run={run} actorId={member.id} name={member.name} />
        {leader && <span className="leader-tag">{leaderLabel}</span>}
        <button type="button" className="shinobi-info" aria-label={`Character information for ${member.name}`}
          aria-haspopup="dialog" onClick={openInfo}>i</button>
      </div>
      <div className="member-copy">
        <div className="member-name"><h3 title={member.name}>{member.name}</h3><span>{member.rank}</span></div>
        <p className={member.eligible && !member.injuries.length ? 'condition' : 'condition restricted'}><i aria-hidden="true" />{member.status}</p>
        <Resource name="HP" value={member.hp} max={member.maxHp} />
        <Resource name="Chakra" value={member.chakra} max={member.maxChakra} />
        <div className="slot-actions">
          <button type="button" className="slot-action" data-slot-trigger={slot} aria-label={`Change ${member.name}`}
            aria-haspopup="dialog" onClick={openPicker}>Change</button>
          <button type="button" className="leader-button"
            aria-label={leader ? `${member.name}, ${leaderLabel}` : `Set ${member.name} as leader`}
            aria-pressed={leader} disabled={!member.eligible || requiresSenior && !member.senior} onClick={assignLeader}>
            {leader ? 'Lead assigned' : 'Set as leader'}
          </button>
        </div>
      </div>
    </article>
  );
}

function ReadinessLine({ title, status, children }) {
  const icon = status === 'met' ? '✓' : status === 'waiting' ? '○' : '!';
  return (
    <li className={status}>
      <i aria-hidden="true">{icon}</i>
      <div><strong>{title}</strong><small>{children}</small></div>
    </li>
  );
}

function deploymentMember(shinobi, packing, leaderLabel) {
  const { id, name, rank, status, hp, maxHp, chakra, maxChakra } = shinobi;
  const { weapon, readySupplies } = describeLoadout(shinobi.member.equipmentLoadout);
  const tools = Object.entries(readySupplies)
    .map(([tool, count]) => `${count} ${tool}`)
    .join(', ');
  const readyPack = packing?.packs?.[id];
  const sealedPack = packing?.sealedPacks?.[id];
  const supplies = [[readyPack, false], [sealedPack, true]].flatMap(([items, sealed]) =>
    Object.entries(items ?? {})
      .filter(([itemId, count]) => count > 0 && FIELD_ITEM_LIBRARY[itemId])
      .map(([itemId, count]) => ({ id: itemId, label: FIELD_ITEM_LIBRARY[itemId].label, count, sealed })));

  return {
    id, name, rank, status, hp, maxHp, chakra, maxChakra, supplies,
    role: leaderLabel,
    weapon: weapon === 'None' ? 'Unarmed' : weapon,
    tools,
    packCount: packSize(readyPack),
    sealedCount: packSize(sealedPack),
    capacity: id === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin,
  };
}

export default function MissionPreparation({ run, canPack, onChange, onBoard, onReviewEquipment, onDeploy, onRelease, error }) {
  const mission = run.missions.activeMission;
  const rules = missionDeploymentRules(mission);
  const { slots, leaderId } = missionDeploymentDraft(run);
  const readiness = missionDeploymentReadiness(run);
  const roster = useMemo(() => preparationRoster(run), [run]);
  const byId = new Map(roster.map(member => [member.id, member]));
  const leader = byId.get(leaderId);
  const selected = slots.map(id => byId.get(id)).filter(Boolean);
  const leaderLabel = readiness.independent ? 'Acting leader' : 'Field leader';
  const schedule = useMemo(() => missionSchedule(run, mission), [run, mission]);
  const returnDate = missionEstimateLabel(schedule.earliestReturnDay, schedule.latestReturnDay, 'date');
  const [stage, setStage] = useState(0);
  const [pickerIndex, setPickerIndex] = useState(null);
  const [detailsId, setDetailsId] = useState(null);
  const [notice, setNotice] = useState('');
  const [packingCarrierId, setPackingCarrierId] = useState('');
  const packingCarrier = selected.find(member => member.id === packingCarrierId);
  const root = useRef(null);
  const visibleStage = readiness.ok ? stage : 0;
  const packing = canPack && readiness.ok && mission.packing ? validatePacking(run) : null;
  const formReady = readiness.ok && (!packing || packing.ok);
  const squadSize = rules.min === rules.max ? rules.min : `${rules.min}–${rules.max}`;
  const status = !readiness.sizeMet && selected.length < rules.min
    ? `Choose at least ${rules.min} shinobi.`
    : readiness.reason || packing?.reason || 'Squad selection meets this contract’s requirements.';
  const reviewWarnings = [
    readiness.independent && (mission.rank === 'C' ? 'Unsupervised C-rank deployment.' : 'Independent Genin deployment.'),
    readiness.injured && 'Injured shinobi are fit to deploy.',
  ].filter(Boolean);

  function changeStage(next) {
    if (next > 0 && !readiness.ok) return;
    if (next === 2 && packing && !packing.ok) return;
    if (next > 0 && canPack) {
      const prepared = beginPacking(run);
      if (prepared !== run) onChange(prepared);
    }
    setNotice('');
    setStage(next);
    root.current?.scrollTo({ top: 0 });
  }

  function apply(result) {
    setNotice(result.ok ? '' : result.reason);
    if (result.ok && result.run !== run) onChange(result.run);
  }

  function assignSlot(index, id) {
    const result = setMissionDeploymentSlot(run, index, id);
    apply(result);
    if (result.ok) requestAnimationFrame(() => root.current?.querySelector(`[data-slot-trigger="${index}"]`)?.focus());
  }

  return (
    <div className="mission-prep" data-review-deployment={visibleStage === 2 ? '' : undefined} ref={root}>
      <main className="dispatch">
        <header className="utility-bar">
          <div className="brand"><Crest /><em>Village in the Dawn</em><span className="bar-rule" /><span>Day {schedule.departureDay}</span></div>
          <button type="button" className="quiet" onClick={onBoard}>‹ Mission Board</button>
        </header>
        <section className="mission-heading" aria-labelledby="mission-prep-title" style={{ '--mission-scene': `url("${missionScene(mission)}")` }}>
          <div className="mission-copy">
            <MissionRankStamp rank={mission.rank} />
            <div><p className="eyebrow">Mission Preparation</p>
              <h1 id="mission-prep-title">{mission.title}</h1>
              <p className="mission-deck">{[mission.archetypeLabel, mission.terrain].filter(Boolean).join(' · ')}</p>
            </div>
          </div>
          <dl className="mission-facts">
            <div><dt>Expected return</dt><dd>{returnDate}</dd></div>
            <div><dt>Field cell</dt><dd>{squadSize} shinobi</dd></div>
            <div><dt>Authority</dt><dd>{rules.authority}</dd></div>
          </dl>
        </section>
        <nav className="stages" aria-label="Preparation stages">
          {steps.map((label, i) => (
            <button type="button" className="stage" key={label} aria-current={visibleStage === i ? 'step' : undefined}
              disabled={i === 1 && !readiness.ok || i === 2 && !formReady}
              onClick={() => changeStage(i)}>
              <span className="stage-index">{i + 1}</span>
              <span><strong>{label}</strong><small>{[`${selected.length} shinobi selected`, 'Check loadouts and packs', 'Confirm the field cell'][i]}</small></span>
              {i < 2 && <span className="stage-arrow" aria-hidden="true">›</span>}
            </button>
          ))}
        </nav>
        {visibleStage === 0 ? (
          <div className="workarea">
            <section className="roster panel" aria-labelledby="preparation-step">
              <div className="panel-heading">
                <div><h2 id="preparation-step">Choose your field cell</h2><p>Add eligible shinobi to the field cell and assign a leader.</p></div>
                <span className="cell-count"><strong>{selected.length} / {rules.max}</strong> selected</span>
              </div>
              <div className="cards" style={{ '--slot-count': rules.max }} aria-label="Squad slots">
                {slots.map((id, index) => <SlotCard key={index} run={run} slot={index} member={byId.get(id)}
                  leader={id != null && id === leaderId} leaderLabel={leaderLabel} requiresSenior={rules.requiresSenior}
                  openPicker={() => setPickerIndex(index)}
                  openInfo={() => setDetailsId(id)} assignLeader={() => apply(setMissionDeploymentLeader(run, id))} />)}
              </div>
            </section>
            <aside className="readiness panel" aria-labelledby="preparation-readiness">
              <div className="aside-title">
                <span className={`order-sigil${readiness.ok ? '' : ' waiting'}`} aria-hidden="true">{readiness.ok ? '✓' : '○'}</span>
                <h2 id="preparation-readiness">Readiness</h2>
              </div>
              <ul className="checks" aria-live="polite">
                <ReadinessLine status={readiness.sizeMet ? 'met' : 'waiting'} title={readiness.sizeMet ? 'Squad size met' : 'Squad size'}>
                  {readiness.sizeMet ? `${selected.length} shinobi selected` : `Select at least ${rules.min} shinobi`}
                </ReadinessLine>
                <ReadinessLine status={readiness.leaderMet ? 'met' : 'waiting'} title={leader ? leaderLabel : 'Field leader'}>
                  {leader?.name || 'Assign a selected shinobi'}
                </ReadinessLine>
                {selected.length > 0 && <ReadinessLine status={!readiness.fit ? 'blocked' : readiness.injured ? 'warning' : 'met'}
                  title={!readiness.fit ? 'Squad member unavailable' : readiness.injured ? 'Injuries on the field cell' : 'All selected fit for duty'}>
                  {!readiness.fit ? 'Change the unavailable shinobi before going forward.'
                    : readiness.injured ? 'All selected can deploy. Review wounded members before departing.'
                    : 'No wounds or duty restrictions'}
                </ReadinessLine>}
                {readiness.independent && <ReadinessLine status="warning"
                  title={mission.rank === 'C' ? 'Unsupervised C-rank' : 'Independent Genin deployment'}>
                  {mission.rank === 'C' ? 'No senior shinobi can take over if the mission escalates.' : 'No senior shinobi in the field cell.'}
                </ReadinessLine>}
                {rules.requiresSenior && !readiness.ok && <ReadinessLine status="warning" title="Senior authority required">
                  Assign an eligible Chūnin or Jōnin as field leader.
                </ReadinessLine>}
              </ul>
            </aside>
          </div>
        ) : visibleStage === 1 ? (
          <section className="preparation-stage panel" aria-labelledby="preparation-step">
            <h2 id="preparation-step">{steps[visibleStage]}</h2>
            {onReviewEquipment && <button type="button" className="quiet" aria-haspopup="dialog"
              onClick={() => onReviewEquipment(packingCarrier?.id ?? leader?.id ?? selected[0]?.id)}>Review Equipment</button>}
            {canPack ? <MissionPacking run={run} onChange={onChange} selectedCarrierId={packingCarrier?.id ?? ''}
              onSelectCarrier={setPackingCarrierId} />
              : <p>This contract uses your equipped loadouts and standard mission supplies.</p>}
          </section>
        ) : (
          <ReviewDeployment run={run} canPack={canPack} ready={formReady} caution={reviewWarnings.length > 0}
            members={selected.map(member => deploymentMember(member, mission.packing, member.id === leaderId ? leaderLabel : ''))}
            packCount={packSize(allPackedTotals(mission.packing))}
            departureDay={schedule.departureDay} returnDate={returnDate}
            readinessNote={formReady ? reviewWarnings.join(' ') || 'All selected shinobi fit for duty' : status}
            onEditSquad={() => changeStage(0)} onEditSupplies={() => changeStage(1)} />
        )}
        {(notice || error) && <p className="preparation-error" role="alert">{notice || error}</p>}
        <footer className={`dispatch-footer${formReady ? '' : ' not-ready'}`}>
          <p role="status"><i aria-hidden="true" />{status}</p>
          {visibleStage === 2 && <button type="button" className="quiet release-assignment" onClick={onRelease}>Release Assignment</button>}
          <button type="button" className="primary" disabled={visibleStage === 0 ? !readiness.ok : !formReady}
            onClick={visibleStage === 2 ? onDeploy : () => changeStage(visibleStage + 1)}>
            {['Continue to Equipment & Supplies', 'Continue to Review & Deploy', 'Deploy Squad'][visibleStage]} <span aria-hidden="true">›</span>
          </button>
        </footer>
      </main>
      <PreparationDialogs run={run} roster={roster} slots={slots} pickerIndex={pickerIndex} detailsId={detailsId}
        fieldLeaderId={leaderId} fieldLeaderLabel={leaderLabel}
        onClosePicker={() => setPickerIndex(null)} onCloseDetails={() => setDetailsId(null)}
        onShowDetails={setDetailsId} onAssign={assignSlot} />
    </div>
  );
}
