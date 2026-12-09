import React, { useId } from 'react';
import TreasureArt from './TreasureArt.jsx';
import { LANTERN_REWARD_OBJECTIVES } from './lanternObjectiveRewards.js';
import './lanternOptionalObjectives.css';

export default function LanternOptionalObjectives({ mission, briefing = false }) {
  const headingId = useId();
  if (mission?.archetype !== 'lantern-run' || mission.optionalObjectivesEnabled !== true) return null;
  const Heading = briefing ? 'h2' : 'h3';

  return (
    <section className="loo-optional" aria-labelledby={headingId}>
      <header className="loo-header">
        <Heading id={headingId}>Additional Objectives</Heading>
        <small>No key required</small>
      </header>
      <ul className="loo-list" role="list">
        {LANTERN_REWARD_OBJECTIVES.map(({ id, label, tier }) => (
          <li className="loo-row" key={id} data-tier={tier}>
            <TreasureArt tier={tier} kind="chest" compact decorative />
            <span>{label}</span>
            <strong>{tier} Chest</strong>
          </li>
        ))}
      </ul>
      {briefing && <p className="loo-note">Ordinary weapon ammunition does not count as a consumable.</p>}
    </section>
  );
}
