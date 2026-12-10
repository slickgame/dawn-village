import React, { useEffect, useState } from 'react';
import AppM3 from './AppM3.jsx';
import { createCampaign, readCampaign } from './campaignSaves.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMissionState, reedCrossingSurvey } from './missionGeneration.js';
import './roadblock-campaign-preview.css';

const seed = 'reed-crossing-v205';
const slots = [
  {id:'high-bank', title:'High bank', summary:'Spend no Chakra on the approach and keep the squad on dry ground.'},
  {id:'survey', title:'Survey the river', summary:'Bring a scout and use the flood markers to look for an early warning.'}
];

const storageKey = slot => `dawn-reed-route-campaign-v2:${slot}`;

function readSlot(slot) {
  if (!slots.some(entry => entry.id === slot)) return null;
  try {
    const id = window.localStorage.getItem(storageKey(slot));
    const run = id && readCampaign(id)?.run;
    return run?.reedRouteCampaignSlot === slot ? {slot, id} : null;
  } catch { return null; }
}

const selectionFromUrl = () => readSlot(new URLSearchParams(window.location.search).get('slot'));

function makeCampaign(slot) {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  return ensureMissionState(ensurePrototypeVisuals({
    seed, day:3, squadNumber:1, ryo:150, jonin, squad:generateSquad(seed),
    ...(jonin.startingReserveEquipment?.length
      ? { armoryStock: Object.fromEntries(jonin.startingReserveEquipment.map(id => [id, 1])) } : {}),
    missions:{lanternRoadPatrolCleared:true}, reedRouteCampaignSlot:slot
  }));
}

export default function ReedRouteCampaignPreview() {
  const [selection, setSelection] = useState(selectionFromUrl);
  const [error, setError] = useState('');
  useEffect(() => {
    const sync = () => { setSelection(selectionFromUrl()); setError(''); };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  function open(slot) {
    const saved = readSlot(slot);
    const id = saved?.id ?? createCampaign({screen:'squad', run:makeCampaign(slot)});
    if (!id) { setError('The test campaign could not be saved. Check browser storage and try again.'); return; }
    if (!saved) {
      try { window.localStorage.setItem(storageKey(slot), id); }
      catch { setError('The campaign was created, but this page could not remember its slot. Use Load Game to reopen it.'); return; }
    }
    const url = new URL(window.location.href);
    url.searchParams.set('slot', slot);
    window.history.pushState(null, '', url);
    setSelection({slot, id});
  }
  if (selection) {
    const missionId = reedCrossingSurvey(readCampaign(selection.id)?.run)?.id;
    return <AppM3 key={selection.id} initialCampaignId={selection.id} startAtMissionBoard
      initialBoardMissionId={missionId}/>;
  }
  return <main className="roadblock-campaign-preview" data-reed-route-launcher="">
    <div className="roadblock-campaign-panel">
      <p className="roadblock-campaign-kicker">Dawn Village · Campaign preview</p>
      <h1>Reed Crossing Survey</h1>
      <p>Follow the 12-stage mission route from Dawn’s South Gate to Reed Crossing and back. Choose from connected activity nodes on the way, then clear the footbridge for Tomoe’s chart.</p>
      <div className="roadblock-campaign-slots">
        {slots.map(({id,title,summary}) => <section key={id}>
          <h2>{title}</h2><p>{summary}</p>
          <button type="button" data-reed-route-slot={id} onClick={() => open(id)}>
            {readSlot(id) ? 'Resume' : 'Start'} {id === 'high-bank' ? 'high bank' : 'survey'} test campaign
          </button>
        </section>)}
      </div>
      <p className="roadblock-campaign-note">Both slots start with the same squad and keep separate progress. You can choose either approach in either slot. Live saves are not changed.</p>
      {error && <p role="alert">{error}</p>}
    </div>
  </main>;
}
