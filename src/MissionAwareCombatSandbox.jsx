import React, { useEffect, useRef } from 'react';
import CombatSandbox from './CombatSandbox.jsx';
import { activeMissionCombatSpec } from './combat.js';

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

function updateMissionCombatChrome(encounter) {
  const root = document.querySelector('.m3-backdrop');
  if (!root || !encounter) return;

  const brand = root.querySelector('.m3-brand > div');
  if (brand) {
    const eyebrow = brand.querySelector('.m3-eyebrow');
    const heading = brand.querySelector('h1');
    const subheading = brand.querySelector('p:last-child');
    setText(eyebrow, encounter.dangerous ? 'MISSION COMBAT · DANGEROUS ESCALATION' : 'MISSION COMBAT · EXPECTED CONTACT');
    setText(heading, encounter.title || 'Mission Engagement');
    if (subheading) {
      const rank = encounter.trueThreatRank ? `${encounter.trueThreatRank}-rank opposition` : 'mission opposition';
      const liveRound = root.querySelector('.m3-log-title span')?.textContent || 'Round 1';
      setText(subheading, `${encounter.subtitle || rank} · ${liveRound}`);
    }
  }

  const outcome = root.querySelector('.m3-outcome');
  if (!outcome) return;

  const eyebrow = outcome.querySelector('.m3-eyebrow');
  const copy = outcome.querySelector('h2 + p');
  const buttons = [...outcome.querySelectorAll('button')];
  const replay = buttons.find(button => /replay encounter/i.test(button.textContent || ''));
  const returnButton = buttons.find(button => /return to game|return to mission/i.test(button.textContent || ''));

  setText(eyebrow, 'Mission Combat Complete');
  if (copy) {
    setText(copy, encounter.dangerous
      ? 'The dangerous mission engagement is resolved. HP, Chakra, items, and projectile stock remain at their ending values when the squad returns to the field mission.'
      : 'The expected mission contact is resolved. HP, Chakra, items, and projectile stock remain at their ending values when the squad returns to the field mission.');
  }
  if (replay && replay.style.display !== 'none') replay.style.display = 'none';
  setText(returnButton, 'Return to Mission');
}

export default function MissionAwareCombatSandbox(props) {
  const encounterRef = useRef(missionEncounterFromRun(props.run));
  const encounter = encounterRef.current;

  useEffect(() => {
    if (!encounter) return undefined;

    const apply = () => updateMissionCombatChrome(encounter);
    apply();

    const observer = new MutationObserver(apply);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [encounter]);

  return <CombatSandbox {...props}/>;
}
