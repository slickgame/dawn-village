import React, { useState } from 'react';
import './title-new-game.css';

const CAMPAIGNS_PER_PAGE = 3;

export default function CampaignRegisterDialog({ Dialog, campaigns, error, onClose, onCreate }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(campaigns.length / CAMPAIGNS_PER_PAGE));
  const currentPage = Math.min(page, pageCount - 1);
  const start = currentPage * CAMPAIGNS_PER_PAGE;
  const visibleCampaigns = campaigns.slice(start, start + CAMPAIGNS_PER_PAGE);

  return (
    <Dialog title="Begin a new game?" className="dvr-dialog" onClose={onClose}>
      <div className="dvr-panels">
        <section className="dvr-assignment" aria-labelledby="dvr-assignment-heading">
          <h3 id="dvr-assignment-heading" className="dvr-nameplate">New assignment</h3>
          <div className="dvr-assignment-copy">
            <p>A separate save is created when you confirm Begin Assignment.</p>
            <p>Your existing campaigns stay available in Load Game.</p>
          </div>
        </section>
        <section className="dvr-saves" aria-labelledby="dvr-saves-heading">
          <h3 id="dvr-saves-heading" className="dvr-nameplate">Saved campaigns</h3>
          {visibleCampaigns.length ? (
            <ul className="dvr-save-list" aria-label="Saved campaigns">
              {visibleCampaigns.map(({ id, run }) => (
                <li key={id}>
                  <strong>{run.squadNumber ? `Squad ${run.squadNumber}` : 'Your squad'}</strong>
                  <span>Day {run.day || 1}</span>
                </li>
              ))}
            </ul>
          ) : <p className="dvr-empty">No saved campaigns on this device.</p>}
          {pageCount > 1 && (
            <nav className="dvr-pager" aria-label="Saved campaign pages">
              <button type="button" aria-label="Previous saved campaigns" aria-disabled={currentPage === 0}
                onClick={() => { if (currentPage > 0) setPage(currentPage - 1); }}>‹</button>
              <span role="status">Page {currentPage + 1} of {pageCount}</span>
              <button type="button" aria-label="Next saved campaigns" aria-disabled={currentPage === pageCount - 1}
                onClick={() => { if (currentPage < pageCount - 1) setPage(currentPage + 1); }}>›</button>
            </nav>
          )}
        </section>
      </div>
      {error && <p className="dvr-error" role="alert">{error}</p>}
      <div className="dvr-actions">
        <button type="button" onClick={onClose}>Back</button>
        <button type="button" className="dvr-primary" onClick={onCreate}>Open character creator</button>
      </div>
    </Dialog>
  );
}
