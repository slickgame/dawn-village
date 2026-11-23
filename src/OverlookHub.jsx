import React, { useEffect, useRef, useState } from 'react';
import { getGeninPortrait, getGeninBattleAsset } from './geninAssets.js';
import { getJoninPortrait, getJoninExactRearAsset } from './joninAssets.js';
import { getDiscoveryRows } from './trainingDiscovery.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import { pairPracticeChoices } from './pairPractice.js';
import { CalendarIcon, CampaignCalendar } from './CampaignCalendar.jsx';
import './overlook-hub.css';

const PREFERENCES_KEY = 'dawn-village-overlook-panel-v1';
const NAVIGATION = [
  { id: 'missions', label: 'Mission Board', detail: 'Browse contracts' },
  { id: 'squad', label: 'Squad', detail: 'Records & equipment', icon: 'M8.2 10.4a3.7 3.7 0 1 0 0-7.4 3.7 3.7 0 0 0 0 7.4Zm8.8-1a3 3 0 1 0 0-6m-15 17v-4.5c0-4 12-4 12 0v4.5m3-6.8c3 0 5 1.2 5 3.4v3.4' },
  { id: 'village', label: 'Village', detail: 'Local services', icon: 'M2.4 13 7 8.4l4.7 4.6m-7.8-1.5v8h6.4v-8m.9-2.7 5-5 5.5 5.4m-9-1.5v11.8h6.5V7.7M6.8 16.8v2.7m9.3-4.8v4.8m1.5-9.3h-2.8' },
  { id: 'travel', label: 'Travel', detail: 'Outside Dawn', icon: 'M12 2v3m0 14v3M2 12h3m14 0h3m-1.5 0a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0ZM8 16l2.1-5.9L16 8l-2.1 5.9Z' }
];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
function readPreferences() {
  try {
    const data = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
    return { width: clamp(Number(data?.width) || 320, 280, 520), height: clamp(Number(data?.height) || 610, 260, 900), details: data?.details === true };
  } catch { return { width: 320, height: 610, details: false }; }
}
function Portrait({ src, name }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? <img className="dv-overlook-portrait" src={src} alt="" onError={() => setFailed(true)} />
    : <span className="dv-overlook-portrait dv-overlook-initials" aria-hidden="true">{name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('')}</span>;
}
function memberCondition(run, member, leader) {
  if (member.hospitalStay) return 'Hospital · discharge day ' + member.hospitalStay.dischargeDay;
  if (member.hospitalized) return 'In hospital';
  const resource = run.missions?.activeMission?.resources?.allies?.[leader ? 'player-jonin' : member.id];
  if (resource) {
    const ratio = Number(resource.hpRatio ?? 1);
    return ratio <= 0 ? 'Knocked out in field' : ratio < .55 ? 'Injured in field' : 'On assignment';
  }
  if (member.injuries?.length) return member.injuries.length + (member.injuries.length === 1 ? ' field wound' : ' field wounds');
  return leader ? 'Jonin leader' : `Fatigue ${Math.round(member.development?.fatigue ?? 0)}`;
}

function Icon({ path, className }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

function CommandDirectory({ title, choices, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (title && !dialog.open) dialog.showModal();
  }, [title]);

  return <dialog ref={dialogRef} className="dv-command-directory" id="dv-command-directory"
    aria-labelledby="dv-command-directory-title" onClose={onClose}>
    <header>
      <h2 id="dv-command-directory-title">{title}</h2>
      <button type="button" aria-label={`Close ${title} menu`} onClick={() => dialogRef.current.close()}>×</button>
    </header>
    <ul>{choices.map(({ label, onSelect }) => <li key={label}>
      <button type="button" disabled={!onSelect} onClick={() => { dialogRef.current.close(); onSelect(); }}>
        {label}<Icon path="m9 6 6 6-6 6" />
      </button>
    </li>)}</ul>
  </dialog>;
}

export function HomeHub({ run, onTitle, onSquad, onNavigate = {}, resumeBattle }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const [collapsed, setCollapsed] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [preferenceError, setPreferenceError] = useState('');
  const [scenePage, setScenePage] = useState(0);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [directory, setDirectory] = useState(null);
  const panelRef = useRef(null);
  const drag = useRef(null);
  const squad = run.squad || [];
  const leader = { ...run.jonin, id: 'player-jonin', name: run.jonin?.name?.trim() || 'Unnamed Jonin' };
  const members = [leader, ...squad];
  const pages = Math.ceil(members.length / 4);
  const page = Math.min(scenePage, pages - 1);
  const shown = members.slice(page * 4, page * 4 + 4).filter(member => !campaignFighterUnavailable(member));
  const discoveries = squad.reduce((sum, student) => sum + getDiscoveryRows(student).length, 0);
  const activeMission = run.missions?.activeMission;
  const reedMap = run.missions?.reedCrossingMap;
  const verifiedReedMap = reedMap?.status === 'surveyed';
  const directive = activeMission ? activeMission.title || 'Continue your assignment' : 'Choose an assignment from the Mission Board';
  const downtime = !activeMission && !resumeBattle;
  const canVisitMapRoom = downtime && typeof onNavigate.mapRoom === 'function';
  const day = run.day ?? 1;
  const choices = directory === 'squad' ? [
    { label: 'Squad Records', onSelect: onSquad && (() => onSquad()) },
    { label: 'Relationships', onSelect: onNavigate.relationships },
    { label: 'Equipment', onSelect: onNavigate.equipment },
    ...(downtime && onNavigate.pairPractice && pairPracticeChoices(run).length
      ? [{ label: 'Pair Practice', onSelect: onNavigate.pairPractice }] : [])
  ] : directory === 'village' ? [
    { label: 'Hospital', onSelect: onNavigate.hospital },
    ...(canVisitMapRoom ? [{ label: 'Map Room', onSelect: onNavigate.mapRoom }] : [])
  ] : [];
  function changePreferences(patch) {
    setPreferences(current => ({ ...current, ...patch }));
  }
  useEffect(() => {
    try { localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)); setPreferenceError(''); }
    catch { setPreferenceError('Panel changes apply for this visit but could not be saved.'); }
  }, [preferences]);
  function beginResize(event) {
    if (event.button !== 0) return;
    const box = panelRef.current.getBoundingClientRect();
    drag.current = { x: event.clientX, y: event.clientY, width: box.width, height: box.height };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function resize(event) {
    if (!drag.current) return;
    changePreferences({ width: clamp(drag.current.width + event.clientX - drag.current.x, 280, 520), height: clamp(drag.current.height + event.clientY - drag.current.y, 260, 900) });
  }
  function endResize() { drag.current = null; }
  return <main className="dv-overlook" style={{ '--squad-width': `${preferences.width}px`, '--squad-height': `${preferences.height}px` }}>
    <img className="dv-overlook-background" src={`${import.meta.env.BASE_URL}images/hub/village-overlook.webp`} alt="" fetchPriority="high" />
    <header className="dv-overlook-header">
      <div className="dv-overlook-brand">
        <svg className="dv-overlook-crest" viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="5"
          strokeLinecap="round" aria-hidden="true"><path d="M10 34h44M32 22V10M21 24l-6-9M43 24l6-9" /></svg>
        Village in the Dawn
      </div>
      <h1>Squad {run.squadNumber}</h1>
      <dl><div><dt className="dv-overlook-sr-only">Campaign date</dt><dd>
        <button className="dv-overlook-day" type="button" aria-label={`Open calendar, Day ${day}`}
          aria-haspopup="dialog" aria-controls="dv-campaign-calendar" aria-expanded={calendarOpen}
          onClick={event => { event.currentTarget.focus(); setCalendarOpen(true); }}>
          <CalendarIcon /> Day {day}
        </button>
      </dd></div><div><dt>Teamwork</dt><dd>{run.teamwork ?? 0}</dd></div></dl>
      <button type="button" onClick={onTitle}>Title</button>
    </header>
    <div className="dv-overlook-stage">
      <aside ref={panelRef} className={`dv-overlook-squad${collapsed ? ' is-collapsed' : ''}`} aria-label="Your squad">
        <header className="dv-overlook-panel-head"><h2>Your Squad <small>{members.length}</small></h2>
          <button type="button" aria-expanded={!collapsed} aria-controls="dv-overlook-roster" onClick={() => setCollapsed(value => !value)}>{collapsed ? 'Show' : 'Hide'}</button>
        </header>
        <div id="dv-overlook-roster" className="dv-overlook-panel-body" hidden={collapsed}>
          <div className="dv-overlook-panel-tools">
            <button type="button" aria-pressed={preferences.details} onClick={() => changePreferences({ details: !preferences.details })}>{preferences.details ? 'Less detail' : 'More detail'}</button>
            <button type="button" aria-expanded={adjusting} aria-controls="dv-overlook-adjust" onClick={() => setAdjusting(value => !value)}>Panel size</button>
          </div>
          <div className="dv-overlook-roster" role="region" aria-label="Squad members" tabIndex={0}>
          {adjusting && <div id="dv-overlook-adjust" className="dv-overlook-adjust">
            <label>Width <input aria-label="Squad panel width" type="range" min="280" max="520" step="10" value={preferences.width} onChange={event => changePreferences({ width: Number(event.target.value) })} /></label>
            <label>Height <input aria-label="Squad panel height" type="range" min="260" max="900" step="10" value={preferences.height} onChange={event => changePreferences({ height: Number(event.target.value) })} /></label>
            <button type="button" onClick={() => changePreferences({ width: 320, height: 610 })}>Reset size</button>
          </div>}
            {members.map((member, index) => {
              const isLeader = index === 0;
              const name = member.name || 'Unnamed ninja';
              const portrait = isLeader ? getJoninPortrait() : getGeninPortrait(member);
              const affinity = isLeader ? member.affinity : member.visible?.affinity;
              const insights = isLeader ? [] : getDiscoveryRows(member);
              return <article className="dv-overlook-member" key={member.id || `member-${index}`}>
                <div className="dv-overlook-member-summary">
                  <Portrait src={portrait} name={name} />
                  <div>{isLeader ? <h3>{name}</h3> : <button type="button" className="dv-overlook-name" onClick={() => onSquad?.(member.id)} aria-label={`Open ${name}'s Genin record`}>{name}</button>}
                    <p>{memberCondition(run, member, isLeader)}</p>
                    <span className="dv-overlook-affinity">{affinity || 'Untested'} affinity</span>
                    {onNavigate.hospital && (member.hospitalStay || member.hospitalized || member.injuries?.length > 0) &&
                      <button type="button" className="dv-overlook-hospital" onClick={onNavigate.hospital}>Visit Hospital</button>}
                  </div>
                </div>
                {preferences.details && <div className="dv-overlook-member-details">
                  {isLeader ? <p>{[member.primary, member.specialty || member.secondary, member.mentorStyle && `${member.mentorStyle} mentor`].filter(Boolean).join(' · ') || 'Squad leader'}</p>
                    : <><p>{member.rank || 'Genin'}{member.background ? ` · ${member.background}` : ''}</p>
                      <p>{insights.length} {insights.length === 1 ? 'insight' : 'insights'} recorded</p>
                      {insights.slice(0, 3).map((row, i) => <p key={i}>{row.status}: {row.label} · {row.read}</p>)}
                      <button type="button" onClick={() => onSquad?.(member.id)}>View full record</button></>}
                </div>}
              </article>;
            })}
          </div>
          <footer className="dv-overlook-panel-footer">{discoveries} {discoveries === 1 ? 'insight' : 'insights'} recorded</footer>
          {preferenceError && <p className="dv-overlook-preference-error" role="status">{preferenceError}</p>}
          <button type="button" className="dv-overlook-resize" aria-label="Resize squad panel; arrow keys adjust width and height" onPointerDown={beginResize} onPointerMove={resize} onPointerUp={endResize} onPointerCancel={endResize} onLostPointerCapture={endResize}
            onKeyDown={event => {
              const delta = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[event.key];
              if (!delta) return;
              event.preventDefault(); changePreferences({ width: clamp(preferences.width + delta[0], 280, 520), height: clamp(preferences.height + delta[1], 260, 900) });
            }}><Icon path="M5 5l14 14m-7 0h7v-7M5 12V5h7" /></button>
        </div>
      </aside>
      <aside className="dv-overlook-directives" aria-label="Current directive">
        <div className="dv-overlook-directive"><h2>Current Directive</h2><p>{directive}</p></div>
        {resumeBattle && <button className="m4-resume-battle dv-overlook-resume" type="button" onClick={resumeBattle.onResume}><span>Autosave available · Round {resumeBattle.round}</span><b>Resume {resumeBattle.label}</b></button>}
        {reedMap && !activeMission && !resumeBattle && <details className="dv-overlook-map">
          <summary>Tomoe’s Reed Crossing chart</summary>
          <img src={`${import.meta.env.BASE_URL}images/reed-crossing-survey-v205.webp`} alt="Reed Crossing footbridge at dawn" loading="lazy" />
          <p className="dv-overlook-map-status">{verifiedReedMap ? 'Verified route' : 'Temporary detour'} · Day {reedMap.filedDay}</p>
          <p>{verifiedReedMap
            ? 'Tomoe marked the safe waterline approach. Ferry families can use the crossing again.'
            : 'Tomoe marked the dry high bank. The old waterline path still needs a survey.'}</p>
          {canVisitMapRoom && <button type="button" onClick={onNavigate.mapRoom}>Visit Map Room</button>}
        </details>}
      </aside>
      <section className="dv-overlook-scene" aria-label="Squad on the terrace">
        <div className="dv-overlook-characters">
          {shown.map(member => {
            const src = member.id === 'player-jonin' ? getJoninExactRearAsset('idle') : getGeninBattleAsset(member, 'rear', 'idle');
            return src ? <img key={member.id} src={src} alt={`${member.name}, rear view`} onError={event => { event.currentTarget.style.visibility = 'hidden'; }} /> : null;
          })}
        </div>
        {pages > 1 && <div className="dv-overlook-scene-pages"><button type="button" aria-label="Previous terrace group" disabled={page === 0} onClick={() => setScenePage(page - 1)}>‹</button><span aria-live="polite">Group {page + 1} of {pages}</span><button type="button" aria-label="Next terrace group" disabled={page === pages - 1} onClick={() => setScenePage(page + 1)}>›</button></div>}
      </section>
    </div>
    <footer className="dv-overlook-navigation"><nav aria-label="Village navigation">
      {NAVIGATION.map(({ id, label, detail, icon }) => {
        const grouped = id === 'squad' || id === 'village';
        const enabled = id === 'squad' ? onSquad || onNavigate.relationships || onNavigate.equipment
          : id === 'village' ? onNavigate.hospital || canVisitMapRoom : onNavigate[id];
        return <button type="button" key={id} className={id === 'missions' ? 'dv-command-primary' : undefined}
          aria-label={label} disabled={!enabled} aria-haspopup={grouped ? 'dialog' : undefined}
          aria-expanded={grouped ? directory === id : undefined} aria-controls={grouped ? 'dv-command-directory' : undefined}
          onClick={grouped ? event => { event.currentTarget.focus(); setDirectory(id); } : onNavigate[id]}>
          {icon ? <span className="dv-command-seal"><Icon path={icon} /></span> :
            <span className="dv-command-medallion" aria-hidden="true" />}
          <span className="dv-command-copy"><strong>{label}</strong><small>{detail}</small></span>
          <Icon className="dv-command-chevron" path="m9 6 6 6-6 6" />
        </button>;
      })}
    </nav></footer>
    <CommandDirectory title={directory && (directory === 'squad' ? 'Squad' : 'Village')} choices={choices} onClose={() => setDirectory(null)} />
    <CampaignCalendar run={run} open={calendarOpen} onClose={() => setCalendarOpen(false)} />
  </main>;
}
