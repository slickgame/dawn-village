import React from 'react';
import './MissionRankStamp.css';

const missionRanks = new Set(['D', 'C', 'B', 'A', 'S']);

export default function MissionRankStamp({ rank }) {
  const grade = missionRanks.has(rank) ? rank : null;

  return (
    <span className="mb-rank-stamp" data-rank={grade} role="img" aria-label={grade ? `${grade} rank` : 'Rank unavailable'}>
      <span className="mb-rank-stamp-imprint" aria-hidden="true">
        <span className="mb-rank-stamp-letter">{grade ?? '—'}</span>
        <span className="mb-rank-stamp-label">Rank</span>
      </span>
    </span>
  );
}
