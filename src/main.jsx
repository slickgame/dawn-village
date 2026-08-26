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

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <GeninCombatArtTest />
  </React.StrictMode>
);
