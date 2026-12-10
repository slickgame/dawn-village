import React, { useState } from 'react';
import { createCampaign, markCampaignPlayed, readCampaign } from './campaignSaves.js';
import { generateSquad } from './generator.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMissionState } from './missionGeneration.js';
import './route-pool-preview.css';

const slots = [
  { id: 'a', title: 'Trail A', seed: 'route-pool-playtest-a' },
  { id: 'b', title: 'Trail B', seed: 'route-pool-playtest-b' },
];

const keyFor = slot => 'dawn-route-pool-preview-v1:' + slot.id;

export function isRoutePoolPreviewHost(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname) ||
    /^dawn-village-playtest-[a-z0-9-]+-slickgames-projects\.vercel\.app$/.test(hostname);
}

function slotCampaign(slot) {
  try {
    const id = window.localStorage.getItem(keyFor(slot));
    const run = id && readCampaign(id)?.run;
    return run?.routePoolPreviewSlot === slot.id && run.seed === slot.seed ? id : null;
  } catch {
    return null;
  }
}

function createPlaytest(slot) {
  const jonin = finalizeCreator({
    ...freshCreator(),
    name: 'Rin · ' + slot.title,
    affinity: 'Fire',
    primary: 'Ninjutsu',
    secondary: 'Taijutsu',
    specialty: 'Generalist',
    selectedTechniqueIds: ['ember-shot'],
  });

  // Both slots have the same starting roster, no accepted contract, and no
  // itinerary. The real mission deployment rolls their stops and connections.
  const roster = 'reed-crossing-v205';
  const setup = ensurePrototypeVisuals({
    seed: roster,
    day: 3,
    squadNumber: 1,
    ryo: 150,
    jonin,
    squad: generateSquad(roster),
    ...(jonin.startingReserveEquipment?.length
      ? { armoryStock: Object.fromEntries(jonin.startingReserveEquipment.map(id => [id, 1])) }
      : {}),
    missions: { lanternRoadPatrolCleared: true },
    routePoolPreviewSlot: slot.id,
  });
  const run = ensureMissionState({ ...setup, seed: slot.seed });
  return createCampaign({ screen: 'squad', run });
}

function titleUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete('preview');
  return url.pathname + url.search + url.hash;
}

export default function RoutePoolPreview() {
  const [error, setError] = useState('');
  if (!isRoutePoolPreviewHost(window.location.hostname)) return null;

  function launch(slot) {
    if (!isRoutePoolPreviewHost(window.location.hostname)) return;
    const saved = slotCampaign(slot);
    if (saved) {
      // The ordinary title's Continue button loads the most recently played
      // campaign. The marked save has already been verified as this test slot.
      if (!markCampaignPlayed(saved)) {
        setError('This test campaign could not be reopened. Try Load Game from the title screen.');
        return;
      }
    } else {
      const id = createPlaytest(slot);
      if (!id) {
        setError('The test campaign could not be saved. Check browser storage and try again.');
        return;
      }
      try {
        window.localStorage.setItem(keyFor(slot), id);
      } catch {
        // The game can still Continue into its newly created campaign.
      }
    }
    window.location.assign(titleUrl());
  }

  return <main className="route-pool-preview" aria-labelledby="route-pool-preview-title">
    <div className="route-pool-preview-panel">
      <p className="route-pool-preview-kicker">Dawn Village · Field route playtest</p>
      <h1 id="route-pool-preview-title">Same mission, a different trail</h1>
      <p>Choose a test campaign, select <strong>Continue</strong> at the title screen, then open the Mission Board and deploy.
        Reed Crossing is ready in both slots. Pick the same mission twice to compare its stops and branches.</p>
      <div className="route-pool-preview-slots">
        {slots.map(slot => {
          const saved = slotCampaign(slot);
          return <section key={slot.id} aria-labelledby={'route-pool-slot-' + slot.id}>
            <h2 id={'route-pool-slot-' + slot.id}>{slot.title}</h2>
            <p>{saved ? 'Resume this test campaign.' : 'Start with a fresh route and the same squad.'}</p>
            <button type="button" onClick={() => launch(slot)}>{saved ? 'Resume' : 'Start'} {slot.title}</button>
          </section>;
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <footer>These test campaigns are separate and don’t change your main playtest saves.
        <a href={titleUrl()}>Open the title screen</a>
      </footer>
    </div>
  </main>;
}
