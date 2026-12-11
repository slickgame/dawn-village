import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './AppM3.jsx';
import GeninCombatArtTest from './GeninCombatArtTest.jsx';
import './styles.css';
import './m4-genin-integration.css';
import './m4-turnrail-left.css';
import './m4-command-scroll.css';
import './m4-combat-fullscreen.css';
import './m4-command-overlay.css';
import './m4-center-offset.css';
import './m4-mission-combat-context.css';
import './m4-combat-outcome-overlay.css';
import './m4-battlefield-themes.css';
import './m4-art-first-combat.css';
import './m4-combat-polish-a.css';
import './m4-combat-polish-b.css';
import './m4-combat-polish-c.css';
import './m4-combat-animation.css';
import './m4-jutsu-effects.css';
import './m4-encounter-transitions.css';
import './m4-combat-readability.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
const query = new URLSearchParams(window.location.search);
const preview = query.get('preview');

if (preview === 'combat') {
  import('./CombatMenuPreview.jsx').then(({ default: CombatMenuPreview }) => {
    root.render(<React.StrictMode><CombatMenuPreview /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Combat practice could not load</h1>
      <p>Reload this page to retry, or return to the game.</p><a href="/">Return to the game</a></main>);
  });
} else if (preview === 'mission-preparation') {
  import('./MissionPreparationPreview.jsx').then(({ default: MissionPreparationPreview }) => {
    root.render(<React.StrictMode><MissionPreparationPreview /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Mission preparation preview could not load</h1>
      <p>Reload this page to retry, or return to the game.</p><a href={import.meta.env.BASE_URL}>Return to the game</a></main>);
  });
} else if (preview === 'story-ledger') {
  import('./StoryLedgerPreview.jsx').then(({ default: StoryLedgerPreview }) => {
    root.render(<React.StrictMode><StoryLedgerPreview /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Story Ledger preview could not load</h1>
      <p>Reload this page to retry, or return to the game.</p><a href={import.meta.env.BASE_URL}>Return to the game</a></main>);
  });
} else if (preview === 'reward-ledger') {
  import('./RewardLedgerPreview.jsx').then(({ default: RewardLedgerPreview }) => {
    root.render(<React.StrictMode><RewardLedgerPreview /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Reward Ledger preview could not load</h1><a href="/">Return to the game</a></main>);
  });
} else if (preview === 'route-icons') {
  import('./RouteIconsPreview.jsx').then(({ default: RouteIconsPreview, isRoutePoolPreviewHost }) => {
    root.render(isRoutePoolPreviewHost(window.location.hostname)
      ? <React.StrictMode><RouteIconsPreview /></React.StrictMode>
      : <React.StrictMode><App /><GeninCombatArtTest /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Route icon study could not load</h1><a href="/">Return to the game</a></main>);
  });
} else if (preview === 'route-pools' || preview === 'reed-skirmish') {
  import('./RoutePoolPreview.jsx').then(({ default: RoutePoolPreview, isRoutePoolPreviewHost }) => {
    root.render(isRoutePoolPreviewHost(window.location.hostname)
      ? <React.StrictMode><RoutePoolPreview skirmish={preview === 'reed-skirmish'} /></React.StrictMode>
      : <React.StrictMode><App /><GeninCombatArtTest /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Field route preview could not load</h1><a href="/">Return to the game</a></main>);
  });
} else if (preview === 'relationships') {
  import('./RelationshipsPreview.jsx').then(({ default: RelationshipsPreview }) => {
    root.render(<React.StrictMode><RelationshipsPreview stress={query.get('stress') === '1'} /></React.StrictMode>);
  }).catch(() => {
    root.render(<main role="alert"><h1>Relationships preview could not load</h1>
      <p>Reload this page to retry, or return to the game.</p><a href={import.meta.env.BASE_URL}>Return to the game</a></main>);
  });
} else {
  root.render(<React.StrictMode><App /><GeninCombatArtTest /></React.StrictMode>);
}


import './m6-integration.css';

import './v10-combat.css';
import './mobile-combat-v193.css';
