import React, { useEffect, useState } from 'react';
import AppM3 from './AppM3.jsx';
import { createCampaign, readCampaign } from './campaignSaves.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMissionState } from './missionGeneration.js';
import './reed-campaign-preview.css';

const seed = 'reed-islet-practice-v1';
const slots = [
  ['high-bank', 'High Bank', 'Take the high bank without spending scouting Chakra.'],
  ['scout', 'Scout', 'Scout the flood markers for a prepared opening.']
];
const names = new Map(slots.map(([id, title]) => [id,title]));
const keyFor = slot => `dawn-reed-campaign-preview-v1:${slot}`;

function readSlot(slot) {
  if (!names.has(slot)) return null;
  try {
    const id = localStorage.getItem(keyFor(slot));
    const campaign = id && readCampaign(id);
    return campaign?.run?.reedCampaignPreviewSlot === slot ? { slot, id } : null;
  } catch { return null; }
}

const selectionFromUrl = () => readSlot(new URLSearchParams(window.location.search).get('slot'));

/** A clean accepted squad, before the actual Mission Board or route has been touched. */
function makeCampaign(slot) {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  return ensureMissionState(ensurePrototypeVisuals({
    seed, day: 3, squadNumber: 1, ryo: 150, jonin, squad: generateSquad(seed),
    reedCampaignPreviewSlot: slot
  }));
}

export default function ReedCampaignPreview() {
  const [selection,setSelection] = useState(selectionFromUrl);
  const [error,setError] = useState('');
  useEffect(() => {
    const navigate = () => setSelection(selectionFromUrl());
    window.addEventListener('popstate',navigate);
    return () => window.removeEventListener('popstate',navigate);
  },[]);

  function open(slot) {
    const saved = readSlot(slot);
    const id = saved?.id ?? createCampaign({ screen:'squad', run:makeCampaign(slot) });
    if(!id) {
      setError('The test campaign could not be saved here. Check browser storage and try again.');
      return;
    }
    if (!saved) {
      try { localStorage.setItem(keyFor(slot),id); }
      catch {
        setError('The campaign was created, but this page could not remember its slot. Use Load Game on this preview to reopen it.');
        return;
      }
    }
    const url = new URL(window.location.href);
    url.searchParams.set('slot',slot);
    window.history.pushState(null,'',url);
    setSelection({slot,id});
  }

  if (selection) {
    return <AppM3 key={selection.id} initialCampaignId={selection.id} startAtMissionBoard/>;
  }
  return <main className="reed-campaign-preview" data-reed-campaign-launcher="">
    <div className="reed-campaign-preview-panel">
      <p className="reed-campaign-kicker">Dawn Village · Campaign preview</p>
      <h1>Reed Crossing Survey</h1>
      <p>Take the contract on the Mission Board and lead the squad through the footbridge fight. Each slot starts with the same squad and keeps its own progress in this preview.</p>
      <div className="reed-campaign-slots">
        {slots.map(([slot,title,description])=><section key={slot}>
          <h2>{title}</h2><p>{description}</p>
          <button type="button" data-reed-campaign-slot={slot} onClick={()=>open(slot)}>
            {readSlot(slot) ? 'Resume' : 'Start'} {title} test campaign
          </button>
        </section>)}
      </div>
      <p className="reed-campaign-footnote">The route is still your choice at the flood markers. This preview does not use saves from the live game.</p>
      {error && <p role="alert">{error}</p>}
    </div>
  </main>;
}
