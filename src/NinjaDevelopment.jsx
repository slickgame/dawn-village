import React, { useMemo, useState } from 'react';
import { getGeninAsset } from './geninAssets.js';
import { buildStudentDevelopmentRecord } from './ninjaDevelopment.js';

function Portrait({ student }) {
  const art = getGeninAsset(student, 'portrait', 'neutral') || getGeninAsset(student, 'portrait');
  if (art) return <img src={art} alt="" className="m33e-portrait" />;
  return <div className="m33e-portrait-fallback">{student.name.slice(0, 1)}</div>;
}

function Metric({ label, value, note }) {
  return <div className="m33e-metric"><span>{label}</span><b>{value}</b>{note && <small>{note}</small>}</div>;
}

function TechniqueCard({ row }) {
  const signs = row.cast?.handSigns ?? 0;
  const effective = row.cast?.effectiveSigns ?? 0;
  const delay = row.cast?.delaySteps ?? 0;
  return (
    <article className="m33e-technique-card">
      <header>
        <div>
          <p>{row.rank ? `${row.rank}-rank` : 'Technique'} · {row.category || row.type}</p>
          <h3>{row.label}</h3>
        </div>
        {row.element && <span className="m33e-element">{row.element}</span>}
      </header>
      {row.proficiencyScore != null ? <div className="m33e-proficiency-row"><b>{row.proficiencyTier} · {row.proficiencyScore}%</b><span>{row.profile?.reliabilityLabel || `${row.profile?.executionReliability || '—'}% reliability`}</span></div> : <div className="m33e-proficiency-row neutral"><b>Discipline-based action</b><span>No per-jutsu mastery score</span></div>}
      <dl>
        <div><dt>Field Uses</dt><dd>{row.fieldUses}</dd></div>
        <div><dt>Focused Practice</dt><dd>{Number(row.practiceXp || 0).toFixed(1)}</dd></div>
        <div><dt>Hand Signs</dt><dd>{signs > 0 ? `${signs} base${effective && effective !== signs ? ` → ${effective} effective` : ''}` : 'None'}</dd></div>
        <div><dt>Current Cast</dt><dd>{delay > 0 ? `${row.cast.burden} · after ${delay} action${delay === 1 ? '' : 's'}` : 'Immediate'}</dd></div>
        {row.profile && <div><dt>Chakra</dt><dd>{row.profile.normalCost}{row.profile.spikeChance > 0 ? ` · ${row.profile.spikeChance}% instability` : ''}</dd></div>}
        <div><dt>Learned Through</dt><dd>{row.source}</dd></div>
      </dl>
    </article>
  );
}

function Empty({ children }) {
  return <p className="m33e-empty">{children}</p>;
}

export default function NinjaDevelopment({ run, onClose, initialStudentId = null }) {
  const [selectedId, setSelectedId] = useState(initialStudentId || run?.squad?.[0]?.id || null);
  const student = run?.squad?.find(member => member.id === selectedId) || run?.squad?.[0] || null;
  const record = useMemo(() => buildStudentDevelopmentRecord(run, student), [run, student]);

  if (!run || !student || !record) return null;

  return (
    <div className="m33e-backdrop">
      <main className="m33e-shell">
        <header className="m33e-header">
          <div>
            <p className="m33e-eyebrow">M3.3E · Ninja Development</p>
            <h1>Squad Development Records</h1>
            <p>Observed growth, field evidence, and confirmed training reads. Hidden aptitude numbers remain hidden.</p>
          </div>
          <button className="m33e-close" type="button" onClick={onClose}>×</button>
        </header>

        <nav className="m33e-student-tabs" aria-label="Squad members">
          {run.squad.map(member => (
            <button key={member.id} type="button" className={member.id === student.id ? 'active' : ''} onClick={() => setSelectedId(member.id)}>
              <Portrait student={member}/>
              <span><b>{member.name}</b><small>{member.rank || 'Genin'} · {member.visible?.affinity || 'Untested'} affinity</small></span>
            </button>
          ))}
        </nav>

        <section className="m33e-identity-card">
          <Portrait student={student}/>
          <div className="m33e-identity-copy">
            <p className="m33e-eyebrow">Development Summary</p>
            <h2>{student.name}</h2>
            <p className="m33e-meta">Age {student.age} · {student.rank || 'Genin'} · {student.background}</p>
            <p>{record.summary}</p>
          </div>
          <div className="m33e-identity-metrics">
            <Metric label="Hand Sign Speed" value={record.casting.handSignSpeed} note={record.casting.handSignRead}/>
            <Metric label="Fatigue" value={`${record.fatigue}/100`} note={`${record.trainingBlocks} training block${record.trainingBlocks === 1 ? '' : 's'}`}/>
            <Metric label="Affinity" value={record.affinity} note={record.affinity === 'Untested' ? 'Not yet confirmed' : 'Confirmed read'}/>
          </div>
        </section>

        <section className="m33e-grid two">
          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Casting Profile</p><h2>Hand Signs & Timing</h2></div></header>
            <div className="m33e-metric-grid">
              <Metric label="Sign-based known jutsu" value={record.casting.signBasedKnown}/>
              <Metric label="Currently delayed" value={record.casting.delayedKnown}/>
              <Metric label="Immediate / signless" value={record.casting.immediateOrSignless}/>
              <Metric label="Signless known jutsu" value={record.casting.signlessKnown}/>
            </div>
            <p className="m33e-note">Individual proficiency can shorten a jutsu's effective sign burden while Hand Sign Speed improves casting across the whole repertoire.</p>
          </article>

          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Combat Record</p><h2>Field Experience</h2></div></header>
            <div className="m33e-metric-grid combat">
              <Metric label="Battles" value={record.combatRecord.battles}/>
              <Metric label="Victories" value={record.combatRecord.victories}/>
              <Metric label="Defeats" value={record.combatRecord.defeats}/>
              <Metric label="Actions" value={record.combatRecord.actionsTaken}/>
              <Metric label="Technique Uses" value={record.combatRecord.techniqueUses}/>
              <Metric label="KOs" value={record.combatRecord.kos}/>
              <Metric label="Times KO'd" value={record.combatRecord.timesKnockedOut}/>
              <Metric label="Weapon Arts" value={record.fieldRecord.weaponArtsUses}/>
              <Metric label="Items Used" value={record.fieldRecord.itemUses}/>
              <Metric label="Tactics Used" value={record.fieldRecord.tacticUses}/>
              <Metric label="Analyze Actions" value={record.fieldRecord.analyzes}/>
            </div>
            <p className="m33e-note">Specialization counters begin tracking with M3.3E; older completed battles still retain their existing battle / technique-use records.</p>
          </article>
        </section>

        <section className="m33e-panel">
          <header className="m33e-section-heading"><div><p className="m33e-eyebrow">Known Techniques</p><h2>Jutsu Mastery</h2></div><span>{record.techniques.length} documented</span></header>
          {record.techniques.length ? <div className="m33e-technique-grid">{record.techniques.map(row => <TechniqueCard key={row.label} row={row}/>)}</div> : <Empty>No documented learned techniques yet.</Empty>}
        </section>

        <section className="m33e-grid two">
          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Technique Development</p><h2>Still Being Learned</h2></div></header>
            {record.partialTechniques.length ? <div className="m33e-progress-list">{record.partialTechniques.map(row => <div key={row.label}><span><b>{row.label}</b><small>{row.technique?.rank ? `${row.technique.rank}-rank · ` : ''}{row.technique?.type || row.technique?.category || 'Technique'}</small></span><strong>{row.progress}%</strong></div>)}</div> : <Empty>No partially learned techniques right now.</Empty>}
          </article>

          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Discovered Aptitudes</p><h2>What the Jonin Actually Knows</h2></div></header>
            {record.discoveries.length ? <div className="m33e-discovery-list">{record.discoveries.map((row, index) => <div key={`${row.label}-${index}`} className={row.status.toLowerCase()}><span>{row.label}</span><b>{row.status}: {row.read}</b></div>)}</div> : <Empty>No aptitude assessments have reached Suspected or Confirmed status yet.</Empty>}
            <p className="m33e-note">This section intentionally reflects only discovered reads. Hidden generation values are never displayed here.</p>
          </article>
        </section>

        <section className="m33e-grid two">
          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Equipment</p><h2>Loadout & Familiarity</h2></div></header>
            <div className="m33e-loadout"><div><span>Weapon</span><b>{record.equipment.weapon}</b></div><div><span>Tool</span><b>{record.equipment.tool}</b></div></div>
            {record.familiarity.length ? <div className="m33e-familiarity-list">{record.familiarity.map(row => <div key={row.key}><span><b>{row.key}</b><small>{row.fieldUses} observed field use{row.fieldUses === 1 ? '' : 's'}</small></span><strong>{row.assessment}</strong></div>)}</div> : <Empty>No equipped weapon family has enough information for a familiarity read.</Empty>}
            <p className="m33e-note">Familiarity is shown as an evidence-based read, not the hidden numeric tool-familiarity value.</p>
          </article>

          <article className="m33e-panel">
            <header><div><p className="m33e-eyebrow">Training Record</p><h2>Recent Development</h2></div></header>
            {record.trainingHistory.length ? <div className="m33e-history-list">{record.trainingHistory.map((row, index) => <div key={`${row.day}-${row.label}-${index}`}><span><b>{row.label}</b><small>{row.kind} · {row.day}</small></span>{row.detail && <strong>{row.detail}</strong>}</div>)}</div> : <Empty>No recent advanced-training history is recorded yet.</Empty>}
          </article>
        </section>

        <footer className="m33e-footer"><button type="button" onClick={onClose}>Return to Game</button></footer>
      </main>
    </div>
  );
}

