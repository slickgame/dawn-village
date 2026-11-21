import React, { useEffect, useRef, useState } from 'react';
import { getGeninPortrait, getGeninBattleAsset } from './geninAssets.js';
import { getJoninPortrait, getJoninExactRearAsset } from './joninAssets.js';
import { getDiscoveryRows } from './trainingDiscovery.js';
import { campaignFighterUnavailable } from './hospitalCare.js';
import './overlook-hub.css';

const PREFERENCES_KEY = 'dawn-village-overlook-panel-v1';
const NAVIGATION = [
  ['missions', 'Mission Board'], ['squad', 'Squad Records'],
  ['equipment', 'Equipment'], ['relationships', 'Relationships'], ['bingo', 'Bingo Book'], ['travel', 'Travel'],
  ['hospital', 'Hospital'], ['pairPractice', 'Pair Practice'], ['mapRoom', 'Map Room']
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

export function HomeHub({ run, onTitle, onSquad, onNavigate = {}, resumeBattle }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const [collapsed, setCollapsed] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [preferenceError, setPreferenceError] = useState('');
  const [scenePage, setScenePage] = useState(0);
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
  const canPractice = downtime && typeof onNavigate.pairPractice === 'function';
  const canVisitMapRoom = downtime && typeof onNavigate.mapRoom === 'function';
  const links = NAVIGATION.filter(([id]) => id === 'pairPractice' ? canPractice : id === 'mapRoom' ? canVisitMapRoom : true);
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
  function navigate(id) {
    if (id === 'squad') onSquad?.();
    else onNavigate[id]?.();
  }
  return <main className="dv-overlook" style={{ '--squad-width': `${preferences.width}px`, '--squad-height': `${preferences.height}px` }}>
    <img className="dv-overlook-background" src={`${import.meta.env.BASE_URL}images/hub/village-overlook.webp`} alt="" fetchPriority="high" />
    <header className="dv-overlook-header">
      <div className="dv-overlook-brand">Village in the Dawn</div><h1>Squad {run.squadNumber}</h1>
      <dl><div><dt>Day</dt><dd>{run.day}</dd></div><div><dt>Teamwork</dt><dd>{run.teamwork ?? 0}</dd></div></dl>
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
            }}>↘</button>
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
    <footer className="dv-overlook-navigation"><span>COMMAND MENU</span><nav aria-label="Village navigation" style={{ '--village-links': links.length }}>
      {links.map(([id, label]) => <button type="button" key={id} disabled={id === 'squad' ? !onSquad : !onNavigate[id]} onClick={() => navigate(id)}>{label}</button>)}
    </nav></footer>
  </main>;
}
