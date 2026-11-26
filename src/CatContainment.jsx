import {catCloneCasters} from './catClone.js';
import {catFieldChoices,applyCatFieldChoice} from './catFieldChoices.js';
import './cat-field-choices.css';
import React,{useState} from 'react';
import {beginCatContainment,withdrawCatEscalation,finishCatPacification} from './catEscalation.js';
import './mutant-cat.css';
import { CAT_LOCATIONS } from './catSearch.js';
import CatFinaleFrame, { CaseButton, CaseObservation, CasePanel } from './CatFinaleFrame.jsx';

function CatFinalContainment({
  mission, state, onClose, choices, caster, setCaster, casters, field,
  pacify, combat, relocation, begin, withdraw, transport, error,
}) {
  const location = CAT_LOCATIONS.find(({ id }) => id === state.searchPlan?.chosen);
  const canWithdraw = !pacify && !combat;
  const options = <CasePanel kind="options" title={pacify ? 'Before transport' : 'Field approaches'}>
    <div className="observations">
      <CaseObservation icon="icon-paw" type={pacify ? 'Containment outcome' : 'Primary objective'}
        title={pacify ? 'The calico is breathing' : 'Subdue her alive'}>
        {pacify ? 'Keep the approach clear while the handler prepares the carrier.' : 'Containment is nonlethal. Depleting her HP subdues her alive.'}
      </CaseObservation>
    </div>
    {choices.length > 0 && <div className="case-field-actions">
      {choices.some(({ id }) => id === 'decoy') && <label className="case-field-label">
        Clone Technique user
        <select value={caster} onChange={event => setCaster(event.target.value)}>
          <option value="">Choose a ninja</option>
          {casters.map(actor => <option key={actor.id} value={actor.id}>
            {actor.name} · proficiency {actor.proficiency}% · success {actor.chance}%
          </option>)}
        </select>
      </label>}
      {choices.map(({ id, title, detail, disabled }) => <CaseButton key={id} kind="secondary"
        title={detail} disabled={disabled || id === 'decoy' && !caster} onClick={() => field(id)}>
        <span className="case-action-label">{title}<small>{detail}</small></span>
      </CaseButton>)}
    </div>}
    {state.fieldOutcome && <p className="panel-note" role="status">{state.fieldOutcome.text}</p>}
  </CasePanel>;
  const evidence = <CasePanel kind="evidence" title={pacify ? 'Secure the recovery' : 'Containment plan'}>
    <div className="observations">
      {pacify ? <CaseObservation icon="icon-basket" type="Wildlife handler" title="Reinforced carrier">
        The handler stabilizes the cat and transports her for supervised care.
      </CaseObservation> : <>
        <CaseObservation icon="icon-watch" type="Combat warning" title="Watch the pounce marker">
          Guard the squad member the calico marks. A missed pounce costs her next action, and she can swipe between leaps.
        </CaseObservation>
        <CaseObservation icon="icon-case" type="Recovery pay" title="330 ryō gross">
          Paid once the handler secures transport.
        </CaseObservation>
      </>}
    </div>
    {canWithdraw && <p className="panel-note">
      {relocation ? 'The threat matches the briefing. Withdrawal pays no completion reward.'
        : 'Justified withdrawal pays 55 ryō gross and carries no reputation penalty.'}
    </p>}
    {pacify && <p className="panel-note">The mutation remains under observation.</p>}
  </CasePanel>;
  const actions = pacify ? <CaseButton onClick={transport}>Secure transport</CaseButton> : <>
    {canWithdraw && <CaseButton kind="secondary" onClick={withdraw}>Withdraw &amp; report</CaseButton>}
    <CaseButton onClick={begin}>{combat ? 'Resume containment' : 'Begin containment'}</CaseButton>
  </>;
  return <CatFinaleFrame mission={mission.title} destination={mission.destination}
    view={pacify ? 'handoff' : 'alert'} artwork="containment-yard-cel"
    illustration={pacify ? 'calico-subdued' : 'calico-alert'}
    illustrationAlt={pacify ? 'The subdued calico resting alive' : 'The giant calico transformed by unstable chakra'}
    title={pacify ? 'Subdued. Keep the Lane Quiet.' : 'The Calico Has Changed'}
    ribbon={pacify ? 'C-rank · Handler handoff' : relocation ? 'Known containment threat' : 'Verified escalation'}
    badge={!pacify ? (relocation ? 'C-rank threat' : 'Posted D → Actual C') : null}
    description={pacify ? 'The calico is alive. A wildlife handler is ready to stabilize and transport her.'
      : 'Unstable chakra has transformed the calico. Clear the lane and decide whether the squad should intervene.'}
    site={pacify ? 'Wildlife handler · Service lane' : location?.title}
    onPause={onClose} options={options} evidence={evidence} actions={actions} error={error}
    status={pacify ? 'Keep your distance while the handler approaches.' : 'Containment is nonlethal. Clear civilians before committing.'} />;
}

export default function CatContainment({run,onChange,onClose,onOpenCombat}){
 const m=run.missions.activeMission,s=m.cat,[error,setError]=useState('');
 const [caster,setCaster]=useState('');const casters=catCloneCasters(run);
 const choices=catFieldChoices(run);
 const field=id=>apply(r=>applyCatFieldChoice(r,id,`${s.stage}:${s.step}`,caster));
 const pacify=s.stage==='pacify',combat=s.stage==='combat',relocation=m.variant==='relocation';
 const apply=fn=>{const r=fn(run);if(!r.ok){setError(r.reason);return;}setError('');onChange(r.run);};
 const begin=()=>{
  if(combat){onOpenCombat?.(run);return;}
  const result=beginCatContainment(run);
  if(result.ok)onOpenCombat?.(result.run);
  else setError(result.reason);
 };
 if(s.routeMap)return <CatFinalContainment mission={m} state={s} onClose={onClose}
   choices={choices} caster={caster} setCaster={setCaster} casters={casters} field={field}
   pacify={pacify} combat={combat} relocation={relocation} begin={begin} error={error}
   withdraw={()=>apply(withdrawCatEscalation)} transport={()=>apply(finishCatPacification)}/>;
 return <section className="dv21-containment">
 <header><span className="dv14-rank">C</span><div><small>{relocation?'KNOWN CONTAINMENT THREAT':'VERIFIED ESCALATION · POSTED D → ACTUAL C'}</small><h1>{pacify?'Subdued. Keep the lane quiet.':'The calico has changed'}</h1></div><button onClick={onClose}>Pause</button></header>
 <div className="dv21-containment-body"><figure><img src={`/assets/enemies/mutant_cat/mutant_cat_${pacify?'subdued_alive':'idle'}.png`} alt={pacify?'Calico resting alive after subdual':'Giant chakra-mutated calico'}/><figcaption>{pacify?'The cat is alive. A wildlife handler is ready to stabilize and transport her.':s.log.at(-1)?.text}</figcaption></figure>
 <aside>{choices.length>0&&<section className="dv22-choices"><h2>{pacify?"Before transport":"Field approaches"}</h2>{choices.some(c=>c.id==='decoy')&&<label className="dv23-caster">Clone Technique user<select value={caster} onChange={e=>setCaster(e.target.value)}><option value="">Choose a ninja</option>{casters.map(a=><option key={a.id} value={a.id}>{a.name} · proficiency {a.proficiency}% · success {a.chance}%</option>)}</select></label>}{choices.map(c=><button key={c.id} disabled={c.disabled||(c.id==='decoy'&&!caster)} onClick={()=>field(c.id)}><img src={`/images/missions/cat_${c.art}_v18.png`} alt=""/><span><b>{c.title}</b><small>{c.detail}</small></span></button>)}</section>}{s.fieldOutcome&&<section className="dv22-outcome" aria-live="polite"><img src={`/images/missions/cat_${s.fieldOutcome.art}_v18.png`} alt=""/><p>{s.fieldOutcome.text}</p></section>}<h2>{pacify?'Secure the recovery':'Containment plan'}</h2>{pacify?<><p>Approaching while she is frightened could start another struggle. Clear the crowd and let the handler secure a reinforced carrier.</p><p>{s.routeMap?'Supervised transport':<><b>45 minutes</b> · supervised transport</>}</p><p>The mutation will remain under observation. Restoration is not yet confirmed.</p><button className="dv14-primary" onClick={()=>apply(finishCatPacification)}>Assist the handler & secure transport</button></>:<><p>Containment is nonlethal. Depleting the cat’s HP subdues her alive.</p><dl><div><dt>Chakra Pounce</dt><dd>Marks one target, then leaps on her next turn. Guard that teammate.</dd></div><div><dt>Missed pounce</dt><dd>She loses her next action regaining her footing.</dd></div><div><dt>Diagonal Claw Swipe</dt><dd>A quick single-target attack between pounces.</dd></div></dl><p><b>Recovery pay:</b> 330 ryō gross after safe transport.</p>{!combat&&<p>{relocation?'This is the danger described in the C-rank briefing. Leaving now pays no completion reward.':'You can report this unexpected threat safely: 55 ryō gross, no reputation penalty.'}</p>}<button className="dv14-primary" onClick={begin}>{combat?'Resume containment':'Clear the lane & enter containment'}</button>{!combat&&<button onClick={()=>apply(withdrawCatEscalation)}>Withdraw & report</button>}</>}{error&&<p role="alert">{error}</p>}</aside></div></section>;
}
