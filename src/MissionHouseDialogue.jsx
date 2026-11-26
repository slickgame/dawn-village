import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { Crest } from './missionPresentation.jsx';
import './MissionHouseDialogue.css';

const greeting = 'Morning. Looking for a mission?';
const contractAdvice = 'Check the expected return before you accept. I give clients a date, and they remember it.';

export default function MissionHouseDialogue({ onClose }) {
  const dialog = useRef(null);
  const titleId = useId();
  const lineId = useId();
  const [heardAdvice, setHeardAdvice] = useState(false);

  useLayoutEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog className="mission-house" ref={dialog} aria-labelledby={titleId} aria-describedby={lineId} onClose={onClose}>
      <header className="mission-house-title">
        <Crest />
        <h2 id={titleId}>Mission House</h2>
      </header>
      <img className="mission-house-portrait" src="/images/missions/mission-house/ema-dialogue.webp" alt="" />
      <nav className="mission-house-actions" aria-label="Mission House actions">
        <button className="mission-house-primary" type="button" onClick={() => dialog.current.close()}>
          <span aria-hidden="true">◇</span>Mission Board
        </button>
        <button type="button" disabled={heardAdvice} onClick={() => setHeardAdvice(true)}>
          <span aria-hidden="true">◇</span>Talk
        </button>
      </nav>
      <section className="mission-house-line" aria-label="Ema's dialogue">
        <h3>Ema</h3>
        <p id={lineId} aria-live="polite">{heardAdvice ? contractAdvice : greeting}</p>
      </section>
    </dialog>
  );
}
