import React, { useEffect, useState } from 'react';
import AppM3 from './AppM3.jsx';
import { createCampaign, readCampaign } from './campaignSaves.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMissionState } from './missionGeneration.js';
import { ROADBLOCK_ESCAPE_PREVIEW_RULES } from './roadblockEscapePreviewRules.js';
import './roadblock-campaign-preview.css';

const seed = 'lantern-campaign-0';
const slots = [
  { id: 'center', title: 'Center breach', summary: 'Break the rock to shorten the carrier’s retreat.' },
  { id: 'west', title: 'West detour', summary: 'Leave the rock and take the longer way around.' },
];
const keyFor = slot => `dawn-roadblock-campaign-preview-v2:${slot}`;

function readSlot(slot) {
  if (!slots.some(entry => entry.id === slot)) return null;
  try {
    const id = window.localStorage.getItem(keyFor(slot));
    const run = id && readCampaign(id)?.run;
    return run?.roadblockEscapePreview === ROADBLOCK_ESCAPE_PREVIEW_RULES && run.roadblockCampaignSlot === slot
      ? { slot, id } : null;
  } catch { return null; }
}

const selectionFromUrl = () => readSlot(new URLSearchParams(window.location.search).get('slot'));

function makeCampaign(slot) {
  const jonin = finalizeCreator({ ...freshCreator(), name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Generalist', selectedTechniqueIds: ['ember-shot'] });
  return ensureMissionState(ensurePrototypeVisuals({
    seed,
    day: 3,
    squadNumber: 1,
    ryo: 150,
    jonin,
    ...(jonin.startingReserveEquipment?.length
      ? { armoryStock: Object.fromEntries(jonin.startingReserveEquipment.map(id => [id, 1])) } : {}),
    squad: generateSquad(seed),
    missions: { lanternRoadPatrolCleared: true },
    roadblockEscapePreview: ROADBLOCK_ESCAPE_PREVIEW_RULES,
    roadblockCampaignSlot: slot,
  }));
}

export default function RoadblockCampaignPreview() {
  const [selection, setSelection] = useState(selectionFromUrl);
  const [error, setError] = useState('');

  useEffect(() => {
    const navigate = () => {
      setSelection(selectionFromUrl());
      setError('');
    };
    window.addEventListener('popstate', navigate);
    return () => window.removeEventListener('popstate', navigate);
  }, []);

  function open(slot) {
    const saved = readSlot(slot);
    const id = saved?.id ?? createCampaign({ screen: 'squad', run: makeCampaign(slot) });
    if (!id) {
      setError('The test campaign could not be saved. Check browser storage and try again.');
      return;
    }
    if (!saved) {
      try { window.localStorage.setItem(keyFor(slot), id); }
      catch {
        setError('The campaign was created, but this page could not remember its slot. Use Load Game on this preview to reopen it.');
        return;
      }
    }
    const url = new URL(window.location.href);
    url.searchParams.set('slot', slot);
    window.history.pushState(null, '', url);
    setSelection({ slot, id });
  }

  if (selection) return <AppM3 key={selection.id} initialCampaignId={selection.id} startAtMissionBoard />;

  return <main className="roadblock-campaign-preview" data-roadblock-campaign-launcher="">
    <div className="roadblock-campaign-panel">
      <p className="roadblock-campaign-kicker">Dawn Village · Campaign preview</p>
      <h1>Roadblock Escape</h1>
      <p>Choose Roadblock Escape on the Mission Board, deploy your squad, and bring the stranded courier to the lantern. You can leave without defeating every enemy.</p>
      <p>Optional objective: use no consumable items to earn an unlocked Bronze Chest.</p>
      <div className="roadblock-campaign-slots">
        {slots.map(({ id, title, summary }) => <section key={id}>
          <h2>{title}</h2>
          <p>{summary}</p>
          <button type="button" data-roadblock-campaign-slot={id} onClick={() => open(id)}>
            {readSlot(id) ? 'Resume' : 'Start'} {id} test campaign
          </button>
        </section>)}
      </div>
      <p className="roadblock-campaign-note">Both slots start with the same squad and keep separate progress. The name is for comparison only. You can take either lane in either slot. Lantern Run keeps its own posting and record. Live saves and older preview slots are not used.</p>
      {error && <p role="alert">{error}</p>}
    </div>
  </main>;
}
