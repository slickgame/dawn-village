import React, { useEffect, useId, useRef, useState } from 'react';
import CampaignMedicalReport from './CampaignMedicalReport.jsx';
import { campaignMedicalReportRows } from './campaignInjuries.js';
import { chestItemArt } from './chestItemArt.js';
import { equipmentById } from './equipment.js';
import { FieldConditionPortrait, fieldPortraitRoster } from './FieldPortrait.jsx';
import { FIELD_ITEM_LIBRARY } from './fieldInventory.js';
import { missionDebriefFinds } from './missionDebriefLedger.js';
import { isCourierExtractionArchetype, REED_CROSSING_ARCHETYPE } from './missionGeneration.js';
import { treasureArtSrc } from './TreasureArt.jsx';
import './debrief-panels.css';

const icons = {
  compass: <><circle cx="12" cy="12" r="8"/><path d="M12 1.7v3.4m0 13.8v3.4M1.7 12h3.4m13.8 0h3.4M8 16l2.2-5.8L16 8l-2.2 5.8L8 16Z"/><path d="m10.2 10.2 3.6 3.6"/></>,
  coin: <><g transform="rotate(-37 8.3 10)"><ellipse cx="8.3" cy="10" rx="6.3" ry="4.2" fill="currentColor"/><ellipse cx="8.3" cy="10" rx="4.7" ry="3" stroke="#101a25" strokeWidth="1"/><path d="M6.6 8.8H10v2.4H6.6z" fill="#101a25" stroke="none"/></g><g transform="rotate(-37 15.5 15.6)"><ellipse cx="15.5" cy="15.6" rx="6.3" ry="4.2" fill="currentColor"/><ellipse cx="15.5" cy="15.6" rx="4.7" ry="3" stroke="#101a25" strokeWidth="1"/><path d="M13.8 14.4h3.4v2.4h-3.4z" fill="#101a25" stroke="none"/></g></>,
  pouch: <><path d="M8.6 7.7C6.1 11 3.1 14.6 3.8 17.8c.4 3 3.6 3.9 8.2 3.9s7.8-.9 8.2-3.9c.7-3.2-2.3-6.8-4.8-10.1l1.4-4.8-3.6.7L10 2l-3.2 1.4 1.8 4.3Z" fill="currentColor"/><path d="M8.3 8h7.4m-3.8 0c-.4 2.5-2.1 3.4-3.4 4.6m3.4-4.6c1.9 1.3 2.8 2.5 3.1 4.3" stroke="#101a25"/></>,
  scroll: <><path d="M5 6.6h13.5L20 5l1.8 1.8-.1 9.4-1.7 1.7-1.5-1.5H7m-1.5-9.8c-1.8 0-2.7 1.2-2.7 2.9v5.9c0 1.6.9 2.5 2.6 2.5 1.5 0 2.7-1.1 2.7-2.8V9.4c0-1.5-1-2.8-2.6-2.8Z"/><path d="M10.7 7.1v9m3-9v9m4.8-9.5v10.3M5 9.8v5.4"/></>,
  gate: <><path d="M2 4.1c6.8 1.3 13.2 1.3 20 0l-.7 2.1a76.1 76.1 0 0 1-18.6 0L2 4.1ZM4 10h16m-9-3.4h2v3.1m-6-3.4v5.5l-1.5 8.8m11.4-14.3v5.5l1.6 8.8M4.7 20.6h3.8m7 0h3.8"/><path d="M3.4 10.3h17" strokeWidth="2.7"/></>,
  check: <><circle cx="12" cy="12" r="9"/><path d="m8.2 12.1 2.5 2.5 5.4-5.4"/></>,
  report: <><path d="M6 3h8l4 4v14H6V3Zm8 .4v4h3.5M9 12h6m-6 4h6"/><path d="M3.5 7.5v12"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
  people: <><circle cx="9" cy="7.2" r="3.2"/><path d="M2.8 18.7v-1.8c0-2.5 2.8-4.3 6.2-4.3s6.2 1.8 6.2 4.3v1.8H2.8Zm13-14.2c2.3.3 3.4 1.9 3.2 3.5-.1 1.4-1 2.5-2.4 2.8m1 2.6c2.3.6 3.6 2 3.6 3.7v1.6h-3"/></>,
  injury: <><path d="M8.6 4.5h6.8v4.1h4.1v6.8h-4.1v4.1H8.6v-4.1H4.5V8.6h4.1V4.5Z"/><path d="M9.5 12h5m-2.5-2.5v5" strokeWidth="1"/></>,
  spark: <><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z"/><path d="M5.1 5.1 7 7m10 10 1.9 1.9m0-13.8L17 7M7 17l-1.9 1.9"/></>,
  shield: <><path d="M12 2.5 20 6v5.2c0 4.7-3.2 7.7-8 10.3-4.8-2.6-8-5.6-8-10.3V6l8-3.5Z"/><path d="m8.6 12 2.3 2.3 4.5-4.5"/></>,
  arrow: <path d="M4 12h15m-5-5 5 5-5 5"/>,
  map: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/><path d="M5.5 11.5c3-4 8 6.1 13 .9" strokeDasharray="1.2 2.7"/></>,
  warning: <><path d="M12 3 2.7 20h18.6L12 3Zm0 6v4.7"/><circle cx="12" cy="17.1" r=".55" fill="currentColor"/></>,
  bag: <><path d="M6.2 8h11.6l2.3 12.2H3.9L6.2 8Zm3.2 0V6.1a2.6 2.6 0 0 1 5.2 0V8"/><path d="M7.9 12h8.2v5H7.9z"/></>,
  key: <><circle cx="7.6" cy="8" r="4.3"/><path d="m10.6 11.1 8.7 8.7m-3-3 2.3-2.3m.5 5 2.1-2.1"/></>,
  chest: <><path d="M3.5 10v8.5c0 .9.6 1.5 1.5 1.5h14c.9 0 1.5-.6 1.5-1.5V10m-17 0 2.2-5.8h12.6l2.2 5.8H3.5Zm3 4h3m5 0h3m-6-4v6h2v-6"/></>,
  ribbon: <><circle cx="12" cy="9.2" r="5.6"/><path d="m8.4 13.5-1.1 7 4.7-2.6 4.8 2.6-1.2-7M12 6.8l.8 1.4 1.7.3-1.3 1.1.2 1.7-1.4-.9-1.5.9.3-1.7-1.3-1.1 1.7-.3.8-1.4Z"/></>,
};

const paintedDebriefIcons = new Set([
  'compass', 'coin', 'pouch', 'scroll', 'gate', 'report', 'people', 'map', 'spark', 'ribbon', 'bag', 'chest',
]);

export function DebriefIcon({ name, className, onError, ...props }) {
  const art = paintedDebriefIcons.has(name) ? `/images/mission-debrief/cel-icons/${name}.webp` : null;
  const [failedArt, setFailedArt] = useState(null);
  const classes = ['dc-icon', className].filter(Boolean).join(' ');

  if (art && art !== failedArt) return <img {...props} src={art} width="128" height="128" alt=""
    className={classes + ' dc-icon--painted'} aria-hidden="true" draggable="false" decoding="async"
    onError={event => {
      setFailedArt(art);
      onError?.(event);
    }}/>;

  return <svg {...props} viewBox="0 0 24 24" className={classes + ' dc-icon--vector'} aria-hidden="true"
    focusable="false" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    {icons[name] || icons.report}
  </svg>;
}

const array = value => Array.isArray(value) ? value : [];
const amount = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const noNumber = value => value == null || !Number.isFinite(Number(value));
const format = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const signedFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });
const number = value => format.format(amount(value));
const signed = value => signedFormat.format(amount(value));
const ryo = value => number(value) + ' ryō';
const human = value => String(value || '').replace(/[-_]/g, ' ');
const upperFirst = value => value ? value[0].toUpperCase() + value.slice(1) : value;
const irregularPlurals = { entry: 'entries', 'relationship memory': 'relationship memories' };
const plural = (count, noun) => count === 1 ? noun : (irregularPlurals[noun] || noun + 's');
const clamp = value => Math.min(100, Math.max(0, amount(value)));
const cash = report => report.reward?.total ?? (amount(report.reward?.squad) + amount(report.foundRyo));
const flatRecoveries = report => Object.values(report.fieldRecoveries || {}).flatMap(array);
const eventText = entry => typeof entry === 'string' ? entry : entry?.text || entry?.message || '';
const outcomeText = report => report.outcome || 'Outcome not recorded';
const extraction = report => isCourierExtractionArchetype(report.objectiveResult?.archetype) ||
  flatRecoveries(report).some(row => row.kind === 'courier-extraction') || isCourierExtractionArchetype(report.archetype);
const payStatus = (report, finalized) => finalized
  ? cash(report) > 0 ? 'Squad wallet credited' : 'No contract pay awarded'
  : cash(report) > 0 ? 'Credited when the report is filed' : 'No contract pay to credit';
const filesOnConfirmation = finalized => finalized ? 'Recorded in village history.' : 'Applied when the report is filed.';
const present = value => value != null && value !== '' && value !== '—';
const optionalRows = report => [report.optionalObjectives, report.additionalObjectives, report.bonusObjectives]
  .find(Array.isArray) || [];

function fieldOnly(report) {
  return missionDebriefFinds({ ...report, loot: array(report.loot)
    .filter(drop => drop && !['completion', 'partial', 'objective', 'bonus', 'objective-chest'].includes(drop.channel)) });
}

function PanelTitle({ title, icon = 'report', children }) {
  return <header className="dc-card-title">
    <DebriefIcon name={icon}/>
    <h2>{title}</h2>
    <i aria-hidden="true"/>
    {children}
  </header>;
}

function Panel({ title, icon, className = '', children, trailing }) {
  return <section className={('dc-card ' + className).trim()} aria-label={title}>
    <PanelTitle title={title} icon={icon}>{trailing}</PanelTitle>
    {children}
  </section>;
}

function Empty({ children, icon }) {
  return <div className="dc-empty dc-panel-empty">{icon && <DebriefIcon name={icon}/>}<p>{children}</p></div>;
}

function Pay({ report, finalized }) {
  return <div className="dc-pay-display">
    <strong>{ryo(cash(report))}</strong>
    <p>{payStatus(report, finalized)}</p>
  </div>;
}

function buildOverview(report, finalized) {
  const objective = report.objectiveResult || {};
  const events = [];
  const extracted = flatRecoveries(report).find(row => row.kind === 'courier-extraction') ||
    array(report.routineContacts?.entries).find(row => row.extraction);
  const courierHome = extraction(report) && (extracted || objective.primaryValue === 'Extracted at the lantern');
  if (courierHome) {
    // An extraction receipt can be issued only after securing the courier.
    events.push({ label: 'Courier secured' });
    events.push({
      label: 'Extracted at the lantern',
      keyLabel: present(objective.secondaryValue) || extracted?.extraction?.actorName ? 'Carrier' : null,
      value: present(objective.secondaryValue) ? objective.secondaryValue : extracted?.extraction?.actorName,
    });
  } else if (extraction(report)) {
    if (!noNumber(report.acceptedDay)) events.push({ label: 'Contract accepted', detail: 'Day ' + report.acceptedDay });
    events.push({ label: objective.choiceLabel || 'Courier not extracted', detail: objective.narrative || null, tone: 'warning' });
  } else {
    if (!noNumber(report.acceptedDay)) events.push({ label: 'Contract accepted', detail: 'Day ' + report.acceptedDay });
    events.push({
      label: objective.choiceLabel || objective.title || 'Mission outcome',
      detail: objective.narrative || (present(objective.result) ? objective.result : outcomeText(report)),
      keyLabel: present(objective.primaryValue) ? objective.primaryLabel : null,
      value: objective.primaryValue,
      tone: report.outcome === 'Failed' ? 'warning' : undefined,
    });
  }
  events.push({ label: finalized ? 'Report filed' : 'Ready to file', tone: finalized ? 'filed' : 'pending' });
  return events;
}

function Overview({ report, finalized }) {
  const finds = fieldOnly(report);
  const events = buildOverview(report, finalized);
  const fieldCount = finds.length + (amount(report.foundRyo) > 0 ? 1 : 0);
  return <div className="dc-grid dc-overview">
    <Panel title="Mission Event Record" icon="compass" className="dc-chronicle is-pine"
      trailing={<svg className="dc-cloud-flourish" viewBox="0 0 84 28" aria-hidden="true"><path d="M2 22h42c4 0 4-5 0-5H23c-4 0-4-5 0-5h48c4 0 4-5 0-5H48c-4 0-4-5 0-5h16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round"/></svg>}>
      <ol className="dc-timeline">
        {events.map((event, index) => <li key={index} data-tone={event.tone}>
          <span className="dc-event-pin" aria-hidden="true"/>
          <div><h3>{event.label}</h3>
            {event.keyLabel && present(event.value) && <p className="dc-event-fact">{event.keyLabel} <strong>{event.value}</strong></p>}
            {event.detail && <p className="dc-event-detail">{event.detail}</p>}
          </div>
        </li>)}
      </ol>
    </Panel>
    <Panel title="Contract Pay" icon="coin" className="dc-settlement">
      <Pay report={report} finalized={finalized}/>
      <div className="dc-rule"/>
      <PanelTitle title="Field Finds" icon="pouch"/>
      <div className="dc-overview-finds">
        <strong>{fieldCount ? number(fieldCount) + ' ' + plural(fieldCount, 'find') : 'None'}</strong>
        {fieldCount > 0 && <p>{finds.length === 1 && !report.foundRyo ? findTitle(finds[0]) : 'See Rewards for the complete list'}</p>}
      </div>
    </Panel>
  </div>;
}

function conditionLabel(person) {
  if (person.condition) return person.condition;
  if (person.hpPercent === 0) return 'Knocked out';
  if (noNumber(person.hpPercent)) return 'Not recorded';
  return person.hpPercent < 25 ? 'Severely battered' : person.hpPercent < 55 ? 'Injured / exhausted'
    : person.hpPercent < 80 ? 'Worn down' : 'Stable';
}

function rosterFor(run, report) {
  const source = array(report.resources).length ? array(report.resources) : array(report.actors);
  const member = [...array(run.squad)];
  const adapted = source.map(person => {
    return {
      ...person,
      name: (person.id === 'player-jonin' ? run.jonin?.name : null) || person.name || 'Squad member',
      hpPercent: !noNumber(person.hpPercent) ? clamp(person.hpPercent) : person.maxHp > 0 && !noNumber(person.hp) ? clamp(100 * person.hp / person.maxHp) : null,
      chakraPercent: !noNumber(person.chakraPercent) ? clamp(person.chakraPercent) : person.maxChakra > 0 && !noNumber(person.chakra) ? clamp(100 * person.chakra / person.maxChakra) : null,
    };
  });
  return fieldPortraitRoster({ ...run, squad: member }, adapted)
    .sort((a, b) => Number(b.id === 'player-jonin') - Number(a.id === 'player-jonin') || a.name.localeCompare(b.name));
}

function Meter({ label, value, colour }) {
  return <div className="dc-meter">
    <span>{label}</span>
    {noNumber(value) ? <span className="dc-meter-empty">Not recorded</span> : <>
      <progress max={100} value={clamp(value)} data-colour={colour} aria-label={label}/>
      <b>{Math.round(value)}%</b>
    </>}
  </div>;
}

function fatigueText(run, report, member, finalized) {
  if (member.id === 'player-jonin') return null;
  const student = array(run.squad).find(row => row.id === member.id);
  const stored = student?.development?.fatigue ?? student?.fatigue;
  if (report.engine && !noNumber(member.fatigue)) return 'Fatigue ' + number(member.fatigue);
  if (noNumber(stored) || noNumber(report.elapsedDays)) return null;
  const gain = 5 + amount(report.elapsedDays) + (report.dangerous ? 4 : 0) +
    (member.hpPercent === 0 ? 8 : !noNumber(member.hpPercent) && member.hpPercent < 40 ? 4 : 0);
  return finalized ? 'Fatigue ' + number(stored) : 'Fatigue ' + number(stored) + ' → ' + number(clamp(amount(stored) + gain));
}

function SquadMember({ run, report, person, finalized, wounded, selected, onSelect, progressId }) {
  const condition = conditionLabel(person);
  const tone = wounded || (person.hpPercent < 55 && !noNumber(person.hpPercent)) ? 'warning'
    : condition === 'Stable' ? 'stable' : 'neutral';
  const fatigue = fatigueText(run, report, person, finalized);
  const supplies = Object.entries(person.supplies || {}).filter(([, n]) => amount(n) > 0);
  return <article className="dc-squad-member" data-tone={tone} data-selected={selected ? 'true' : undefined}>
    <div className="dc-portrait-tile"><FieldConditionPortrait run={{ ...run, squad: array(run.squad) }} person={person}/></div>
    <div className="dc-member-copy">
      <div className="dc-member-top"><div>
        <h3><button type="button" className="dc-squad-select" aria-pressed={selected}
          aria-controls={progressId} onClick={(event) => onSelect(person.id, event.detail > 0)}>{person.name}</button></h3>
        <small>{person.rank}</small></div>
        <span className="dc-condition">{condition}</span></div>
      <Meter label="HP" value={person.hpPercent} colour="hp"/>
      <Meter label="Chakra" value={person.chakraPercent} colour="chakra"/>
      {(fatigue || supplies.length > 0) && <p className="dc-member-extra">
        {fatigue && <span>{fatigue}</span>}
        {supplies.length > 0 && <span>{supplies.map(([key, count]) => upperFirst(human(key)) + ' ' + number(count)).join(' · ')}</span>}
      </p>}
    </div>
  </article>;
}

function contributionCaption(run, report, entry, finalized) {
  if (!entry.capability || entry.actorId === 'player-jonin') return null;
  const member = array(run.squad).find(row => row.id === entry.actorId);
  if (!member) return null;
  const prior = amount(member.development?.fieldEvidence?.[entry.capability]);
  const tally = finalized ? prior : prior + array(report.contributions).filter(row => row.actorId === entry.actorId &&
    row.capability === entry.capability).length;
  return tally >= 3 ? 'Field application confirmed' : number(tally) + '/3 evidence';
}

function Squad({ run, report, finalized }) {
  const crew = rosterFor(run, report);
  const [selectedId, setSelectedId] = useState(null);
  const selected = crew.find(person => person.id === selectedId) || null;
  const gridRef = useRef(null);
  const progressId = useId();
  const showSquad = () => {
    gridRef.current?.querySelector('.dc-squad-select[aria-pressed="true"]')?.focus({ preventScroll: true });
    setSelectedId(null);
  };
  const chooseMember = (id, usingPointer) => {
    setSelectedId(id);
    const desktop = gridRef.current?.ownerDocument.defaultView;
    if (usingPointer && desktop?.matchMedia('(max-width: 700px)').matches) {
      desktop.requestAnimationFrame(() => gridRef.current?.querySelector('.dc-progress-card')?.scrollIntoView({ block: 'start' }));
    }
  };
  const clearOnBlank = (target) => {
    const selection = target.ownerDocument.getSelection();
    if (!selection || selection.isCollapsed) setSelectedId(null);
  };
  useEffect(() => {
    const viewport = gridRef.current?.closest('[role="tabpanel"]');
    if (!viewport) return;
    const onPaddingClick = (event) => {
      if (event.target === viewport) clearOnBlank(viewport);
    };
    const onEscape = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) setSelectedId(null);
    };
    viewport.addEventListener('click', onPaddingClick);
    viewport.addEventListener('keydown', onEscape);
    return () => {
      viewport.removeEventListener('click', onPaddingClick);
      viewport.removeEventListener('keydown', onEscape);
    };
  }, []);
  const belongsToFocus = id => !selected || id === selected.id;
  const medical = report.medicalRecords || campaignMedicalReportRows(report);
  const teamwork = !noNumber(report.teamworkGain) ? amount(report.teamworkGain) : report.outcome === 'Success' && !report.engine
    ? (report.dangerous ? 2 : 1) + (report.objectiveResult?.result === 'Excellent' ? 1 : 0) : 0;
  const gains = array(report.attributeGains).filter(row => amount(row.gain) > 0 && belongsToFocus(row.actorId));
  const hitIds = new Set(array(report.routineContacts?.entries).map(row => row.combatReportId).filter(Boolean));
  const technique = array(run.combatGrowth?.history).filter(row => hitIds.has(row.id))
    .flatMap(row => array(row.techniqueProgress)).filter(row => belongsToFocus(row.actorId));
  const evidence = array(report.contributions).filter((row, index, all) =>
    belongsToFocus(row.actorId) &&
    all.findIndex(candidate => candidate.actorId === row.actorId && candidate.capability === row.capability) === index);
  const otherGains = Object.entries(report.gains || {}).filter(([id]) => belongsToFocus(id)).flatMap(([id, rows]) =>
    Object.entries(rows || {}).filter(([, gain]) => amount(gain) > 0)
      .map(([label, gain]) => ({ id, label, gain, name: crew.find(person => person.id === id)?.name || 'Squad member' })));
  const hasProgress = gains.length || evidence.length || otherGains.length || technique.length;
  const techniqueItems = technique.map((row, index) => <li key={row.actorId + '-' + index}>
    {!selected && <><b>{row.actorName}</b> · </>}{row.techniqueLabel}
    {row.proficiencyAfter != null ? ' · ' + number(row.proficiencyAfter) + '% proficiency' : ' · ' + number(row.usesAfter) + ' recorded uses'}
  </li>);
  const clickBlankPanel = (event) => {
    if (!selected || !(event.target instanceof Element)) return;
    if (event.target.matches('.dc-squad-panel,.dc-condition-card,.dc-progress-card,.dc-roster,.dc-progress-content')) clearOnBlank(event.target);
  };

  return <div className="dc-grid dc-squad-panel" ref={gridRef} onClick={clickBlankPanel}>
    <Panel title="Squad Condition" icon="people" className="dc-condition-card"
      trailing={crew.length > 0 && <span className="dc-card-count">{crew.length} on record</span>}>
      {crew.length > 0 ? <div className="dc-roster">
        {crew.map(person => <SquadMember key={person.id} {...{ run, report, person, finalized }}
          selected={selected?.id === person.id} onSelect={chooseMember} progressId={progressId}
          wounded={array(medical).some(row => row.actorId === person.id && row.injury)}/>)}
      </div> : <Empty icon="people">No squad condition was recorded.</Empty>}
      {array(medical).length > 0 && <div className="dc-medical"><CampaignMedicalReport report={report}/></div>}
    </Panel>
    <Panel title="Squad Progress" icon="spark" className="dc-progress-card is-pine">
      <div id={progressId} className="dc-progress-content">
      <span className="dc-sr-status" role="status">{selected ? 'Showing progress for ' + selected.name : 'Showing squad progress'}</span>
      {selected ? <div className="dc-focused-member">
        <div><span className="dc-tiny-label">Member progress</span><h3 className="dc-focused-name">{selected.name}</h3></div>
        <button type="button" className="dc-show-squad" onClick={showSquad}>Show squad</button>
      </div> : (!report.engine || teamwork !== 0) && <div className="dc-stat-line"><span>Teamwork</span><strong>{teamwork ? signed(teamwork) : 'Unchanged'}</strong></div>}
      {gains.length > 0 && <div className="dc-notes" role="group" aria-label="Attribute gains"><h3>Attribute gains</h3>
        <ul>{gains.map((row, index) => <li key={row.actorId + '-' + row.attribute + '-' + index}>
          <span>{!selected && <><b>{row.name}</b> · </>}{row.attribute}</span><strong>{signed(row.gain)}</strong>
        </li>)}</ul></div>}
      {evidence.length > 0 && <div className="dc-notes"><h3>Field contributions</h3>
        <ul>{evidence.map((row, index) => <li key={row.actorId + '-' + index}><div>
          {!selected && <b>{row.actorName || 'Squad'}</b>}<p>{row.source || upperFirst(human(row.capability))}</p>
          {contributionCaption(run, report, row, finalized) && <small>{contributionCaption(run, report, row, finalized)}</small>}
        </div></li>)}</ul></div>}
      {otherGains.length > 0 && <div className="dc-notes"><h3>Field development</h3><ul>
        {otherGains.map((row, index) => <li key={row.id + '-' + index}><span>{!selected && row.name + ' · '}{upperFirst(human(row.label))}</span><strong>{signed(row.gain)}</strong></li>)}
      </ul></div>}
      {technique.length > 0 && (selected ? <div className="dc-notes"><h3>Encounter technique progress</h3><ul>{techniqueItems}</ul></div>
        : <details className="dc-details"><summary>Encounter technique progress</summary><ul>{techniqueItems}</ul></details>)}
      {!hasProgress && <p className="dc-hint">{finalized
        ? selected ? 'No individual progress was recorded on this mission.' : 'No additional advancement was recorded.'
        : selected ? 'No individual progress is recorded yet. Any attribute gains appear after filing.'
          : 'Any mission attribute gains appear after the report is filed.'}</p>}
      </div>
    </Panel>
  </div>;
}

function findTitle(card) {
  if (card.kind === 'gear') return equipmentById(card.id)?.label || upperFirst(human(card.id));
  if (card.kind === 'supply') return FIELD_ITEM_LIBRARY[card.id]?.label || upperFirst(human(card.id));
  if (card.kind === 'key') return upperFirst(human(card.id)) + ' Key';
  return card.label || 'Field item';
}

function findArt(card) {
  if (card.kind === 'gear') return chestItemArt('gear:' + card.id, equipmentById(card.id)?.art);
  if (card.kind === 'supply') return chestItemArt(card.id);
  if (card.kind === 'key') return treasureArtSrc(upperFirst(human(card.id)), 'key');
  return null;
}

function FindArtwork({ card }) {
  const [failed, setFailed] = useState(false);
  const art = findArt(card);
  return <span className="dc-find-art">
    {art && !failed ? <img src={art} alt="" onError={() => setFailed(true)}/> : <DebriefIcon name={card.kind === 'insight' ? 'spark' : card.kind === 'scroll' ? 'scroll' : card.kind === 'gear' ? 'shield' : card.kind === 'key' ? 'key' : 'pouch'}/>}
  </span>;
}

function rewardRows(report) {
  const loot = array(report.loot).filter(drop => drop && drop.channel !== 'objective-chest');
  const cards = missionDebriefFinds({ ...report, loot });
  const dropLabels = loot.filter(drop => drop.label && drop.rarity !== 'None' && !drop.technique &&
    !['left', 'pending'].includes(drop.status) && !Object.keys(drop.items || {}).length &&
    !Object.keys(drop.keys || {}).length && !drop.carriers?.some(carrier => Object.keys(carrier.items || {}).length));
  return [...cards, ...dropLabels.map((drop, index) => ({
    key: drop.id || 'reward-' + index, kind: 'label', label: drop.label,
    detail: drop.channel === 'completion' ? 'Report reward' : 'Field find',
  }))];
}

function rewardBreakdown(report) {
  const pay = report.reward || {};
  if (pay.total != null) return [
    ['Base compensation', pay.base],
    ['Objective adjustment', pay.objectiveAdjustment, true],
    ['Danger compensation', pay.dangerBonus, true],
  ].filter(([label, value]) => !noNumber(value) && (label === 'Base compensation' || amount(value) !== 0));
  return [
    ['Gross contract', pay.gross], ['Squad share', pay.squad], ['Dawn allocation', pay.dawn], ['Found in the field', report.foundRyo, true],
  ].filter(([, value]) => amount(value) !== 0);
}

function WalletIllustration() {
  return <div className="dc-wallet-art" aria-hidden="true">
    <DebriefIcon name="coin" className="dc-wallet-coin"/>
  </div>;
}

function BonusObjectiveRecord({ row, report, finalized, onOpenObjectiveChest }) {
  const opening = useRef(false);
  const receipt = useRef(null);
  useEffect(() => {
    if (opening.current && row?.rewardOpened) {
      opening.current = false;
      receipt.current?.focus({ preventScroll: true });
    }
  }, [row?.rewardOpened]);
  if (!row || typeof row === 'string') return <li><span>{row || 'Additional objective'}</span></li>;
  const label = row.label || row.title || row.description || 'Additional objective';
  if (row.reward?.type !== 'chest') return <li><span>{label}</span>
    <strong>{row.completed === true || row.met === true ? 'Met' : present(row.status) ? upperFirst(human(row.status)) : ''}</strong>
  </li>;
  const { tier, unlocked } = row.reward;
  const status = ['earned', 'missed'].includes(row.status) ? row.status : 'pending';
  const opened = finalized && status === 'earned' && row.rewardOpened === true;
  const canOpen = finalized && status === 'earned' && !opened && !!row.rewardDropId && !!onOpenObjectiveChest;
  const art = opened && tier === 'Bronze' ? '/images/wayside-cache/bronze-open.webp' : treasureArtSrc(tier, 'chest');
  const drop = array(report.loot).find(entry => row.rewardDropId && entry?.id === row.rewardDropId);
  let detail = status === 'earned' && !finalized ? 'File the report to open the chest.' : '';
  if (canOpen && unlocked) detail = 'No key required.';
  if (status === 'missed') detail = ({
    'consumables-used': 'The squad used a consumable item.',
    'mission-not-completed': 'The mission was not completed.',
    'usage-not-verified': 'Consumable use could not be verified.',
  })[row.reason] || 'The bonus chest was not awarded.';
  if (opened) detail = drop?.label ? 'Opened · ' + drop.label : 'Chest opened.';
  return <li className="dc-bonus-objective" data-status={status}>
    <span className="dc-bonus-art" aria-hidden="true">{art ? <img src={art} alt="" width="64" height="64"/> : <DebriefIcon name="chest"/>}</span>
    <div className="dc-bonus-copy">
      <strong>{label}</strong>
      <span>{unlocked ? 'Unlocked ' : ''}{tier} Chest</span>
      {detail && <small ref={opened ? receipt : undefined} tabIndex={opened ? -1 : undefined}>{detail}</small>}
      {canOpen && <button type="button" className="dc-bonus-open" onClick={() => {
        opening.current = true;
        onOpenObjectiveChest(row.id);
      }}>Open {tier} Chest</button>}
    </div>
    <span className="dc-bonus-status">{upperFirst(status)}</span>
  </li>;
}

function Rewards({ report, finalized, onOpenObjectiveChest }) {
  const finds = rewardRows(report);
  const breakdown = rewardBreakdown(report);
  const optional = optionalRows(report);
  const recovered = Object.entries(report.recoveredItems || {}).filter(([, value]) => amount(value) > 0);
  return <div className="dc-grid dc-rewards-panel">
    <Panel title="Contract Settlement" icon="coin" className="dc-payout-card is-pine">
      <div className="dc-wallet-hero"><WalletIllustration/><Pay report={report} finalized={finalized}/></div>
      {breakdown.length > 0 && <dl className="dc-money-lines">
        {breakdown.map(([name, value, sign]) => <div key={name}><dt>{name}</dt>
          <dd>{sign ? signed(value) + ' ryō' : ryo(value)}</dd></div>)}
      </dl>}
      {!noNumber(report.reputationChange) && <div className="dc-standing-note">
        <DebriefIcon name="ribbon"/><span>Village standing</span><strong>Reputation {signed(report.reputationChange)}</strong>
      </div>}
    </Panel>
    <Panel title="Finds & Rewards" icon="pouch" className="dc-reward-list"
      trailing={finds.length > 0 && <span className="dc-card-count">{number(finds.length)} {plural(finds.length, 'entry')}</span>}>
      {optional.length > 0 && <section className="dc-notes dc-bonus-record" aria-label="Additional objectives">
        <h3>Additional objectives</h3>
        <ul>{optional.map((row, index) => <BonusObjectiveRecord row={row} key={row?.id || index} report={report}
          finalized={finalized} onOpenObjectiveChest={onOpenObjectiveChest}/>)}</ul>
      </section>}
      {finds.length ? <ul className="dc-finds" aria-label="Finds and report rewards">{finds.map(card => <li key={card.key}>
        <FindArtwork card={card}/><div><h3>{findTitle(card)}{card.count != null && ' ×' + number(card.count)}</h3><p>{card.detail}</p></div>
      </li>)}</ul> : <Empty icon="pouch">{finalized ? optional.length ? 'No other finds or item rewards were recorded.' : 'No finds or item rewards were recorded.' : 'No finds recorded. Any completion rewards appear after filing.'}</Empty>}
      {recovered.length > 0 && <div className="dc-notes"><h3>Recovered supplies</h3><ul>
        {recovered.map(([id, count]) => <li key={id}><span>{FIELD_ITEM_LIBRARY[id]?.label || upperFirst(human(id))}</span><strong>×{number(count)}</strong></li>)}
      </ul></div>}
    </Panel>
  </div>;
}

function FieldRecord({ report, finalized }) {
  const recoveries = flatRecoveries(report);
  const notes = array(report.log).map(eventText).filter(Boolean);
  const warnings = array(report.warnings).map(eventText).filter(Boolean);
  const objective = report.objectiveResult || {};
  const location = array(report.contributions).find(row => row.node)?.node || report.destination;
  const dedupe = new Set();
  const points = [[objective.primaryLabel, objective.primaryValue], [objective.secondaryLabel, objective.secondaryValue]]
    .filter(([label, value]) => label && present(value));
  const refs = recoveries.filter(row => {
    const key = row.message || row.label;
    if (!key || dedupe.has(key)) return false;
    dedupe.add(key);
    return true;
  });
  const hasContacts = report.routineContacts && typeof report.routineContacts === 'object';
  const hooks = array(report.relationshipHooks);
  const injuries = array(report.injuryNotes);
  const chart = objective.archetype === REED_CROSSING_ARCHETYPE && report.outcome === 'Success';
  return <div className="dc-grid dc-field-panel">
    <Panel title="Field Journal" icon="map" className="dc-field-journal is-pine">
      {(objective.title || report.objective) && <section className="dc-objective-block">
        <div><span className="dc-tiny-label">Primary objective</span><h3>{objective.title || report.objective}</h3></div>
        {objective.result && <span className="dc-objective-chip">{objective.result}</span>}
        {objective.narrative && <p>{objective.narrative}</p>}
        {points.length > 0 && <dl>{points.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>}
      </section>}
      {refs.length > 0 && <div className="dc-notes"><h3>Battlefield recoveries</h3><ul>
        {refs.map((row, index) => <li key={index}><DebriefIcon name={row.kind === 'courier-extraction' ? 'check' : 'pouch'}/>
          <span>{row.message === objective.narrative ? row.label : row.message || row.label}</span></li>)}
      </ul></div>}
      {notes.length > 0 && <details className="dc-details"><summary>Mission notes</summary><ol>
        {notes.map((note, index) => <li key={index}>{note}</li>)}
      </ol></details>}
      {!objective.title && !report.objective && !refs.length && !notes.length &&
        <Empty icon="map">No additional field events were recorded.</Empty>}
    </Panel>
    <Panel title="Village Record" icon="scroll" className="dc-village-record">
      <div className="dc-record-dates">
        {!noNumber(report.completedDay) && <div><span>{finalized ? 'Returned to Dawn' : 'Return to Dawn'}</span><strong>Day {report.completedDay}</strong></div>}
        {!noNumber(report.elapsedDays) && <div><span>Travel elapsed</span><strong>{number(report.elapsedDays)} {plural(amount(report.elapsedDays), 'day')}</strong></div>}
      </div>
      {location && <div className="dc-stat-line"><span>Location</span><strong>{location}</strong></div>}
      {!noNumber(report.reputationChange) && <div className="dc-stat-line"><span>Reputation</span><strong>{signed(report.reputationChange)}</strong></div>}
      {hasContacts && <div className="dc-stat-line"><span>Contacts</span>
        <strong>{number(report.routineContacts.victories)} resolved · {number(report.routineContacts.avoided)} avoided
          {amount(report.routineContacts.defeats) > 0 && ' · ' + number(report.routineContacts.defeats) + ' defeats'}</strong></div>}
      {(report.dangerResult || warnings.length > 0 || injuries.length > 0) && <div className="dc-notes dc-warnings"><h3>Incident notes</h3><ul>
        {report.dangerResult && <li><DebriefIcon name="warning"/><span>Unexpected opposition recorded.</span></li>}
        {warnings.map((warning, index) => <li key={index}><DebriefIcon name="warning"/><span>{warning}</span></li>)}
        {injuries.map((row, index) => <li key={'injury-' + index}><DebriefIcon name="injury"/><span>{row.actorName}: {row.note || row.condition}</span></li>)}
      </ul></div>}
      {hooks.length > 0 && <details className="dc-details"><summary>{hooks.length} {plural(hooks.length, 'relationship memory')}</summary><ul>
        {hooks.map((row, index) => <li key={row.id || index}><b>{row.fromName} → {row.towardName}</b> · {row.note}</li>)}
      </ul></details>}
      {chart && <p className="dc-hint">{finalized ? 'Tomoe’s chart is available in the village.' : 'File the report to make Tomoe’s chart available in the village.'}</p>}
      <p className="dc-hint">{filesOnConfirmation(finalized)}</p>
    </Panel>
  </div>;
}

export function DebriefPanels({ run = {}, report = {}, tab = 'overview', finalized = false, onOpenObjectiveChest }) {
  switch (tab) {
    case 'squad': return <Squad {...{ run, report, finalized }}/>;
    case 'rewards': return <Rewards {...{ report, finalized, onOpenObjectiveChest }}/>;
    case 'field': return <FieldRecord {...{ report, finalized }}/>;
    default: return <Overview {...{ report, finalized }}/>;
  }
}
