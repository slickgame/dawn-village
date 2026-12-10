import React, { useEffect, useId, useRef, useState } from 'react';
import MissionReport from './MissionReport.jsx';
import { REED_CROSSING_ARCHETYPE, ROADBLOCK_ESCAPE_ARCHETYPE, isCourierExtractionArchetype } from './missionGeneration.js';
import { REED_ISLET_BATTLEFIELD_ID, REED_ISLET_CAMPAIGN_RULES } from './chartedBattlefield.js';
import { ROADBLOCK_ESCAPE_LAYOUT, ROADBLOCK_ESCAPE_PREVIEW_RULES, ROADBLOCK_ESCAPE_TITLE } from './roadblockEscapePreviewRules.js';
import {
  avoidRoutineEncounter,
  beginRoutineEncounter,
  buildRoutineEncounterSpec,
  continueAfterRoutineEncounter
} from './routineEncounter.js';
import { REED_ROUTE_TERRAIN, reedRouteArt } from './reedRoutePresentation.js';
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
const reedPhases = {
  revealed: {
    label: 'Hostile contact',
    title: 'A toll rope blocks the footbridge.',
    icon: 'compass'
  },
  combat: {
    label: 'Ready to engage',
    title: 'Toll at the Footbridge',
    detail: 'Reed Crossing · two toll poachers',
    icon: 'map'
  },
  victory: {
    label: 'Footbridge cleared',
    title: 'The footbridge is open.',
    detail: 'The squad drops the toll rope and checks the route notes for Tomoe.',
    icon: 'map'
  }
};

function ContactIcon({ name }) {
  return <img className="rbc-icon" src={contactIcons + name + '.webp'} alt="" width="38" height="38" />;
}

function ReedTerrainMark({ kind }) {
  const paths = {
    bridge: 'M4 7h16M4 17h16M7 7v10m5-10v10m5-10v10',
    shallows: 'M3 8c3-4 6 4 9 0s6 4 9 0M3 15c3-4 6 4 9 0s6 4 9 0',
    rough: 'M5 5l14 14m0-14L5 19'
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={paths[kind]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
  </svg>;
}

function ReedTerrainLegend({ withControl, detailed }) {
  return <section className="rbc-reed-legend" aria-label="Reed Crossing terrain">
    <h2>Crossing terrain</h2>
    <ul>{REED_ROUTE_TERRAIN.map(({ id, label, tag, detail }) => (
      <li key={id} data-reed-terrain={id}>
        <span className="rbc-reed-swatch"><ReedTerrainMark kind={id}/></span>
        <span className="rbc-reed-terrain-copy">
          <strong>{label}</strong>
          <span>{!withControl && id === 'shallows' ? 'Walkable' : tag}</span>
          {detailed && (withControl || id === 'rough') && <small>{detail}</small>}
        </span>
      </li>
    ))}</ul>
  </section>;
}

function FieldContact({ mission, active, message, start, avoid, enterCombat, continueMission, reed = false, terrainSpec }) {
  const phase = active.status;
  const presentation = (reed ? reedPhases : roadblockPhases)[phase];
  const hero = (reed ? reedRouteArt : roadblockFieldArt)(phase === 'victory' ? 'handoff' : 'contact');
  const titleId = useId();
  const title = useRef(null);
  const result = phase === 'victory';
  const ready = phase === 'combat';
  const reedIslet = reed && terrainSpec?.chartedMapId === REED_ISLET_BATTLEFIELD_ID;
  const withControl = reedIslet && terrainSpec?.reedIsletRules === REED_ISLET_CAMPAIGN_RULES;
  const detail = reed && phase === 'revealed'
    ? active.detectedEarly
      ? 'The squad spots the lookout behind the flood marker before the poachers see them.'
      : 'As the squad rounds the high bank, poachers pull a toll rope across the bridge.'
    : !reed && result
    ? `${active.extraction?.actorName || 'The squad'} brought the courier to the road wardens. Return to Dawn to file the rescue.`
    : reed && ready ? active.spec?.subtitle || presentation.detail : presentation.detail;
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [phase]);

  const preparations = [
    reed
      ? { key: 'standard', icon: 'people', title: 'Standard Squad Formation', detail: 'Genin engage with normal Jonin support.' }
      : { key: 'standard', icon: 'people', title: 'Begin the rescue', detail: 'Approach the roadblock with your selected squad and ordinary gear.' },
    { key: 'jonin-overwatch', icon: 'compass', title: 'Jonin Overwatch', detail: reed
      ? 'The Jonin starts guarded and ready to protect the squad.'
      : 'The Jonin begins guarded and ready to absorb pressure if the students get in trouble.' },
    { key: 'prepared-ambush', icon: 'spark', title: 'Prepared Opening', detail: active.detectedEarly
      ? reed
        ? 'Start guarded and delay the Reed Lookout’s first move.'
        : 'Use the advance warning to begin with the squad braced for the first exchange.'
      : 'Requires advance warning from field Intel or Readiness.', disabled: !active.detectedEarly },
    { key: 'avoid', icon: 'map', title: 'Avoid Contact', detail: active.mandatory
      ? reed ? 'This contact is required for the survey.' : 'This opposition is tied directly to the mission objective.'
      : active.detectedEarly ? 'Take a slower route around the hostile group and preserve combat resources.'
      : 'The contact was not detected early enough to bypass safely.', disabled: !active.detectedEarly || active.mandatory }
  ];

  return (
    <section className="rbc-shell" data-field-contact={reed ? 'reed-crossing' : 'roadblock-escape'} data-phase={phase} aria-labelledby={titleId}>
      <header className="rbc-hero">
        <img className="rbc-scene" src={hero.src} alt={hero.alt} style={{ objectPosition: hero.position }}
          onError={event => {
            if (hero.fallbackSrc && event.currentTarget.getAttribute('src') !== hero.fallbackSrc) {
              event.currentTarget.src = hero.fallbackSrc;
            }
          }} />
        <div className="rbc-hero-copy">
          <p className="rbc-place"><ContactIcon name={presentation.icon} />{reed ? 'Reed Crossing' : 'Hoshino Crossing'}</p>
          <p className="rbc-phase">{presentation.label}</p>
          <h1 ref={title} tabIndex={-1} id={titleId}>{reed && ready ? active.spec?.title || presentation.title : presentation.title}</h1>
          <p className="rbc-lede">{detail}</p>
        </div>
      </header>

      {result ? (
        <div className="rbc-brief">
          <section className="rbc-callout" aria-label={reed ? 'Survey the crossing' : 'Lantern handoff'}>
            <ContactIcon name="report" />
            {reed
              ? <div><h2>Survey the crossing</h2><p>The toll rope is down. The squad can finish its survey for Tomoe.</p></div>
              : <div><h2>Lantern handoff</h2><p>The wardens have the courier. The squad can continue its return to Dawn.</p></div>}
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

          {reedIslet && <ReedTerrainLegend withControl={withControl} detailed={ready}/>}
          {ready ? (
            <div className="rbc-brief">
              <section className="rbc-callout" aria-label={reed ? 'Field briefing' : 'Southbound escort'}>
                <ContactIcon name="scroll" />
                {reed
                  ? <div><h2>Field briefing</h2>
                    <p>{reedIslet
                      ? 'Fire fizzles against targets standing in the shallows.'
                      : 'Standing water fills the Mid band. Fire deals no damage to targets there.'}</p>
                  </div>
                  : <div><h2>Southbound escort</h2>
                    <p>Reach the courier, then break the cracked rock or take the west detour to the lantern. Only the carrier can extract. If they fall, an adjacent teammate can recover the courier. Enemies can still be standing when you exit.</p>
                  </div>}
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
    return <FieldContact {...{mission, active, message, start, avoid}}
      enterCombat={() => onOpenCombat?.(run)}
      continueMission={() => onChange?.(continueAfterRoutineEncounter(run))} />;
  }

  if (mission.archetype === REED_CROSSING_ARCHETYPE && reedFootbridge && reedPhases[active.status]) {
    const terrainSpec = active.spec || (active.status === 'revealed' ? buildRoutineEncounterSpec(mission, active) : null);
    return <FieldContact reed terrainSpec={terrainSpec} {...{mission, active, message, start, avoid}}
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
