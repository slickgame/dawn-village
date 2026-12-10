import React, { useMemo, useRef, useState } from 'react';
import PreparationPortrait from './PreparationPortrait.jsx';
import MissionPacking from './MissionPacking.jsx';
import MissionRankStamp from './MissionRankStamp.jsx';
import PreparationDialogs from './PreparationDialogs.jsx';
import ReviewDeployment, { DEPARTURE_LABELS } from './ReviewDeployment.jsx';
import { createCombat } from './combatFixes.js';
import { describeLoadout, equipmentById, TOOL_KITS, toolKitStack } from './equipment.js';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import {
  missionDeploymentDraft, missionDeploymentReadiness, missionDeploymentRoster, missionDeploymentRules,
  setMissionDeploymentLeader, setMissionDeploymentSlot,
} from './missionDeployment.js';
import { allPackedTotals, beginPacking, clearPacking, PACK_SLOTS, packedTotals, packSize, validatePacking } from './missionPacking.js';
import { Crest } from './missionPresentation.jsx';
import { missionStagingScene } from './missionStagingScene.js';
import { missionEstimateLabel, missionSchedule } from './missionSchedule.js';
import { getJoninKnownTechniqueLabels } from './techniqueLearning.js';
import './MissionPreparation.css';
import './MissionSupplySlate.css';
import './PreparationAnime.css';

const steps = ['Choose Squad', 'Equipment & Supplies', 'Review & Deploy'];
const stageIcons = ['people', 'pouch', 'report'];
const propsArt = '/images/mission-debrief/cel-icons/';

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
        <PreparationPortrait run={run} actorId={member.id} name={member.name} />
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
  const loadout = shinobi.member.equipmentLoadout ?? {};
  const { weapon, readySupplies } = describeLoadout(loadout);
  const weaponArt = equipmentById(loadout.weapon)?.art;
  const toolArt = TOOL_KITS.find(kit => kit.id === toolKitStack(loadout).id)?.art;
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
    weaponArt: weaponArt ? `/images/equipment/${weaponArt}` : null,
    tools,
    toolArt: toolArt ? `/images/equipment/${toolArt}` : null,
    packCount: packSize(readyPack),
    sealedCount: packSize(sealedPack),
    capacity: id === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin,
  };
}

export default function MissionPreparation({ run, canPack, onChange, onBoard, onReviewEquipment, onDeploy, onRelease, error, initialStage = 0, boardLabel = '‹ Mission Board' }) {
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
  const [stage, setStage] = useState(initialStage);
  const [pickerIndex, setPickerIndex] = useState(null);
  const [detailsId, setDetailsId] = useState(null);
  const [notice, setNotice] = useState('');
  const [packingCarrierId, setPackingCarrierId] = useState('');
  const root = useRef(null);
  // An open review can show a newly invalid draft and send the player back to fix it.
  const visibleStage = stage === 2 || readiness.ok ? stage : 0;
  const showSlate = visibleStage === 1;
  const showReview = visibleStage === 2;
  const paintedStage = showSlate || showReview;
  const readyCount = showSlate && canPack ? packSize(packedTotals(mission.packing?.packs)) : 0;
  const sealedCount = showSlate && canPack ? packSize(packedTotals(mission.packing?.sealedPacks)) : 0;
  const fieldCapacity = showSlate && canPack ? selected.reduce((sum, member) =>
    sum + (member.id === 'player-jonin' ? PACK_SLOTS.jonin : PACK_SLOTS.genin), 0) : 0;
  const packing = canPack && readiness.ok && (mission.packing || showReview) ? validatePacking(run) : null;
  const formReady = readiness.ok && (!packing || packing.ok);
  const squadSize = rules.min === rules.max ? rules.min : `${rules.min}–${rules.max}`;
  const status = !readiness.sizeMet && selected.length < rules.min
    ? `Choose at least ${rules.min} shinobi.`
    : readiness.reason || packing?.reason || 'Squad selection meets this contract’s requirements.';
  const reviewWarnings = [
    readiness.independent && (mission.rank === 'C' ? 'Unsupervised C-rank deployment.' : 'Independent Genin deployment.'),
    readiness.injured && 'Injured shinobi are fit to deploy.',
    ...schedule.conflicts.map(event => `Day ${event.day} · ${event.title}. ${event.forecastNote}`),
  ].filter(Boolean);
  const clearance = !formReady ? 'blocked' : reviewWarnings.length ? 'caution' : 'ready';
  const clearanceNotes = !formReady ? [status] : reviewWarnings.length ? reviewWarnings : ['All selected shinobi fit for duty'];
  const reviewPackCount = showReview && canPack ? packSize(allPackedTotals(mission.packing)) : 0;
  const supplyStepNote = showReview
    ? canPack && Number.isFinite(reviewPackCount) && reviewPackCount >= 0
      ? `${reviewPackCount} consumable${reviewPackCount === 1 ? '' : 's'} packed`
      : canPack ? 'Check the supply plan' : 'Standard mission supplies'
    : 'Check loadouts and packs';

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
    <div className={`mission-prep${paintedStage ? ' supply-slate' : ''}${showReview ? ' dispatch-slate-review' : ''}`}
      data-stage={visibleStage} data-review-deployment={showReview ? '' : undefined} ref={root}>
      <main className="dispatch">
        <header className="utility-bar">
          <div className="brand"><Crest /><em>Village in the Dawn</em><span className="bar-rule" /><span>Day {schedule.departureDay}</span></div>
          {paintedStage && <span className="supply-slate-label">{showReview ? 'Dispatch Slate' : 'Supply Slate'}</span>}
          <button type="button" className="quiet" onClick={onBoard}>{boardLabel}</button>
        </header>
        <section className="mission-heading" aria-labelledby="mission-prep-title" style={{ '--mission-scene': `url("${missionStagingScene(mission)}")` }}>
          <div className="mission-copy">
            <MissionRankStamp rank={mission.rank} />
            <div><p className="eyebrow">Mission Preparation</p>
              <h1 id="mission-prep-title">{mission.title}</h1>
              <p className="mission-deck">{[mission.archetypeLabel, mission.terrain].filter(Boolean).join(' · ')}
                {paintedStage && mission.destination && <span className="slate-destination"><i aria-hidden="true">◆</i> {mission.destination}</span>}</p>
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
              <span className="stage-index" aria-hidden="true">{paintedStage && i < visibleStage &&
                (i === 0 && readiness.ok || i === 1 && formReady) ? '✓' : i + 1}</span>
              <img className="prep-stage-prop" src={propsArt + stageIcons[i] + '.webp'} alt="" />
              <span><strong>{label}</strong><small>{[`${selected.length} shinobi selected`, supplyStepNote, 'Confirm the field cell'][i]}</small></span>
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
                <img className="prep-title-prop" src={propsArt + 'compass.webp'} alt="" />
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
        ) : showSlate ? (
          <MissionPacking run={run} canPack={canPack} members={selected} leaderId={leaderId} leaderLabel={leaderLabel}
            onChange={onChange} onNotice={setNotice} selectedCarrierId={packingCarrierId}
            onSelectCarrier={setPackingCarrierId} onReviewEquipment={onReviewEquipment} />
        ) : (
          <ReviewDeployment run={run} canPack={canPack} clearance={clearance} clearanceNotes={clearanceNotes}
            members={selected.map(member => deploymentMember(member, mission.packing, member.id === leaderId ? leaderLabel : ''))}
            packCount={reviewPackCount}
            departureDay={schedule.departureDay} returnDate={returnDate} objective={mission.objective}
            onEditSquad={() => changeStage(0)} onEditSupplies={() => changeStage(1)} />
        )}
        {(notice || error) && <p className="preparation-error" role="alert">{notice || error}</p>}
        <footer className={`dispatch-footer${paintedStage ? ' slate-dispatch-footer' : ''}${showReview ? ' review-dispatch-footer' : ''}${formReady ? '' : ' not-ready'}`}>
          {showSlate ? <div className="status" role="status">
            <span className="ready-seal" aria-hidden="true">{formReady ? '✓' : '!'}</span>
            <div><b>{canPack ? `${readyCount} / ${fieldCapacity} pack slots used` : 'Standard mission supplies'}</b>
              <small>{formReady
                ? canPack ? `${sealedCount > 0 ? `${sealedCount} sealed · ` : ''}Packs within capacity · Packing does not consume items.`
                  : 'Equipped weapons and ninja tools travel with the squad.'
                : status}</small></div>
          </div> : showReview ? <div className="status" data-level={clearance}>
            <span className="ready-seal" aria-hidden="true">{clearance === 'ready' ? '✓' : '!'}</span>
            <div><b>{DEPARTURE_LABELS[clearance]}</b>
              <small>{clearance === 'ready' ? status : clearance === 'caution' ? 'Review cautions before departure. You can still deploy.' : 'Resolve the issue above before deploying.'}</small></div>
          </div> : <p role="status"><i aria-hidden="true" />{status}</p>}
          {showSlate && canPack && <button type="button" className="clear" onClick={() => {setNotice(''); onChange(clearPacking(run));}}>Clear packs</button>}
          {showReview && <button type="button" className="quiet release-assignment" onClick={onRelease}>Release Assignment</button>}
          <button type="button" className={paintedStage ? 'primary continue' : 'primary'} disabled={visibleStage === 0 ? !readiness.ok : !formReady}
            onClick={showReview ? onDeploy : () => changeStage(visibleStage + 1)}>
            {['Continue to Equipment & Supplies', 'Continue to Review & Deploy', 'Deploy Squad'][visibleStage]} <span aria-hidden="true">{showReview ? '→' : '›'}</span>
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
