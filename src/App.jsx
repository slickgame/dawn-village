import React, { useMemo, useState } from 'react';
import {
  ATTRIBUTES, PRIORITIES, PRIORITY_LIMITS, DISCIPLINES, SPECIALTIES, AFFINITIES,
  DOCTRINES, MENTOR_STYLES, DOCTRINE_COPY, MENTOR_COPY, SPECIALTY_COPY, ATTRIBUTE_COPY
} from './gameData.js';
import { generateSquad, makeSeed } from './generator.js';
import { assignGeninArtSets } from './geninRoster.js';
import { ensureRunDevelopment, resolveTrainingBlock, getDiscoveryRows } from './training.js';
import { HomeHub, TrainingPlanScreen, TrainingResultsScreen } from './M2Hub.jsx';
import BattleArtPreview from './BattleArtPreview.jsx';

const SAVE_KEY = 'dawn-village-m1-save';
const MILESTONE = 'M2A';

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

function saveGame(data) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}
function loadGame() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; }
}

const defaultPriorities = {
  Vitality: 'Standard', Strength: 'Weak', Agility: 'Exceptional', Chakra: 'Strong',
  Control: 'Exceptional', Perception: 'Strong', Resolve: 'Standard'
};

function makeJonin() {
  return {
    name: '',
    priorities: { ...defaultPriorities },
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Sensory Arts',
    affinity: 'Wind', doctrine: 'Tactical', mentorStyle: 'Protective'
  };
}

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

function TitleScreen({ onNew, onContinue, hasSave }) {
  return (
    <main className="title-screen shell">
      <div className="title-card">
        <Crest size={72} />
        <p className="eyebrow">{MILESTONE} · Training & Discovery</p>
        <h1>DAWN VILLAGE</h1>
        <p className="title-copy">You are a newly appointed Jonin of a young hidden village. Receive three Genin, train them over time, and learn who they really are through evidence rather than a stat sheet.</p>
        <div className="button-stack">
          <button className="primary big" onClick={onNew}>New Assignment</button>
          <button className="secondary big" onClick={onContinue} disabled={!hasSave}>Continue</button>
        </div>
        <p className="small-note">No rerolls. The three students you receive are the three students you get.</p>
      </div>
    </main>
  );
}

function PriorityEditor({ priorities, setPriorities }) {
  const counts = useMemo(() => {
    const c = Object.fromEntries(PRIORITIES.map(p => [p, 0]));
    Object.values(priorities).forEach(p => c[p]++);
    return c;
  }, [priorities]);
  const valid = PRIORITIES.every(p => counts[p] === PRIORITY_LIMITS[p]);

  return (
    <section className="creator-section">
      <div className="section-heading">
        <div><p className="step">1</p><h2>Attribute Priorities</h2></div>
        <div className={`validity ${valid ? 'ok' : 'bad'}`}>{valid ? 'Valid profile' : 'Use 2 Exceptional · 2 Strong · 2 Standard · 1 Weak'}</div>
      </div>
      <p className="muted">These are strengths and weaknesses <em>for a Jonin</em>. Even a Weak attribute represents professional competence.</p>
      <div className="attribute-grid">
        {ATTRIBUTES.map(attr => (
          <label className="attribute-card" key={attr}>
            <div><strong>{attr}</strong><span>{ATTRIBUTE_COPY[attr]}</span></div>
            <select value={priorities[attr]} onChange={e => setPriorities({ ...priorities, [attr]: e.target.value })}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="count-row">
        {PRIORITIES.map(p => <span key={p} className={counts[p] === PRIORITY_LIMITS[p] ? 'count-good' : ''}>{p}: {counts[p]}/{PRIORITY_LIMITS[p]}</span>)}
      </div>
    </section>
  );
}

function OptionCards({ options, value, onChange, descriptions = {} }) {
  return <div className="option-grid">{options.map(opt => (
    <button key={opt} className={`option-card ${value === opt ? 'selected' : ''}`} onClick={() => onChange(opt)} type="button">
      <strong>{opt}</strong>{descriptions[opt] && <span>{descriptions[opt]}</span>}
    </button>
  ))}</div>;
}

function JoninCreator({ onComplete, onBack }) {
  const [jonin, setJonin] = useState(makeJonin);
  const counts = useMemo(() => Object.values(jonin.priorities).reduce((a,p)=>(a[p]=(a[p]||0)+1,a),{}), [jonin.priorities]);
  const prioritiesValid = Object.entries(PRIORITY_LIMITS).every(([p,n]) => counts[p] === n);
  const name = jonin.name.trim();
  const nameValid = name.length >= 2 && name.length <= 24;
  const valid = prioritiesValid && nameValid;
  const secondaryChoices = DISCIPLINES.filter(d => d !== jonin.primary);
  const secondary = secondaryChoices.includes(jonin.secondary) ? jonin.secondary : secondaryChoices[0];

  return (
    <main className="shell creator-page">
      <header className="topbar">
        <button className="ghost" onClick={onBack}>← Title</button>
        <div className="brand"><Crest size={34}/><span>DAWN VILLAGE</span></div>
        <span className="prototype-pill">{MILESTONE}</span>
      </header>

      <section className="jonin-hero">
        <div className="faceless-jonin">
          <div className="head"><div className="headband"><Crest size={28} dark/></div></div>
          <div className="shoulders"></div>
        </div>
        <div>
          <p className="eyebrow">Jonin Registration</p>
          <h1>Define your sensei.</h1>
          <p>Your Jonin is intentionally visually generic. The Genin are the stars; your build determines how you fight, teach, and protect them.</p>
          <label className="jonin-name-field">
            <span>Jonin Name</span>
            <input
              type="text"
              value={jonin.name}
              maxLength={24}
              autoComplete="off"
              placeholder="Enter your Jonin's name"
              onChange={event => setJonin({ ...jonin, name: event.target.value })}
            />
            <small>{nameValid || !jonin.name ? '2–24 characters' : 'Enter at least 2 characters.'}</small>
          </label>
        </div>
      </section>

      <PriorityEditor priorities={jonin.priorities} setPriorities={p => setJonin({...jonin, priorities:p})}/>

      <section className="creator-section">
        <div className="section-heading"><div><p className="step">2</p><h2>Primary Discipline</h2></div></div>
        <OptionCards options={DISCIPLINES} value={jonin.primary} onChange={primary => {
          const allowed = DISCIPLINES.filter(d => d !== primary);
          setJonin({...jonin, primary, secondary: allowed.includes(jonin.secondary) ? jonin.secondary : allowed[0]});
        }}/>
      </section>

      <section className="creator-section">
        <div className="section-heading"><div><p className="step">3</p><h2>Secondary Discipline</h2></div></div>
        <OptionCards options={secondaryChoices} value={secondary} onChange={nextSecondary => setJonin({...jonin, secondary: nextSecondary})}/>
      </section>

      <section className="creator-section">
        <div className="section-heading"><div><p className="step">4</p><h2>Specialty</h2></div></div>
        <OptionCards options={SPECIALTIES} value={jonin.specialty} onChange={specialty => setJonin({...jonin, specialty})} descriptions={SPECIALTY_COPY}/>
      </section>

      <section className="creator-section compact-two">
        <div>
          <div className="section-heading"><div><p className="step">5</p><h2>Natural Affinity</h2></div></div>
          <OptionCards options={AFFINITIES} value={jonin.affinity} onChange={affinity => setJonin({...jonin, affinity})}/>
        </div>
        <div>
          <div className="section-heading"><div><p className="step">6</p><h2>Combat Doctrine</h2></div></div>
          <OptionCards options={DOCTRINES} value={jonin.doctrine} onChange={doctrine => setJonin({...jonin, doctrine})} descriptions={DOCTRINE_COPY}/>
        </div>
      </section>

      <section className="creator-section">
        <div className="section-heading"><div><p className="step">7</p><h2>Mentor Style</h2></div></div>
        <OptionCards options={MENTOR_STYLES} value={jonin.mentorStyle} onChange={mentorStyle => setJonin({...jonin, mentorStyle})} descriptions={MENTOR_COPY}/>
      </section>

      <section className="evaluation-card">
        <p className="eyebrow">Jonin Evaluation</p>
        <h2>{name || 'Unnamed Jonin'} · {jonin.primary} / {jonin.specialty}</h2>
        <p>A {jonin.doctrine.toLowerCase()} {jonin.primary.toLowerCase()} specialist with a natural {jonin.affinity} affinity and secondary training in {secondary.toLowerCase()}. Their {jonin.mentorStyle.toLowerCase()} mentoring style will shape how they approach student development.</p>
        <div className="chip-row"><span>{jonin.affinity}</span><span>{jonin.primary}</span><span>{secondary}</span><span>{jonin.specialty}</span><span>{jonin.doctrine}</span><span>{jonin.mentorStyle}</span></div>
        {!nameValid && <p className="creator-validation-note">Choose a Jonin name before beginning the assignment.</p>}
        <button className="primary big" disabled={!valid} onClick={() => onComplete({...jonin, name, secondary})}>Begin Assignment</button>
      </section>
    </main>
  );
}

function StudentAvatar({ student, large=false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hue = student.visualProfile?.marker ?? student.appearance?.marker ?? 260;
  const portrait = student.visualProfile?.portraitAsset;
  return (
    <div className={`student-avatar ${large ? 'large' : ''}`} style={{'--h': hue}}>
      {portrait && !imageFailed ? (
        <img
          src={portrait}
          alt=""
          draggable="false"
          onError={() => setImageFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      ) : (
        <><div className="avatar-hair"></div><div className="avatar-face"></div><div className="avatar-band"><Crest size={large?26:20}/></div><div className="avatar-body"></div></>
      )}
    </div>
  );
}

function Reveal({ run, onAccept }) {
  const [revealed, setRevealed] = useState(0);
  const current = run.squad[revealed];
  const done = revealed === 2;
  return (
    <main className="shell reveal-page">
      <header className="assignment-header"><Crest size={48}/><div><p className="eyebrow">Dawn Command Headquarters</p><h1>Squad Assignment Approved</h1></div></header>
      <div className="commander-line">“Your students are waiting outside. Learn who they are before deciding what they should become.”</div>
      <div className="reveal-progress">{run.squad.map((s,i)=><span key={s.id} className={i<=revealed?'lit':''}>{i+1}</span>)}</div>
      <section className="reveal-card" key={current.id}>
        <StudentAvatar student={current} large/>
        <p className="eyebrow">Academy Graduate · Student {revealed+1} of 3</p>
        <h2>{current.name}</h2>
        <p className="student-meta">Age {current.age} · {current.gender} · Genin</p>
        <p className="academy-quote">“{current.academyRecord}”</p>
        <div className="first-impression"><b>First impression</b><span>{getFirstImpression(current)}</span></div>
        <div className="mini-facts">
          <span><b>Background</b>{current.background}</span>
          <span><b>Affinity</b>{current.visible.affinity}</span>
          <span><b>Best Academy Read</b>{getBestAcademyRead(current)}</span>
        </div>
        <button className="primary big" onClick={() => done ? onAccept() : setRevealed(revealed+1)}>{done ? 'Accept Assignment' : 'Meet Next Student'}</button>
      </section>
      <p className="no-reroll">There is no reroll option. This squad is now part of this run.</p>
    </main>
  );
}

function RatingList({ values, raw = false }) {
  return <div className="rating-list">{Object.entries(values).map(([k,v]) => <div key={k}><span>{k}</span>{raw ? <code>{v}</code> : <strong className={`rating rating-${String(v).replace(/\s/g,'-').toLowerCase()}`}>{v}</strong>}</div>)}</div>;
}

function DiscoveryList({ student }) {
  const rows = getDiscoveryRows(student);
  if (!rows.length) return <p className="muted">No training discoveries yet.</p>;
  return <div className="discovery-list">{rows.map((row, index) => (
    <div key={`${row.label}-${index}`}>
      <span>{row.label}</span>
      <b className={`discovery-${row.status.toLowerCase()}`}>{row.status}: {row.read}</b>
    </div>
  ))}</div>;
}

function StudentDetail({ student, onClose, dev }) {
  const visual = student.visualProfile || {
    designStatus: 'legacy placeholder',
    artSeed: 'not generated in M1 save',
    build: student.appearance?.build,
    palette: student.appearance?.palette,
    headbandPlacement: student.appearance?.headband
  };
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <article className="student-detail" onMouseDown={e=>e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="detail-top"><StudentAvatar student={student} large/><div><p className="eyebrow">Genin Record</p><h1>{student.name}</h1><p>{student.age} years old · {student.gender} · {student.rank}</p><div className="chip-row"><span>{student.background}</span><span>Affinity: {student.visible.affinity}</span><span>Fatigue: {Math.round(student.development?.fatigue ?? 0)}</span></div><div className="first-impression compact"><b>First impression</b><span>{getFirstImpression(student)}</span></div></div></div>
        <div className="detail-grid">
          <section><h3>Academy Evaluation</h3><p className="academy-quote">“{student.academyRecord}”</p><RatingList values={student.visible.disciplines}/></section>
          <section><h3>Known Attributes</h3><RatingList values={student.visible.attributes}/></section>
          <section><h3>Known Techniques</h3><ul className="tech-list">{student.visible.techniques.map(t=><li key={t}>{t}</li>)}</ul></section>
          <section><h3>Training Discoveries</h3><DiscoveryList student={student}/></section>
          <section><h3>Background</h3><p>{student.backgroundNote}</p><p className="muted record-note">The Academy record is incomplete by design. Training and missions will confirm or challenge these early impressions.</p></section>
        </div>
        {dev && <section className="dev-panel">
          <p className="eyebrow">DEV INSPECT — Not Player Knowledge</p>
          <p className="dev-explainer">This is the complete generator truth for playtesting. M2 will reveal pieces of this through training and field experience rather than displaying these values directly.</p>
          <div className="dev-grid four">
            <div><h4>Hidden Identity</h4><p><b>Affinity:</b> {student.hidden.affinity}</p><p><b>Core Trait:</b> {student.hidden.coreTrait}</p><p><b>Secondary:</b> {student.hidden.secondaryTrait}</p><p><b>Rare Trait:</b> {student.hidden.rareTrait}</p><p className="dev-subtle">{student.hidden.rareTraitDescription}</p><p><b>Goal:</b> {student.hidden.goal}</p><p><b>Fear:</b> {student.hidden.fear || 'None generated'}</p></div>
            <div><h4>Current Attributes</h4><RatingList values={student.hidden.attributes || {}} raw/><h4>Growth Aptitudes</h4><RatingList values={student.hidden.growth || {}} raw/></div>
            <div><h4>Discipline Aptitudes</h4><RatingList values={student.hidden.disciplineAptitudes || {}} raw/><h4>Specialty Aptitudes</h4><RatingList values={student.hidden.specialtyAptitudes || {}} raw/></div>
            <div><h4>Tool Familiarity</h4><RatingList values={student.hidden.toolFamiliarity || {}} raw/><h4>Visual Profile</h4><p><b>Status:</b> {visual.designStatus}</p><p><b>Art set:</b> {visual.assetFolder || 'Procedural placeholder'}</p><p><b>Art seed:</b> <code>{visual.artSeed}</code></p><p><b>Build:</b> {visual.build || 'Unknown'}</p><p><b>Skin:</b> {visual.skinTone || 'Not stored'}</p><p><b>Hair:</b> {visual.hairShape || 'Not stored'}{visual.hairColor ? ` · ${visual.hairColor}` : ''}</p><p><b>Eyes:</b> {visual.eyeColor || 'Not stored'}</p><p><b>Palette:</b> {visual.palette || 'Unknown'}</p><p><b>Silhouette:</b> {visual.outfitSilhouette || 'Not stored'}</p><p><b>Crest:</b> {visual.headbandPlacement || 'Unknown'}</p><p><b>Accessory:</b> {visual.accessory || 'Not stored'}</p></div>
          </div>
        </section>}
      </article>
    </div>
  );
}

function SquadScreen({ run, onBack, onBattlePreview }) {
  const [selected, setSelected] = useState(null);
  const [dev, setDev] = useState(false);
  return (
    <main className="shell squad-page">
      <header className="topbar"><button className="ghost" onClick={onBack}>← Hub</button><div className="brand"><Crest size={34}/><span>DAWN VILLAGE</span></div><button className={`dev-toggle ${dev?'active':''}`} onClick={()=>setDev(!dev)}>DEV {dev?'ON':'OFF'}</button></header>
      <section className="squad-heading"><div><p className="eyebrow">Active Assignment · {MILESTONE}</p><h1>Squad {run.squadNumber}</h1><p>Day {run.day} · Training Block {run.trainingBlock} · Teamwork {run.teamwork}</p></div><div className="seed-box"><span>Run Seed</span><code>{run.seed}</code></div></section>
      <section className="sensei-summary"><div className="mini-jonin"><Crest size={28}/></div><div><strong>{run.jonin.name?.trim() || 'Unnamed Jonin'}</strong><span>{run.jonin.primary} / {run.jonin.specialty} · {run.jonin.affinity} affinity · {run.jonin.mentorStyle} mentor</span></div></section>
      <div className="squad-actions"><button className="primary" onClick={onBattlePreview}>Open Combat Art Preview</button></div>
      <section className="squad-grid">
        {run.squad.map((student, i) => <button className="student-card" key={student.id} onClick={()=>setSelected(student)}>
          <div className="card-number">0{i+1}</div><StudentAvatar student={student}/><h2>{student.name}</h2><p>Age {student.age} · Genin</p>
          <div className="card-line"><span>Affinity</span><b>{student.visible.affinity}</b></div>
          <div className="card-line"><span>Background</span><b>{student.background}</b></div>
          <div className="card-line"><span>Academy Read</span><b>{getBestAcademyRead(student)}</b></div>
          <div className="card-line"><span>First Impression</span><b>{getFirstImpression(student)}</b></div>
          <div className="card-line"><span>Fatigue</span><b>{Math.round(student.development?.fatigue ?? 0)} / 100</b></div>
          <div className="card-line"><span>Discoveries</span><b>{getDiscoveryRows(student).length}</b></div>
          <span className="view-record">View full record →</span>
        </button>)}
      </section>
      <section className="m1-note"><h3>M2A Playtest Target</h3><p>Use Training from the Squad Hub for several blocks. Discoveries should feel like observations you earned rather than hidden numbers being dumped on you. DEV INSPECT remains available for comparison.</p></section>
      {selected && <StudentDetail student={selected} onClose={()=>setSelected(null)} dev={dev}/>} 
    </main>
  );
}

export default function App() {
  const existing = loadGame();
  const [screen, setScreen] = useState('title');
  const [run, setRun] = useState(existing?.run ? { ...ensureRunDevelopment(existing.run), version: MILESTONE } : null);
  const [trainingReport, setTrainingReport] = useState(existing?.report || null);

  const startNew = () => { setRun(null); setTrainingReport(null); setScreen('creator'); };
  const completeCreator = jonin => {
    const seed = makeSeed();
    const squad = assignGeninArtSets(seed, generateSquad(seed));
    const newRun = ensureRunDevelopment({
      version: MILESTONE,
      seed,
      squadNumber: Math.floor(Math.random()*90)+10,
      jonin,
      squad,
      createdAt: new Date().toISOString()
    });
    setRun(newRun);
    setScreen('reveal');
    saveGame({screen:'reveal', run:newRun});
  };

  const accept = () => {
    setScreen('hub');
    saveGame({screen:'hub', run});
  };

  const continueRun = () => {
    const saved = loadGame();
    if (!saved?.run) return;
    const upgraded = { ...ensureRunDevelopment(saved.run), version: MILESTONE };
    setRun(upgraded);
    setTrainingReport(saved.report || null);
    if (saved.screen === 'training-results' && saved.report) setScreen('training-results');
    else if (saved.screen === 'training') setScreen('training');
    else if (saved.screen === 'reveal') setScreen('reveal');
    else setScreen('hub');
  };

  const openHub = () => {
    setScreen('hub');
    saveGame({screen:'hub', run});
  };

  const openTraining = () => {
    setScreen('training');
    saveGame({screen:'training', run});
  };

  const completeTraining = (plans, squadActivity) => {
    const resolved = resolveTrainingBlock(run, plans, squadActivity);
    setRun(resolved.run);
    setTrainingReport(resolved.report);
    setScreen('training-results');
    saveGame({screen:'training-results', run:resolved.run, report:resolved.report});
  };

  const finishTrainingResults = () => {
    setTrainingReport(null);
    setScreen('hub');
    saveGame({screen:'hub', run});
  };

  if (screen === 'creator') return <JoninCreator onComplete={completeCreator} onBack={()=>setScreen('title')}/>;
  if (screen === 'reveal' && run) return <Reveal run={run} onAccept={accept}/>;
  if (screen === 'training' && run) return <TrainingPlanScreen run={run} onBack={openHub} onComplete={completeTraining}/>;
  if (screen === 'training-results' && run && trainingReport) return <TrainingResultsScreen run={run} report={trainingReport} onContinue={finishTrainingResults}/>;
  if (screen === 'battle-preview' && run) return <BattleArtPreview run={run} onBack={openHub}/>;
  if (screen === 'squad' && run) return <SquadScreen run={run} onBack={openHub} onBattlePreview={()=>setScreen('battle-preview')}/>;
  if (screen === 'hub' && run) return (
    <HomeHub
      run={run}
      onTraining={openTraining}
      onSquad={()=>setScreen('squad')}
      onBattlePreview={()=>setScreen('battle-preview')}
      onTitle={()=>setScreen('title')}
    />
  );
  return <TitleScreen onNew={startNew} onContinue={continueRun} hasSave={!!existing?.run || !!loadGame()?.run}/>;
}
