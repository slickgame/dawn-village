import React, { useMemo, useState } from 'react';
import {
  ATTRIBUTES, PRIORITIES, PRIORITY_LIMITS, DISCIPLINES, SPECIALTIES, AFFINITIES,
  DOCTRINES, MENTOR_STYLES, DOCTRINE_COPY, MENTOR_COPY, SPECIALTY_COPY, ATTRIBUTE_COPY
} from './gameData.js';
import { generateSquad, makeSeed } from './generator.js';
import {
  TRAINING_ACTIVITIES, SQUAD_ACTIVITIES, ensureRunDevelopment,
  resolveTrainingBlock, getDiscoveryRows
} from './training.js';
import {
  getJoninKnownTechniqueLabels,
  getTeachableTechniquesForStudent,
  getTechniqueProgressRows
} from './techniqueLearning.js';
import { ensurePrototypeVisuals, getGeninAsset, getPrototypeVisualLabel } from './geninAssets.js';
import './m2.css';

const SAVE_KEY = 'dawn-village-m1-save';
const MILESTONE = 'M2';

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

function saveGame(data) { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); }
function loadGame() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; } }
function hydrateRun(run) { return run ? ensurePrototypeVisuals(ensureRunDevelopment(run)) : null; }

const defaultPriorities = {
  Vitality: 'Standard', Strength: 'Weak', Agility: 'Exceptional', Chakra: 'Strong',
  Control: 'Exceptional', Perception: 'Strong', Resolve: 'Standard'
};

function makeJonin() {
  return {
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
        <p className="title-copy">Receive three Genin, train them over time, and learn who they really are instead of seeing their future as a stat sheet.</p>
        <div className="button-stack">
          <button className="primary big" onClick={onNew}>New Assignment</button>
          <button className="secondary big" onClick={onContinue} disabled={!hasSave}>Continue</button>
        </div>
        <p className="small-note">M2 adds five-day training blocks, fatigue, affinity testing, and Suspected → Confirmed discoveries.</p>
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
  const valid = Object.entries(PRIORITY_LIMITS).every(([p,n]) => counts[p] === n);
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
        <div className="faceless-jonin"><div className="head"><div className="headband"><Crest size={28} dark/></div></div><div className="shoulders"></div></div>
        <div><p className="eyebrow">Jonin Registration</p><h1>Define your sensei.</h1><p>Your Jonin stays visually generic for MVP. The Genin are the stars; your build determines how you fight, teach, and protect them.</p></div>
      </section>
      <PriorityEditor priorities={jonin.priorities} setPriorities={p => setJonin({...jonin, priorities:p})}/>
      <section className="creator-section"><div className="section-heading"><div><p className="step">2</p><h2>Primary Discipline</h2></div></div><OptionCards options={DISCIPLINES} value={jonin.primary} onChange={primary => { const allowed = DISCIPLINES.filter(d => d !== primary); setJonin({...jonin, primary, secondary: allowed.includes(jonin.secondary) ? jonin.secondary : allowed[0]}); }}/></section>
      <section className="creator-section"><div className="section-heading"><div><p className="step">3</p><h2>Secondary Discipline</h2></div></div><OptionCards options={secondaryChoices} value={secondary} onChange={nextSecondary => setJonin({...jonin, secondary: nextSecondary})}/></section>
      <section className="creator-section"><div className="section-heading"><div><p className="step">4</p><h2>Specialty</h2></div></div><OptionCards options={SPECIALTIES} value={jonin.specialty} onChange={specialty => setJonin({...jonin, specialty})} descriptions={SPECIALTY_COPY}/></section>
      <section className="creator-section compact-two">
        <div><div className="section-heading"><div><p className="step">5</p><h2>Natural Affinity</h2></div></div><OptionCards options={AFFINITIES} value={jonin.affinity} onChange={affinity => setJonin({...jonin, affinity})}/></div>
        <div><div className="section-heading"><div><p className="step">6</p><h2>Combat Doctrine</h2></div></div><OptionCards options={DOCTRINES} value={jonin.doctrine} onChange={doctrine => setJonin({...jonin, doctrine})} descriptions={DOCTRINE_COPY}/></div>
      </section>
      <section className="creator-section"><div className="section-heading"><div><p className="step">7</p><h2>Mentor Style</h2></div></div><OptionCards options={MENTOR_STYLES} value={jonin.mentorStyle} onChange={mentorStyle => setJonin({...jonin, mentorStyle})} descriptions={MENTOR_COPY}/></section>
      <section className="evaluation-card">
        <p className="eyebrow">Jonin Evaluation</p><h2>{jonin.primary} / {jonin.specialty} Specialist</h2>
        <p>A {jonin.doctrine.toLowerCase()} {jonin.primary.toLowerCase()} specialist with a natural {jonin.affinity} affinity and secondary training in {secondary.toLowerCase()}. Their {jonin.mentorStyle.toLowerCase()} mentoring style will shape student development.</p>
        <div className="chip-row"><span>{jonin.affinity}</span><span>{jonin.primary}</span><span>{secondary}</span><span>{jonin.specialty}</span><span>{jonin.doctrine}</span><span>{jonin.mentorStyle}</span></div>
        <button className="primary big" disabled={!valid} onClick={() => onComplete({...jonin, secondary})}>Begin Assignment</button>
      </section>
    </main>
  );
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
        <StudentAvatar student={current} large fullBody/><p className="eyebrow">Academy Graduate · Student {revealed+1} of 3</p><h2>{current.name}</h2><p className="student-meta">Age {current.age} · {current.gender} · Genin</p>
        <p className="academy-quote">“{current.academyRecord}”</p><div className="first-impression"><b>First impression</b><span>{getFirstImpression(current)}</span></div>
        <div className="mini-facts"><span><b>Background</b>{current.background}</span><span><b>Affinity</b>{current.visible.affinity}</span><span><b>Best Academy Read</b>{getBestAcademyRead(current)}</span></div>
        <button className="primary big" onClick={() => done ? onAccept() : setRevealed(revealed+1)}>{done ? 'Accept Assignment' : 'Meet Next Student'}</button>
      </section><p className="no-reroll">There is no reroll option. This squad is now part of this run.</p>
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
          <section><h3>Academy Evaluation</h3><p className="academy-quote">“{student.academyRecord}”</p><RatingList values={student.visible.disciplines}/></section>
          <section><h3>Known Attributes</h3><RatingList values={student.visible.attributes}/></section>
          <section><h3>Known Techniques</h3><ul className="tech-list">{student.visible.techniques.map(t=><li key={t}>{t}</li>)}</ul></section>
          <section><h3>Technique Development</h3><TechniqueProgressList student={student}/></section>
          <section><h3>Training Discoveries</h3><DiscoveryList student={student}/></section>
          <section><h3>Background</h3><p>{student.backgroundNote}</p><p className="muted record-note">Academy records are starting points. Repeated training can confirm or challenge them.</p></section>
        </div>
        {dev && <section className="dev-panel">
          <p className="eyebrow">DEV INSPECT — Not Player Knowledge</p><p className="dev-explainer">Complete generator truth for checking whether discoveries feel earned and coherent.</p>
          <div className="dev-grid four">
            <div><h4>Hidden Identity</h4><p><b>Affinity:</b> {student.hidden.affinity}</p><p><b>Core Trait:</b> {student.hidden.coreTrait}</p><p><b>Secondary:</b> {student.hidden.secondaryTrait}</p><p><b>Rare Trait:</b> {student.hidden.rareTrait}</p><p className="dev-subtle">{student.hidden.rareTraitDescription}</p><p><b>Goal:</b> {student.hidden.goal}</p><p><b>Fear:</b> {student.hidden.fear || 'None generated'}</p></div>
            <div><h4>Current Attributes</h4><RatingList values={student.hidden.attributes || {}} raw/><h4>Growth Aptitudes</h4><RatingList values={student.hidden.growth || {}} raw/></div>
            <div><h4>Discipline Aptitudes</h4><RatingList values={student.hidden.disciplineAptitudes || {}} raw/><h4>Specialty Aptitudes</h4><RatingList values={student.hidden.specialtyAptitudes || {}} raw/></div>
            <div><h4>Tool Familiarity</h4><RatingList values={student.hidden.toolFamiliarity || {}} raw/><h4>Visual Profile</h4><p><b>Status:</b> {visual.designStatus}</p><p><b>Prototype set:</b> {getPrototypeVisualLabel(student) || 'None'}</p><p><b>Art seed:</b> <code>{visual.artSeed}</code></p><p><b>Build:</b> {visual.build || 'Unknown'}</p><p><b>Skin:</b> {visual.skinTone || 'Not stored'}</p><p><b>Hair:</b> {visual.hairShape || 'Not stored'}{visual.hairColor ? ` · ${visual.hairColor}` : ''}</p><p><b>Eyes:</b> {visual.eyeColor || 'Not stored'}</p><p><b>Palette:</b> {visual.palette || 'Unknown'}</p><p><b>Silhouette:</b> {visual.outfitSilhouette || 'Not stored'}</p><p><b>Crest:</b> {visual.headbandPlacement || 'Unknown'}</p><p><b>Accessory:</b> {visual.accessory || 'Not stored'}</p></div>
          </div>
        </section>}
      </article>
    </div>
  );
}

function SquadScreen({ run, onTitle, onTrain }) {
  const [selected, setSelected] = useState(null);
  const [dev, setDev] = useState(false);
  const joninTechniqueCount = getJoninKnownTechniqueLabels(run.jonin).length;
  return (
    <main className="shell squad-page">
      <header className="topbar"><button className="ghost" onClick={onTitle}>← Title</button><div className="brand"><Crest size={34}/><span>DAWN VILLAGE</span></div><button className={`dev-toggle ${dev?'active':''}`} onClick={()=>setDev(!dev)}>DEV {dev?'ON':'OFF'}</button></header>
      <section className="squad-heading"><div><p className="eyebrow">Active Assignment · {MILESTONE}</p><h1>Squad {run.squadNumber}</h1><p>Day {run.day} · Training Block {run.trainingBlock} · Teamwork {run.teamwork}</p></div><div className="seed-box"><span>Run Seed</span><code>{run.seed}</code></div></section>
      <section className="sensei-summary"><div className="mini-jonin"><Crest size={28}/></div><div><strong>Faceless Jonin</strong><span>{run.jonin.primary} / {run.jonin.specialty} · {run.jonin.affinity} affinity · {run.jonin.mentorStyle} mentor · {joninTechniqueCount} known combat techniques</span></div><button className="primary training-cta" onClick={onTrain}>Plan 5-Day Training</button></section>
      <section className="squad-grid">
        {run.squad.map((student, i) => <button className="student-card" key={student.id} onClick={()=>setSelected(student)}>
          <div className="card-number">0{i+1}</div><StudentAvatar student={student}/><h2>{student.name}</h2><p>Age {student.age} · Genin</p>
          <div className="card-line"><span>Affinity</span><b>{student.visible.affinity}</b></div><div className="card-line"><span>Background</span><b>{student.background}</b></div><div className="card-line"><span>Academy Read</span><b>{getBestAcademyRead(student)}</b></div><div className="card-line"><span>Fatigue</span><b>{Math.round(student.development?.fatigue ?? 0)} / 100</b></div><div className="card-line"><span>Discoveries</span><b>{getDiscoveryRows(student).length}</b></div>
          <span className="view-record">View full record →</span>
        </button>)}
      </section>
      <section className="m1-note"><h3>M2 Playtest Target</h3><p>Train the squad for several blocks. Do discoveries feel like observations you earned, rather than hidden numbers being dumped on you? Does fatigue create enough pressure to vary training without becoming busywork?</p></section>
      {selected && <StudentDetail student={selected} onClose={()=>setSelected(null)} dev={dev}/>} 
    </main>
  );
}

function TrainingScreen({ run, onCancel, onComplete }) {
  const [plans, setPlans] = useState(() => Object.fromEntries(run.squad.map(s => [s.id, s.visible.affinity === 'Untested' ? 'affinity' : 'control'])));
  const [instructions, setInstructions] = useState(() => Object.fromEntries(run.squad.map(student => {
    const first = getTeachableTechniquesForStudent(run.jonin, student).find(item => item.teachable);
    return [student.id, first?.label || ''];
  })));
  const [squadActivity, setSquadActivity] = useState('formation');
  const setPlan = (student, activity) => {
    setPlans(p => ({...p, [student.id]: activity}));
    if (activity === 'instruction' && !instructions[student.id]) {
      const first = getTeachableTechniquesForStudent(run.jonin, student).find(item => item.teachable);
      if (first) setInstructions(current => ({...current, [student.id]: first.label}));
    }
  };
  const setInstruction = (id, technique) => setInstructions(current => ({...current, [id]: technique}));
  return (
    <main className="shell m2-training-page">
      <header className="topbar"><button className="ghost" onClick={onCancel}>← Squad</button><div className="brand"><Crest size={34}/><span>TRAINING PLAN</span></div><span className="prototype-pill">Days {run.day}–{run.day+4}</span></header>
      <section className="training-hero"><div><p className="eyebrow">Five-Day Training Block</p><h1>What do you work on?</h1><p>Each student receives one primary focus. Technique Instruction is limited to techniques your player Jonin personally knows; other jutsu will eventually come from outside mentors, quests, scrolls, and field discovery.</p></div><div className="teamwork-box"><span>Teamwork</span><b>{run.teamwork}</b></div></section>
      <section className="training-plan-grid">
        {run.squad.map(student => {
          const teachable = getTeachableTechniquesForStudent(run.jonin, student);
          const eligible = teachable.filter(item => item.teachable);
          const selectedTechnique = teachable.find(item => item.label === instructions[student.id]);
          return <article className="training-student" key={student.id}>
            <div className="training-student-head"><StudentAvatar student={student}/><div><h2>{student.name}</h2><p>Fatigue {Math.round(student.development?.fatigue ?? 0)} / 100</p><p>Affinity: {student.visible.affinity}</p></div></div>
            <label className="training-select-label">Primary focus<select value={plans[student.id]} onChange={e=>setPlan(student,e.target.value)}>{TRAINING_ACTIVITIES.map(a=><option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
            <p className="training-description">{TRAINING_ACTIVITIES.find(a=>a.id===plans[student.id])?.description}</p>
            {plans[student.id] === 'instruction' && <div className="technique-instruction-box">
              <label className="training-select-label">Technique to teach<select value={instructions[student.id] || ''} onChange={e=>setInstruction(student.id,e.target.value)} disabled={!eligible.length}>
                {!eligible.length && <option value="">No new Jonin-known techniques available</option>}
                {eligible.map(technique => <option key={technique.id} value={technique.label}>{technique.label} · {technique.rank || '—'}-rank · {technique.type}</option>)}
              </select></label>
              {selectedTechnique ? <p className="instruction-detail"><b>{selectedTechnique.currentProgress}% learned</b><span>{selectedTechnique.description}</span>{selectedTechnique.element && <small>{student.visible.affinity === 'Untested' ? 'Affinity interaction is still untested.' : `Student affinity: ${student.visible.affinity}`}</small>}</p> : <p className="instruction-detail unavailable">Your Jonin has nothing new to teach this student right now.</p>}
              <p className="instruction-rule">Direct instruction only lists techniques the player Jonin knows. NPC mentors, quests, scrolls, and self-discovery will use separate learning sources.</p>
            </div>}
          </article>;
        })}
      </section>
      <section className="squad-drill-panel"><div><p className="eyebrow">Squad Drill</p><h2>Shared fifth-day exercise</h2></div><div className="squad-drill-options">{SQUAD_ACTIVITIES.map(a=><button key={a.id} className={squadActivity===a.id?'selected':''} onClick={()=>setSquadActivity(a.id)}><b>{a.label}</b><span>{a.description}</span></button>)}</div></section>
      <div className="training-actions"><button className="secondary big" onClick={onCancel}>Cancel</button><button className="primary big" onClick={()=>onComplete(plans,squadActivity,instructions)}>Advance 5 Days</button></div>
    </main>
  );
}

function TrainingResults({ run, report, onContinue }) {
  return (
    <main className="shell results-page">
      <header className="assignment-header"><Crest size={48}/><div><p className="eyebrow">Training Report · Day {report.completedDay}</p><h1>Five Days Later</h1></div></header>
      <div className="commander-line">“Training does not tell you what a student will become. It gives you evidence.”</div>
      <section className="results-grid">
        {report.results.map(result => { const student = run.squad.find(s=>s.id===result.studentId); return <article className="result-card" key={result.studentId}><StudentAvatar student={student}/><div><p className="eyebrow">{result.activity}</p><h2>{student.name}</h2><p>{result.narrative}</p>{result.techniqueProgress && <div className={`technique-progress-result ${result.techniqueProgress.learned ? 'learned' : ''}`}><span>{result.techniqueProgress.label}</span><b>{result.techniqueProgress.learned ? 'Learned' : `${result.techniqueProgress.progress}% · +${result.techniqueProgress.gained}`}</b></div>}<p className="fatigue-result">Fatigue: {result.fatigue} / 100</p>{result.discoveries.length>0 && <div className="new-discoveries">{result.discoveries.map((d,i)=><div key={i}><span>{d.label}</span><b>{d.status}: {d.read}</b></div>)}</div>}</div></article>; })}
      </section>
      <section className="squad-result"><p className="eyebrow">{report.squadActivity}</p><h3>Squad Development</h3><p>{report.squadNote}</p><p>Current teamwork: <b>{run.teamwork}</b></p></section>
      <button className="primary big result-continue" onClick={onContinue}>Return to Squad</button>
    </main>
  );
}

export default function App() {
  const existing = loadGame();
  const [screen, setScreen] = useState('title');
  const [run, setRun] = useState(existing?.run ? hydrateRun(existing.run) : null);
  const [trainingReport, setTrainingReport] = useState(existing?.report || null);

  const startNew = () => { setRun(null); setTrainingReport(null); setScreen('creator'); };
  const completeCreator = jonin => {
    const seed = makeSeed();
    const newRun = hydrateRun({ version: MILESTONE, seed, squadNumber: Math.floor(Math.random()*90)+10, jonin, squad: generateSquad(seed), createdAt: new Date().toISOString() });
    setRun(newRun); setScreen('reveal'); saveGame({screen:'reveal', run:newRun});
  };
  const accept = () => { setScreen('squad'); saveGame({screen:'squad', run}); };
  const continueRun = () => {
    const saved = loadGame(); if (!saved?.run) return;
    const upgraded = hydrateRun(saved.run); setRun(upgraded); setTrainingReport(saved.report || null);
    setScreen(saved.screen === 'training-results' && saved.report ? 'training-results' : saved.screen === 'training' ? 'training' : saved.screen === 'reveal' ? 'reveal' : 'squad');
  };
  const completeTraining = (plans, squadActivity, instructions) => {
    const resolved = resolveTrainingBlock(run, plans, squadActivity, instructions);
    setRun(resolved.run); setTrainingReport(resolved.report); setScreen('training-results');
    saveGame({screen:'training-results', run:resolved.run, report:resolved.report});
  };
  const finishResults = () => { setTrainingReport(null); setScreen('squad'); saveGame({screen:'squad', run}); };

  if (screen === 'creator') return <JoninCreator onComplete={completeCreator} onBack={()=>setScreen('title')}/>;
  if (screen === 'reveal' && run) return <Reveal run={run} onAccept={accept}/>;
  if (screen === 'training' && run) return <TrainingScreen run={run} onCancel={()=>setScreen('squad')} onComplete={completeTraining}/>;
  if (screen === 'training-results' && run && trainingReport) return <TrainingResults run={run} report={trainingReport} onContinue={finishResults}/>;
  if (screen === 'squad' && run) return <SquadScreen run={run} onTitle={()=>setScreen('title')} onTrain={()=>setScreen('training')}/>;
  return <TitleScreen onNew={startNew} onContinue={continueRun} hasSave={!!existing?.run || !!loadGame()?.run}/>;
}
