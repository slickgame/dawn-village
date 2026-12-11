import React, { useEffect, useRef, useState } from 'react';
import { OPENING_MS } from './combatPresentation.js';
import CombatSandbox from './CombatSandbox.jsx';
import CombatVisualDirector from './CombatVisualDirector.jsx';
import CombatChromeDirector from './CombatChromeDirector.jsx';
import { activeMissionCombatSpec } from './combat.js';
import { REED_ROUTE_SKIRMISH_REASON } from './reedRouteSkirmish.js';

function missionEncounterFromRun(run) {
  const active = activeMissionCombatSpec(run);
  if (active) return active;

  const mission = run?.missions?.activeMission;
  const dangerous = mission?.encounterState?.spec;
  const routine = mission?.routineEncounters?.active?.spec;
  return dangerous || routine || null;
}

function setText(node, value) {
  if (node && node.textContent !== value) node.textContent = value;
}

function updateMissionCombatChrome(encounter, mission) {
  const root = document.querySelector('.m3-backdrop');
  if (!root || !encounter) return;

  const outcome = root.querySelector('.m3-outcome');
  if (!outcome) return;

  const eyebrow = outcome.querySelector('.m3-eyebrow');
  const copy = outcome.querySelector('h2 + p');
  const buttons = [...outcome.querySelectorAll('button')];
  const replay = buttons.find(button => /replay encounter/i.test(button.textContent || ''));
  const returnButton = buttons.find(button => /return to game|return to mission/i.test(button.textContent || ''));

  setText(eyebrow, mission?.title ? `${mission.title} · Combat Complete` : 'Mission Combat Complete');
  // Lantern Run's native outcome names the courier objective and must not be
  // overwritten by the generic hostile-contact language.
  if (copy && !encounter.lanternEscort) {
    setText(copy, encounter.kind === 'mutant-cat'
      ? outcome.classList.contains('victory') ? 'The calico is subdued and alive. Return to the mission to help the wildlife handler stabilize her and secure transport. Squad resources retain their ending values.' : 'Containment failed. The wildlife team takes over. Return to file the outcome; spent supplies and squad condition are recorded.'
      : encounter.dangerous
      ? 'The dangerous engagement is resolved. The squad returns with its ending HP, Chakra and supplies. Documented wounds and diagnoses carry into the mission report.'
      : 'The contact is resolved. The squad returns with its ending HP, Chakra and supplies. Documented wounds and diagnoses carry into the mission report.');
  }
  if (replay && replay.style.display !== 'none') replay.style.display = 'none';
  setText(returnButton, 'Return to Mission');
}

function MissionInfoOverlay({ encounter, mission, restored }) {
  const [introVisible, setIntroVisible] = useState(!restored);
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    setIntroVisible(!restored);
    setInfoOpen(false);
    const timer = window.setTimeout(() => setIntroVisible(false), OPENING_MS);
    return () => window.clearTimeout(timer);
  }, [encounter?.id, mission?.id, restored]);

  if (!encounter) return null;

  const contact = mission?.routineEncounters?.active;
  const skirmish = contact?.reason === REED_ROUTE_SKIRMISH_REASON && contact.spec?.id === encounter.id;
  const rank = mission?.rank || encounter.trueThreatRank || 'D';
  const type = skirmish ? 'Optional Skirmish' : mission?.archetypeLabel || (encounter.dangerous ? 'Dangerous Escalation' : 'Field Contact');
  const title = encounter.title || mission?.title || 'Mission Engagement';
  const objective = skirmish ? 'Defeat both poachers at the survey marker.'
    : mission?.objective || encounter.subtitle || 'Mission opposition detected.';
  const contactType = skirmish ? 'Optional Skirmish' : encounter.kind === 'mutant-cat' && mission?.rank === 'C' ? 'Expected Containment' : encounter.dangerous ? 'Dangerous Escalation' : 'Expected Contact';
  const terrain = skirmish ? 'Dry bank' : mission?.terrain;
  const threat = encounter.trueThreatRank || mission?.rank || 'D';

  return (
    <>
      <section className={`m4-mission-combat-context ${encounter.dangerous ? 'dangerous' : ''} ${introVisible ? 'visible' : 'hidden'}`} aria-hidden={!introVisible}>
        <span>{rank}-RANK · {type}</span>
        <b>{title}</b>
        <small>{objective}</small>
      </section>

      <button
        type="button"
        className={`m4-mission-info-button ${introVisible ? '' : 'visible'}`}
        onClick={() => setInfoOpen(true)}
        aria-label="Show mission combat information"
        title="Mission information"
      >
        i
      </button>

      {infoOpen && <div className="m4-mission-info-backdrop" role="presentation" onClick={() => setInfoOpen(false)}>
        <section className={`m4-mission-info-popover ${encounter.dangerous ? 'dangerous' : ''}`} role="dialog" aria-modal="true" aria-label="Mission combat information" onClick={event => event.stopPropagation()}>
          <button type="button" className="m4-mission-info-close" onClick={() => setInfoOpen(false)} aria-label="Close mission information">×</button>
          <p className="m4-mission-info-eyebrow">{rank}-RANK · {type}</p>
          <h2>{title}</h2>
          <p className="m4-mission-info-objective">{objective}</p>
          <div className="m4-mission-info-grid">
            <div><span>Contact</span><b>{contactType}</b></div>
            <div><span>Threat</span><b>{threat}-Rank</b></div>
            {mission?.destination && <div><span>Location</span><b>{mission.destination}</b></div>}
            {terrain && <div><span>Terrain</span><b>{terrain}</b></div>}
          </div>
          {encounter.subtitle && encounter.subtitle !== objective && <p className="m4-mission-info-note">{encounter.subtitle}</p>}
        </section>
      </div>}
    </>
  );
}

export default function MissionAwareCombatSandbox(props) {
  const encounterRef = useRef(missionEncounterFromRun(props.run));
  const missionRef = useRef(props.run?.missions?.activeMission || null);
  const encounter = encounterRef.current;
  const mission = missionRef.current;

  useEffect(() => {
    if (!encounter) return undefined;

    const apply = () => updateMissionCombatChrome(encounter, mission);
    apply();

    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [encounter, mission]);

  return (
    <>
      <CombatSandbox {...props}/>
      <CombatVisualDirector run={props.run}/>
      <CombatChromeDirector/>
      <MissionInfoOverlay encounter={encounter} mission={mission} restored={!!props.initialCheckpoint?.battle}/>
    </>
  );
}

