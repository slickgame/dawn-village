import React, {useState} from 'react';
import {herbRouteTechniqueChoices,resolveHerbRouteTechnique} from './herbRouteTechniques.js';

export default function HerbRouteTechniques({run,onChange,route=false}) {
  const [error,setError] = useState('');
  const choices = herbRouteTechniqueChoices(run);
  const state = run.missions.activeMission.herb;
  const commitment = state.stage === 'commit' ? state.fieldTechniques?.commit : null;
  if (!choices.length && !commitment) return null;

  const apply = id => {
    const result = resolveHerbRouteTechnique(run,id);
    if (!result.ok) {setError(result.reason);return;}
    setError('');
    onChange(result.run);
  };

  return <section aria-label="Silverleaf field techniques">
    {choices.length>0 && <div className={route ? 'dv33-choices' : 'dv28-choices'}>
      {choices.map(choice => <button key={choice.id} type="button" disabled={!choice.available} onClick={()=>apply(choice.id)}>
        <b>{choice.label}</b>
        <small>{choice.actorName} · {choice.chakraCost} Chakra{choice.available ? '' : ' · Unavailable'}</small>
        <p>{choice.detail}</p>
      </button>)}
    </div>}
    {commitment && <p role="status" className="dv28-feedback">{commitment.armed || !commitment.delay
      ? commitment.text : 'The illusion was dismissed when the squad moved back from the bend.'}</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
