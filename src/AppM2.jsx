import JoninCreator from './JoninCreator.jsx';
import React, { useEffect, useRef, useState } from 'react';
import TitleScreen from './TitleScreen.jsx';
import { generateSquad, makeSeed } from './generator.js';
import { getDiscoveryRows } from './training.js';
import { getTechniqueProgressRows } from './techniqueLearning.js';
import { ensurePrototypeVisuals, getGeninAsset, getPrototypeVisualLabel } from './geninAssets.js';
import './m2.css';
import './genin-introductions.css';
import { HomeHub } from './OverlookHub.jsx';
import { ensureIntegratedRun } from './trainingIntegration.js';
import { createCampaign, listCampaigns, markCampaignPlayed, readCampaign, saveCampaign } from './campaignSaves.js';

const MILESTONE = 'M2';
const INTRO_ART = `${import.meta.env.BASE_URL}images/`;
const INTRO_ICONS = `${INTRO_ART}creator/assignment-brief/`;
const INTRO_AFFINITIES = new Set(['fire', 'water', 'wind', 'earth', 'lightning']);
const INTRO_DISCIPLINES = new Set(['ninjutsu', 'taijutsu', 'genjutsu']);

function Crest({ size = 36, dark = false }) {
  const stroke = dark ? '#21182e' : '#f3edf7';
  return (
    <svg width={size} height={size} viewBox="0 0 64 48" aria-label="Dawn Village crest">
      <g fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round">
        <line x1="10" y1="34" x2="54" y2="34" />
        <line x1="32" y1="22" x2="32" y2="10" />
        <line x1="21" y1="24" x2="15" y2="15" />
        <line x1="43" y1="24" x2="49" y2="15" />
      </g>
    </svg>
  );
}

function hydrateRun(run) { return run ? ensurePrototypeVisuals(ensureIntegratedRun(run)) : null; }

function getFirstImpression(student) {
  return student.firstImpression || 'Still difficult to read from a first meeting.';
}

function getBestAcademyRead(student) {
  const weights = { Excellent: 5, 'Above Average': 4, Average: 3, 'Needs Work': 2, Unknown: 0 };
  const ranked = Object.entries(student.visible.disciplines)
    .filter(([, value]) => value !== 'Unknown')
    .sort((a, b) => (weights[b[1]] || 0) - (weights[a[1]] || 0));
  if (!ranked.length || (weights[ranked[0][1]] || 0) <= 3) return 'No clear standout';
  return ranked[0][0];
}

function StudentAvatar({ student, large=false, fullBody=false }) {
  const [artFailed, setArtFailed] = useState(false);
  const art = getGeninAsset(student, fullBody ? 'fullBody' : 'portrait');
  if (art && !artFailed) {
    return (
      <div className={`student-avatar has-art ${large ? 'large' : ''} ${fullBody ? 'fullbody' : ''}`}>
        <img src={art} alt={student.name} onError={() => setArtFailed(true)} />
      </div>
    );
  }
  const hue = student.visualProfile?.marker ?? student.appearance?.marker ?? 260;
  return <div className={`student-avatar ${large ? 'large' : ''}`} style={{'--h': hue}}><div className="avatar-hair"></div><div className="avatar-face"></div><div className="avatar-band"><Crest size={large?26:20}/></div><div className="avatar-body"></div></div>;
}

function Reveal({ run, onAccept, saveError }) {
  const [revealed, setRevealed] = useState(0);
  const nameRef = useRef(null);
  const current = run.squad[revealed];
  const done = revealed === 2;
  const affinity = current.visible.affinity;
  const element = affinity?.toLowerCase();
  const academyRead = getBestAcademyRead(current);
  const discipline = academyRead.toLowerCase();
  const facts = [
    { label: 'Background', value: current.background, icon: 'disciplines', art: 'title/gate-background.webp' },
    {
      label: 'Affinity', value: affinity,
      icon: INTRO_AFFINITIES.has(element) ? element : 'disciplines',
      art: INTRO_AFFINITIES.has(element) ? `creator/affinity/${element}-detail.webp` : 'title/dossier/cloth.webp',
    },
    {
      label: 'Best Academy Read', value: academyRead, icon: 'equipment',
      art: INTRO_DISCIPLINES.has(discipline) ? `creator/disciplines/${discipline}.webp` : 'title/dossier/cloth.webp',
    },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
    nameRef.current?.focus({ preventScroll: true });
  }, [revealed]);

  return (
    <main className="genin-intro">
      <header className="genin-intro-header">
        <div className="genin-intro-heading">
          <span className="genin-intro-crest"><Crest size={48}/></span>
          <p>Dawn Command Headquarters</p>
        </div>
        <div className="genin-intro-steps">
          <p>Student {revealed + 1} of 3</p>
          <ol aria-label="Genin introductions">
            {run.squad.slice(0, 3).map((student, index) => (
              <li key={student.id} aria-current={index === revealed ? 'step' : undefined}>
                <span aria-hidden="true">{index < revealed ? '✓' : index + 1}</span>
                <span className="genin-intro-sr-only">Student {index + 1}{index < revealed ? ', met' : ''}</span>
              </li>
            ))}
          </ol>
        </div>
      </header>
      <div className="genin-intro-stage">
        <div className="genin-intro-art">
          <StudentAvatar key={current.id} student={current} large fullBody/>
        </div>
        <section className="genin-intro-dossier" aria-labelledby="genin-intro-title">
          <h1 id="genin-intro-title">Squad Assignment Approved</h1>
          <div className="genin-intro-identity">
            <p className="genin-intro-label">Academy Graduate</p>
            <h2 id="genin-intro-name" ref={nameRef} tabIndex={-1}>{current.name}</h2>
            <p className="genin-intro-meta">Age {current.age} · {current.gender} · Genin</p>
          </div>
          <div className="genin-intro-notes">
            <div className="genin-intro-record">
              <h3><img src={`${INTRO_ICONS}foundations.webp`} alt=""/>Academy Record</h3>
              <blockquote>“{current.academyRecord}”</blockquote>
            </div>
            <div className="genin-intro-impression">
              <h3><img src={`${INTRO_ICONS}identity.webp`} alt=""/>First Impression</h3>
              <p>{getFirstImpression(current)}</p>
            </div>
          </div>
          <dl className="genin-intro-facts" aria-label="Student details">
            {facts.map(({ label, value, icon, art }) => (
              <div key={label} style={{ '--intro-fact-art': `url("${INTRO_ART}${art}")` }}>
                <dt><img src={`${INTRO_ICONS}${icon}.webp`} alt=""/>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <footer className="genin-intro-footer">
            <p className="genin-intro-note">Your squad is assigned for this campaign.</p>
            <button className="genin-intro-next" type="button" onClick={() => done ? onAccept() : setRevealed(revealed + 1)}>
              {done ? 'Accept Assignment' : 'Meet Next Student'}<span className="genin-intro-arrow" aria-hidden="true"/>
            </button>
            {saveError && <p className="genin-intro-error" role="alert">{saveError}</p>}
          </footer>
        </section>
      </div>
    </main>
  );
}

function RatingList({ values, raw = false }) {
  return <div className="rating-list">{Object.entries(values).map(([k,v]) => <div key={k}><span>{k}</span>{raw ? <code>{v}</code> : <strong className={`rating rating-${String(v).replace(/\s/g,'-').toLowerCase()}`}>{v}</strong>}</div>)}</div>;
}

function DiscoveryList({ student }) {
  const rows = getDiscoveryRows(student);
  if (!rows.length) return <p className="muted">No training discoveries yet.</p>;
  return <div className="discovery-list">{rows.map((d,i)=><div key={`${d.label}-${i}`}><span>{d.label}</span><b className={`discovery-${d.status.toLowerCase()}`}>{d.status}: {d.read}</b></div>)}</div>;
}

function TechniqueProgressList({ student }) {
  const rows = getTechniqueProgressRows(student);
  if (!rows.length) return <p className="muted">No partially learned techniques yet.</p>;
  return <div className="technique-progress-list">{rows.map(row => <div key={row.label}><span><b>{row.label}</b><small>{row.technique?.rank ? `${row.technique.rank}-rank · ` : ''}{row.technique?.type || row.technique?.category}</small></span><strong>{row.progress}%</strong></div>)}</div>;
}

function StudentDetail({ student, onClose, dev }) {
  const visual = student.visualProfile || { designStatus: 'legacy placeholder', artSeed: 'not generated in M1 save', build: student.appearance?.build, palette: student.appearance?.palette, headbandPlacement: student.appearance?.headband };
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <article className="student-detail" onMouseDown={e=>e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="detail-top"><StudentAvatar student={student} large/><div><p className="eyebrow">Genin Record</p><h1>{student.name}</h1><p>{student.age} years old · {student.gender} · {student.rank}</p><div className="chip-row"><span>{student.background}</span><span>Affinity: {student.visible.affinity}</span><span>Fatigue: {Math.round(student.development?.fatigue ?? 0)}</span></div><div className="first-impression compact"><b>First impression</b><span>{getFirstImpression(student)}</span></div></div></div>
        <div className="detail-grid">
          <section><p className="eyebrow">Visible Record</p><h3>Disciplines</h3><RatingList values={student.visible.disciplines}/><h3>Known Techniques</h3><div className="technique-list">{student.visible.techniques.map(t=><span key={t}>{t}</span>)}</div><h3>Learning Progress</h3><TechniqueProgressList student={student}/><h3>Discoveries</h3><DiscoveryList student={student}/></section>
          <section><p className="eyebrow">Appearance</p><h3>{getPrototypeVisualLabel(student)}</h3><p>{visual.designStatus}</p><dl className="appearance-list"><div><dt>Build</dt><dd>{visual.build}</dd></div><div><dt>Palette</dt><dd>{visual.palette}</dd></div><div><dt>Headband</dt><dd>{visual.headbandPlacement || visual.headband}</dd></div></dl></section>
          {dev && <section className="dev-panel"><p className="eyebrow">DEV · Hidden Truth</p><h3>Attributes</h3><RatingList values={student.hidden.attributes} raw/><h3>Discipline Aptitudes</h3><RatingList values={student.hidden.disciplineAptitudes} raw/><h3>Specialty Aptitudes</h3><RatingList values={student.hidden.specialtyAptitudes} raw/><h3>Personality</h3><p>{student.hidden.coreTrait} · {student.hidden.socialStyle} · {student.hidden.risk}</p><h3>True Affinity</h3><p>{student.hidden.affinity}</p></section>}
        </div>
      </article>
    </div>
  );
}

function SquadScreen({ run, onTitle, onTrain }) {
  const [selected, setSelected] = useState(null); const [dev,setDev]=useState(false);
  return (
    <main className="shell squad-page">
      <header className="topbar"><button className="ghost" onClick={onTitle}>← Title</button><div className="brand"><Crest size={34}/><span>DAWN VILLAGE</span></div><div className="top-actions"><button className="dev-toggle" onClick={()=>setDev(!dev)}>DEV {dev?'ON':'OFF'}</button><span className="prototype-pill">Day {run.day}</span></div></header>
      <section className="squad-hero"><div><p className="eyebrow">Squad {run.squadNumber}</p><h1>Your Genin</h1><p>Observe, train, and develop the three students you were assigned. Their hidden talent remains hidden until you earn enough evidence.</p></div><div className="teamwork-box"><span>Teamwork</span><b>{run.teamwork}</b></div></section>
      <section className="squad-grid">{run.squad.map(student=><button className="student-card" key={student.id} onClick={()=>setSelected(student)}><StudentAvatar student={student}/><div><p className="eyebrow">Genin</p><h2>{student.name}</h2><p>{student.age} · {student.background}</p><div className="card-tags"><span>Affinity: {student.visible.affinity}</span><span>Fatigue: {Math.round(student.development?.fatigue ?? 0)}</span></div><p className="impression-preview">{getFirstImpression(student)}</p><span className="view-record">View full record →</span></div></button>)}</section>
      <section className="m1-note"><h3>M2 Playtest Target</h3><p>Train the squad for several blocks. Do discoveries feel like observations you earned, rather than hidden numbers being dumped on you? Does fatigue create enough pressure to vary training without becoming busywork?</p></section>
      {selected && <StudentDetail student={selected} onClose={()=>setSelected(null)} dev={dev}/>} 
    </main>
  );
}

function TrainingResults({ run, report, onContinue, saveError }) {
  return (
    <main className="shell results-page">
      <header className="assignment-header"><Crest size={48}/><div><p className="eyebrow">Training Report · Day {report.completedDay}</p><h1>Five Days Later</h1></div></header>
      <div className="commander-line">“Training does not tell you what a student will become. It gives you evidence.”</div>
      <section className="results-grid">
        {report.results.map(result => { const student = run.squad.find(s=>s.id===result.studentId); return <article className="result-card" key={result.studentId}><StudentAvatar student={student}/><div><p className="eyebrow">{result.activity}</p><h2>{student.name}</h2><p>{result.narrative}</p>{result.techniqueProgress && <div className={`technique-progress-result ${result.techniqueProgress.learned ? 'learned' : ''}`}><span>{result.techniqueProgress.label}</span><b>{result.techniqueProgress.learned ? 'Learned' : `${result.techniqueProgress.progress}% · +${result.techniqueProgress.gained}`}</b></div>}<p className="fatigue-result">Fatigue: {result.fatigue} / 100</p>{result.discoveries.length>0 && <div className="new-discoveries">{result.discoveries.map((d,i)=><div key={i}><span>{d.label}</span><b>{d.status}: {d.read}</b></div>)}</div>}</div></article>; })}
      </section>
      <section className="squad-result"><p className="eyebrow">{report.squadActivity}</p><h3>Squad Development</h3><p>{report.squadNote}</p><p>Current teamwork: <b>{run.teamwork}</b></p></section>
      {saveError && <p role="alert">{saveError}</p>}
      <button className="primary big result-continue" onClick={onContinue}>Return to Squad</button>
    </main>
  );
}

export default function App({
  initialScreen = 'title', initialCampaign, onCombat, onDevelopment, onNavigate, onScreenChange, resumeBattle,
  onCampaignChange, canChangeCampaign, resolveCampaign = readCampaign,
}) {
  const [existing] = useState(() => initialCampaign ?? (initialScreen === 'title' ? null : listCampaigns()[0]));
  const [screen, setScreen] = useState(initialScreen);
  const [campaignId, setCampaignId] = useState(existing?.id ?? null);
  const [run, setRun] = useState(() => hydrateRun(existing?.run));
  const [trainingReport, setTrainingReport] = useState(existing?.report || null);
  const [savedCampaigns, setSavedCampaigns] = useState(listCampaigns);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  useEffect(() => { onScreenChange?.(screen); }, [screen, onScreenChange]);
  useEffect(() => {
    if (screen !== 'title') return;
    const refresh = () => { setSavedCampaigns(listCampaigns()); };
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [screen]);

  const activateCampaign = id => {
    setCampaignId(id);
    onCampaignChange?.(id);
  };
  const allowCampaignChange = id => {
    if (canChangeCampaign?.(id) !== false) return true;
    setLoadError('The active campaign has unsaved progress. Free up browser storage and retry saving before switching campaigns.');
    return false;
  };
  const startNew = () => {
    if (!allowCampaignChange(null)) return false;
    activateCampaign(null);
    setRun(null);
    setTrainingReport(null);
    setLoadError('');
    setSaveError('');
    setScreen('creator');
    return true;
  };
  const completeCreator = jonin => {
    const seed = makeSeed();
    const newRun = hydrateRun({ version: MILESTONE, seed, squadNumber: Math.floor(Math.random()*90)+10, jonin, ...(jonin.startingReserveEquipment?.length ? {armoryStock: Object.fromEntries(jonin.startingReserveEquipment.map(id=>[id,1]))} : {}), squad: generateSquad(seed), createdAt: new Date().toISOString() });
    const id = createCampaign({ screen: 'reveal', run: newRun });
    if (!id) {
      setSaveError('Browser storage is unavailable for this campaign. Free up space and try Begin Assignment again.');
      return false;
    }
    activateCampaign(id);
    setSaveError('');
    setRun(newRun);
    setScreen('reveal');
    return true;
  };
  const enterSquad = () => {
    if (!saveCampaign(campaignId, { screen: 'squad', run, report: null })) {
      setSaveError('Browser storage is unavailable for this campaign. Free up space and try again.');
      return;
    }
    setSaveError('');
    setTrainingReport(null);
    setScreen('squad');
  };
  const loadRun = id => {
    const saved = resolveCampaign(id);
    let upgraded;
    try { upgraded = hydrateRun(saved?.run); } catch { /* A malformed campaign stays on the title screen. */ }
    if (!upgraded || (saved.screen === 'reveal' && upgraded.squad.length < 3)) {
      setLoadError('This save could not be opened. Choose another campaign.');
      setSavedCampaigns(listCampaigns());
      return false;
    }
    if (!allowCampaignChange(id)) return false;
    markCampaignPlayed(id);
    activateCampaign(id);
    setLoadError('');
    setSaveError('');
    setRun(upgraded);
    setTrainingReport(saved.report || null);
    setScreen(saved.screen === 'training-results' && saved.report ? 'training-results' : saved.screen === 'reveal' ? 'reveal' : 'squad');
    return true;
  };

  if (screen === 'creator') return <JoninCreator onComplete={completeCreator} onBack={()=>setScreen('title')} creationError={saveError}/>;
  if (screen === 'reveal' && run) return <Reveal run={run} onAccept={enterSquad} saveError={saveError}/>;
  if (screen === 'training-results' && run && trainingReport) return <TrainingResults run={run} report={trainingReport} onContinue={enterSquad} saveError={saveError}/>;
  if (screen === 'squad' && run) return <HomeHub run={run} onTitle={()=>setScreen('title')} onSquad={onDevelopment} onBattlePreview={onCombat} onNavigate={onNavigate} resumeBattle={resumeBattle}/>;
  const continueCampaignId = savedCampaigns[0]?.id;
  return <TitleScreen onNew={startNew} onContinue={() => loadRun(listCampaigns()[0]?.id)}
    onLoadCampaign={loadRun} savedCampaigns={savedCampaigns} continueCampaignId={continueCampaignId} loadError={loadError}/>;
}
