import React, { useState } from 'react';
import { createCampaign, markCampaignPlayed, readCampaign } from './campaignSaves.js';
import { generateSquad } from './generator.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { ensureMissionState } from './missionGeneration.js';
import { REED_SKIRMISH_PLAYTEST_SEED } from './reedSkirmishPlaytest.js';
import './route-pool-preview.css';

const trailSlots = [
  { id: 'a', title: 'Trail A', seed: 'route-pool-playtest-a' },
  { id: 'b', title: 'Trail B', seed: 'route-pool-playtest-b' },
];
const skirmishSlots = [
  { id: 'fresh', title: 'Fresh squad', seed: REED_SKIRMISH_PLAYTEST_SEED,
    description: 'Full health and chakra. Take the optional fight or conserve your squad for the footbridge.' },
  { id: 'injured', title: 'Injured squad', seed: REED_SKIRMISH_PLAYTEST_SEED,
    description: 'Same squad and route, but the Genin start at around 60% health and 65% chakra. The Jōnin starts in better condition.' },
];

const keyFor = (slot, skirmish) => (skirmish ? 'dawn-reed-skirmish-preview-v1:' : 'dawn-route-pool-preview-v1:') + slot.id;

export function isRoutePoolPreviewHost(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname) ||
    /^dawn-village-playtest-[a-z0-9-]+-slickgames-projects\.vercel\.app$/.test(hostname);
}

function slotCampaign(slot, skirmish) {
  try {
    const id = window.localStorage.getItem(keyFor(slot, skirmish));
    const run = id && readCampaign(id)?.run;
    const flag = skirmish ? run?.reedSkirmishPlaytest : run?.routePoolPreviewSlot;
    return flag === slot.id && run.seed === slot.seed ? id : null;
  } catch {
    return null;
  }
}

function createPlaytest(slot, skirmish) {
  const jonin = finalizeCreator({
    ...freshCreator(),
    name: skirmish ? 'Rin' : 'Rin · ' + slot.title,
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
    ...(skirmish ? { reedSkirmishPlaytest: slot.id } : { routePoolPreviewSlot: slot.id }),
  });
  const run = ensureMissionState({ ...setup, seed: slot.seed });
  return createCampaign({ screen: 'squad', run });
}

function titleUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete('preview');
  return url.pathname + url.search + url.hash;
}

export default function RoutePoolPreview({ skirmish = false }) {
  const [error, setError] = useState('');
  if (!isRoutePoolPreviewHost(window.location.hostname)) return null;
  const slots = skirmish ? skirmishSlots : trailSlots;

  function launch(slot) {
    if (!isRoutePoolPreviewHost(window.location.hostname)) return;
    const saved = slotCampaign(slot, skirmish);
    if (saved) {
      // The ordinary title's Continue button loads the most recently played
      // campaign. The marked save has already been verified as this test slot.
      if (!markCampaignPlayed(saved)) {
        setError('This test campaign could not be reopened. Try Load Game from the title screen.');
        return;
      }
    } else {
      const id = createPlaytest(slot, skirmish);
      if (!id) {
        setError('The test campaign could not be saved. Check browser storage and try again.');
        return;
      }
      try {
        window.localStorage.setItem(keyFor(slot, skirmish), id);
      } catch {
        // The game can still Continue into its newly created campaign.
      }
    }
    window.location.assign(titleUrl());
  }

  return <main className={'route-pool-preview' + (skirmish ? ' reed-skirmish-launcher' : '')} aria-labelledby="route-pool-preview-title">
    <div className="route-pool-preview-panel">
      <p className="route-pool-preview-kicker">Dawn Village · {skirmish ? 'Reed Crossing playtest' : 'Field route playtest'}</p>
      <h1 id="route-pool-preview-title">{skirmish ? 'One fork, two squad conditions' : 'Same mission, a different trail'}</h1>
      {skirmish ? <p>Start a test, select <strong>Continue</strong> at the title screen, then open
        <strong> Mission Board → Reed Crossing Survey</strong>. Deploy the same team in both saves and choose
        <strong> Take the old chart</strong> to reach Stage 1. The required footbridge fight lies farther ahead in either run.</p>
        : <p>Choose a test campaign, select <strong>Continue</strong> at the title screen, then open the Mission Board and deploy.
        Reed Crossing is ready in both slots. Pick the same mission twice to compare its stops and branches.</p>}
      <div className="route-pool-preview-slots">
        {slots.map(slot => {
          const saved = slotCampaign(slot, skirmish);
          return <section key={slot.id} data-condition={skirmish ? slot.id : undefined} aria-labelledby={'route-pool-slot-' + slot.id}>
            <h2 id={'route-pool-slot-' + slot.id}>{slot.title}</h2>
            <p>{saved ? 'Resume this test campaign.' : slot.description || 'Start with a fresh route and the same squad.'}</p>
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
