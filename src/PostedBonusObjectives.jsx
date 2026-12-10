import React from 'react';
import { treasureArtSrc } from './TreasureArt.jsx';
import './posted-bonus-objectives.css';

export default function PostedBonusObjectives({ objectives }) {
  if (!Array.isArray(objectives) || objectives.length === 0) return null;
  return <section className="posted-bonus" aria-label="Additional objectives">
    {objectives.map(({id, label, reward}) => {
      const art = reward?.type === 'chest' && treasureArtSrc(reward.tier, 'chest');
      return <div className="posted-bonus-row" key={id}>
        {art && <img src={art} alt="" width="48" height="48" />}
        <div className="posted-bonus-copy">
          <small>Optional objective</small>
          <strong>{label}</strong>
          {reward?.type === 'chest' && <span>{reward.unlocked ? 'Unlocked ' : ''}{reward.tier} Chest
            {reward.unlocked && <small className="posted-bonus-key"> · No key required</small>}</span>}
        </div>
      </div>;
    })}
  </section>;
}
