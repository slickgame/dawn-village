import React, { useEffect, useId, useRef, useState } from 'react';
import MissionReport from './MissionReport.jsx';
import { ROADBLOCK_ESCAPE_ARCHETYPE, isCourierExtractionArchetype } from './missionGeneration.js';
import { REED_ISLET_BATTLEFIELD_ID, REED_ISLET_CAMPAIGN_RULES } from './chartedBattlefield.js';
import { ROADBLOCK_ESCAPE_LAYOUT, ROADBLOCK_ESCAPE_PREVIEW_RULES, ROADBLOCK_ESCAPE_TITLE } from './roadblockEscapePreviewRules.js';
import {
  avoidRoutineEncounter,
  beginRoutineEncounter,
  continueAfterRoutineEncounter
} from './routineEncounter.js';
import { roadblockFieldArt } from './roadblockFieldPresentation.js';
import './roadblock-contact.css';

const contactIcons = '/images/mission-debrief/cel-icons/';
const roadblockPhases = {
  revealed: {
    label: 'Hostile contact',
    title: 'The courier is stranded at the roadblock.',
    detail: 'The wardens are waiting at the lantern to the south. Take the west detour, or break the cracked rock to open a shorter lane.',
    icon: 'compass'
  },
  combat: {
    label: 'Ready to engage',
    title: 'Roadblock Escape',
    detail: 'Hoshino Crossing · Escort the courier south.',
    icon: 'map'
  },
  victory: {
    label: 'Courier extracted',
    title: 'The courier reaches the lantern.',
    icon: 'gate'
  }
};

function ContactIcon({ name }) {
  return <img className="rbc-icon" src={contactIcons + name + '.webp'} alt="" width="38" height="38" />;
}

function RoadblockContact({ mission, active, message, start, avoid, enterCombat, continueMission }) {
  const phase = active.status;
  const presentation = roadblockPhases[phase];
  const hero = roadblockFieldArt(phase === 'victory' ? 'handoff' : 'contact');
  const titleId = useId();
  const title = useRef(null);
  const result = phase === 'victory';
  const ready = phase === 'combat';
  const detail = result
    ? `${active.extraction?.actorName || 'The squad'} brought the courier to the road wardens. Return to Dawn to file the rescue.`
    : presentation.detail;
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [phase]);

  const preparations = [
    { key: 'standard', icon: 'people', title: 'Begin the rescue', detail: 'Approach the roadblock with your selected squad and ordinary gear.' },
    { key: 'jonin-overwatch', icon: 'compass', title: 'Jonin Overwatch', detail: 'The Jonin begins guarded and ready to absorb pressure if the students get in trouble.' },
    { key: 'prepared-ambush', icon: 'spark', title: 'Prepared Opening', detail: active.detectedEarly
      ? 'Use the advance warning to begin with the squad braced for the first exchange.'
      : 'Requires advance warning from field Intel or Readiness.', disabled: !active.detectedEarly },
    { key: 'avoid', icon: 'map', title: 'Avoid Contact', detail: active.mandatory
      ? 'This opposition is tied directly to the mission objective.'
      : active.detectedEarly ? 'Take a slower route around the hostile group and preserve combat resources.'
      : 'The contact was not detected early enough to bypass safely.', disabled: !active.detectedEarly || active.mandatory }
  ];

  return (
    <section className="rbc-shell" data-phase={phase} aria-labelledby={titleId}>
      <header className="rbc-hero">
        <img className="rbc-scene" src={hero.src} alt={hero.alt} style={{ objectPosition: hero.position }}
          onError={event => {
            if (hero.fallbackSrc && event.currentTarget.getAttribute('src') !== hero.fallbackSrc) {
              event.currentTarget.src = hero.fallbackSrc;
            }
          }} />
        <div className="rbc-hero-copy">
          <p className="rbc-place"><ContactIcon name={presentation.icon} />Hoshino Crossing</p>
          <p className="rbc-phase">{presentation.label}</p>
          <h1 ref={title} tabIndex={-1} id={titleId}>{presentation.title}</h1>
          <p className="rbc-lede">{detail}</p>
        </div>
      </header>

      {result ? (
        <div className="rbc-brief">
          <section className="rbc-callout" aria-label="Lantern handoff">
            <ContactIcon name="report" />
            <div><h2>Lantern handoff</h2><p>The wardens have the courier. The squad can continue its return to Dawn.</p></div>
          </section>
          <div className="rbc-actions"><button type="button" className="rbc-primary" onClick={continueMission}>Continue Mission <span aria-hidden="true">›</span></button></div>
        </div>
      ) : (
        <>
          <dl className="rbc-facts">
            <div><dt>Posted rank</dt><dd>{mission.rank}-Rank</dd></div>
            <div><dt>Mission type</dt><dd>{mission.archetypeLabel}</dd></div>
            <div><dt>Early detection</dt><dd>{active.detectedEarly ? 'Yes' : 'No'}</dd></div>
            <div><dt>Objective fight</dt><dd>{active.mandatory ? 'Required' : 'No'}</dd></div>
          </dl>

          {ready ? (
            <div className="rbc-brief">
              <section className="rbc-callout" aria-label="Southbound escort">
                <ContactIcon name="scroll" />
                <div><h2>Southbound escort</h2>
                  <p>Reach the courier, then break the cracked rock or take the west detour to the lantern. Only the carrier can extract. If they fall, an adjacent teammate can recover the courier. Enemies can still be standing when you exit.</p>
                </div>
              </section>
              <div className="rbc-actions"><button type="button" className="rbc-primary" onClick={enterCombat}>Enter Combat <span aria-hidden="true">›</span></button></div>
            </div>
          ) : (
            <section className="rbc-formations" aria-label="Opening formation">
              <h2>Opening formation</h2>
              {message && <p className="rbc-message" role="alert">{message}</p>}
              <div className="rbc-options">
                {preparations.map(option => (
                  <button key={option.key} type="button" className="rbc-option" disabled={option.disabled}
                    data-standard={option.key === 'standard' ? '' : undefined} onClick={() => option.key === 'avoid' ? avoid() : start(option.key)}>
                    <ContactIcon name={option.icon} />
                    <span className="rbc-option-copy"><b>{option.title}</b><span>{option.detail}</span></span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </section>
  );
}

export default function RoutineEncounter({ run, onChange, onOpenCombat, onClose }) {
  const mission = run?.missions?.activeMission;
  const active = mission?.routineEncounters?.active;
  const [message, setMessage] = useState('');
  if (!mission || !active) return null;
  const reedFootbridge = active.reason === 'reed-footbridge';
  const reedIslet = reedFootbridge && active.spec?.chartedMapId === REED_ISLET_BATTLEFIELD_ID;
  const reedIsletRules = reedIslet && active.spec?.reedIsletRules === REED_ISLET_CAMPAIGN_RULES;
  const ferryLanding = active.reason === 'ferry-landing';
  const courierExtraction = isCourierExtractionArchetype(mission.archetype) && active.reason === mission.archetype;
  const roadblockEscape = courierExtraction && (active.status === 'revealed'
    ? mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE || mission.roadblockEscapePreview === ROADBLOCK_ESCAPE_PREVIEW_RULES
    : active.spec?.lanternEscort?.layout === ROADBLOCK_ESCAPE_LAYOUT);
  const flooded = reedFootbridge || (ferryLanding && mission.reedChartStatus === 'surveyed');

  const start = preparation => {
    const result = beginRoutineEncounter(run, preparation);
    if (!result.ok) { setMessage(result.reason || 'Unable to begin encounter.'); return; }
    setMessage('');
    onChange?.(result.run);
  };

  const avoid = () => {
    const result = avoidRoutineEncounter(run);
    if (!result.ok) { setMessage(result.reason || 'Unable to avoid encounter.'); return; }
    setMessage('');
    onChange?.(result.run);
  };

  if (mission.archetype === ROADBLOCK_ESCAPE_ARCHETYPE && courierExtraction && roadblockPhases[active.status]) {
    return <RoadblockContact {...{mission, active, message, start, avoid}}
      enterCombat={() => onOpenCombat?.(run)}
      continueMission={() => onChange?.(continueAfterRoutineEncounter(run))} />;
  }

  if (active.status === 'combat') {
    return (
      <section className="m41a-contact combat-ready">
        <p className="m41a-eyebrow">{courierExtraction ? 'Courier Extraction' : 'Expected Mission Combat'}</p>
        <h1>{active.spec?.title || 'Routine Hostile Contact'}</h1>
        <p>{active.spec?.subtitle || 'Opposition appears consistent with the posted mission threat.'}</p>
        <div className="m41a-contact-callout">
          <b>{courierExtraction ? 'Southbound escort' : reedIslet ? 'Reed Islet terrain' : flooded ? 'Flooded ground' : ferryLanding ? 'Dry landing' : 'Genin development opportunity'}</b>
          <span>{roadblockEscape
            ? 'Reach the courier, then break the cracked rock or take the west detour to the lantern. Only the carrier can extract. If they fall, an adjacent teammate can recover the courier. Enemies can still be standing when you exit.'
            : courierExtraction ? 'Reach the courier and bring them to the lantern exit. Clearing the opposition does not extract the courier.' : reedIsletRules
            ? 'Breakable timber mantlets flank the dry bridge. Walkable shallows test Chakra Control. A slip ends movement and adds +10 Delay without spending your action. Fire fizzles against targets in the shallows. Rough current is impassable.'
            : reedIslet ? 'The bridge is dry, the shallows are walkable, and rough current is impassable. Fire fizzles against targets in the shallows.' : flooded ? 'Standing water fills the Mid band. Fire deals no damage to targets there.' : ferryLanding
            ? 'The high-bank landing has no flooded bands. Mina keeps the passengers clear of the fight.'
            : 'This is not a hidden mission escalation. The player Jonin remains much stronger than a fresh Genin, but routine opposition is where the students should increasingly contribute under supervision.'}</span>
        </div>
        <div className="m41a-actions"><button type="button" onClick={() => onOpenCombat?.(run)}>Enter Combat</button></div>
      </section>
    );
  }

  if (active.status === 'victory') {
    return (
      <section className="m41a-contact aftermath victory">
        <p className="m41a-eyebrow">{courierExtraction ? 'Courier Extracted' : 'Hostiles Cleared'}</p>
        <h1>{courierExtraction ? 'The courier reaches the lantern.' : reedFootbridge ? 'The footbridge is open.' : ferryLanding ? 'The landing is clear.' : 'The squad wins the expected engagement.'}</h1>
        <p>{courierExtraction ? `${active.extraction?.actorName || 'The squad'} brought the courier to the road wardens. Return to Dawn to file the rescue.` : reedFootbridge ? 'The squad drops the toll rope and checks the route notes for Tomoe.' : ferryLanding
          ? 'Mina retrieves the lines and waves the passengers toward the ferry.'
          : 'HP, Chakra, items, and projectile stock used in the fight remain spent for the rest of the mission.'}</p>
        <div className="m41a-actions"><button type="button" onClick={() => onChange?.(continueAfterRoutineEncounter(run))}>Continue Mission</button></div>
      </section>
    );
  }

  if (active.status === 'defeat') {
    return <MissionReport run={run} onChange={onChange} onClose={onClose}/>;
  }

  return (
    <section className="m41a-contact reveal">
      <div className="m41a-contact-mark">⚔</div>
      <p className="m41a-eyebrow">{courierExtraction ? 'Hoshino Crossing · ' + (roadblockEscape ? ROADBLOCK_ESCAPE_TITLE : 'Lantern Run') : reedFootbridge ? 'Reed Footbridge' : ferryLanding ? mission.destination : 'Routine Hostile Contact'}</p>
      <h1>{courierExtraction ? 'The courier is stranded at the roadblock.' : reedFootbridge ? 'A toll rope blocks the footbridge.' : ferryLanding ? 'Rope thieves block the landing.' : 'Opposition ahead matches the mission’s expected threat.'}</h1>
      <p>{roadblockEscape
        ? 'The wardens are waiting at the lantern to the south. Take the west detour, or break the cracked rock to open a shorter lane.'
        : courierExtraction ? 'The wardens hold the lantern line to the south. Get the courier back to them safely.' : reedFootbridge ? active.detectedEarly
        ? 'The squad spots a lookout behind the flood marker. The poachers are still watching the high bank, giving the squad time to prepare.'
        : 'As the squad rounds the high bank, the poachers pull their rope across the footbridge and step into the path.'
        : ferryLanding ? active.detectedEarly
          ? 'The squad spots the thieves before they reach the passengers. Mina keeps everyone back while you set the opening formation.'
          : 'Two thieves move in to cut the mooring lines. Mina stops the passengers and asks the squad to clear a path.'
        : active.detectedEarly
        ? 'The squad’s field work catches the hostile group before they can force the engagement. You have time to choose the opening formation or take a slower route around them.'
        : 'Armed opposition moves into the squad’s path. Their ability looks consistent with what Dawn warned you could encounter on this assignment.'}</p>

      <div className="m41a-contact-grid">
        <div><span>Posted rank</span><b>{mission.rank}-Rank</b></div>
        <div><span>Mission type</span><b>{mission.archetypeLabel}</b></div>
        <div><span>Early detection</span><b>{active.detectedEarly ? 'Yes' : 'No'}</b></div>
        <div><span>Objective fight</span><b>{active.mandatory ? 'Required' : 'No'}</b></div>
      </div>

      {!courierExtraction && !reedFootbridge && !ferryLanding && <div className="m41a-contact-callout">
        <b>Routine fights are different from dangerous escalations.</b>
        <span>The Jonin can dominate weaker threats if necessary, but these engagements are intended to give the Genin meaningful field combat experience without pretending they are already Jonin-level fighters.</span>
      </div>}

      {message && <p className="m41a-message">{message}</p>}
      <div className="m41a-prep-grid">
        <button type="button" onClick={() => start('standard')}><b>{courierExtraction ? 'Begin the rescue' : 'Standard Squad Formation'}</b><span>{courierExtraction ? 'Approach the roadblock with your selected squad and ordinary gear.' : 'Let the Genin engage normally while the Jonin supervises and intervenes as needed.'}</span></button>
        <button type="button" onClick={() => start('jonin-overwatch')}><b>Jonin Overwatch</b><span>The Jonin begins guarded and ready to absorb pressure if the students get in trouble.</span></button>
        <button type="button" disabled={!active.detectedEarly} onClick={() => start('prepared-ambush')}><b>Prepared Opening</b><span>{active.detectedEarly ? reedFootbridge ? 'Begin with the squad guarded and delay the Reed Lookout’s first move.' : ferryLanding
          ? 'Begin with the squad guarded and delay the Rope Thief’s first move.' : 'Use the advance warning to begin with the squad braced for the first exchange.' : 'Requires advance warning from field Intel or Readiness.'}</span></button>
        <button type="button" disabled={!active.detectedEarly || active.mandatory} onClick={avoid}><b>Avoid Contact</b><span>{active.mandatory ? 'This opposition is tied directly to the mission objective.' : active.detectedEarly ? 'Take a slower route around the hostile group and preserve combat resources.' : 'The contact was not detected early enough to bypass safely.'}</span></button>
      </div>
    </section>
  );
}
