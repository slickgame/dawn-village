import React, { useEffect, useRef, useState } from 'react';
import EquipmentManager from './EquipmentManager.jsx';
import MissionPreparation from './MissionPreparation.jsx';
import { ensureEquipmentState, equipItem } from './equipment.js';
import { ensurePrototypeVisuals } from './geninAssets.js';
import { generateSquad } from './generator.js';
import { acceptHerb } from './herbMission.js';
import { finalizeCreator, freshCreator } from './joninCreation.js';
import { beginMissionDeployment, setMissionDeploymentLeader, setMissionDeploymentSlot } from './missionDeployment.js';
import { ensureMissionState } from './missionGeneration.js';
import { allPackedTotals, beginPacking, changePacking, packSize, validatePacking } from './missionPacking.js';
import { ensureIntegratedRun } from './trainingIntegration.js';

const sampleSeed = 'lantern-campaign-0';
const leaderId = 'player-jonin';
const sampleRoster = [
  { name: 'Sumi Aven', gender: 'Boy', artSetId: 'nobu' },
  { name: 'Yuzu Kaji', gender: 'Girl', artSetId: 'kiko' },
  { name: 'Akira Ibara', gender: 'Boy', artSetId: 'ren' },
];
const fullScreenDialogStyle = { inset: 0, margin: 0, border: 0, padding: 0, width: '100%', height: '100%',
  maxWidth: 'none', maxHeight: 'none', background: 'transparent' };

function checked(result) {
  if (!result?.ok) throw new Error(`Mission preparation preview: ${result?.reason || 'sample setup failed'}`);
  return result.run;
}

/** Reconstruct the reviewed Day 3 field cell without loading any campaign data. */
function sampleRun() {
  const creator = freshCreator();
  const jonin = finalizeCreator({ ...creator, name: 'Rin', affinity: 'Fire',
    primary: 'Ninjutsu', secondary: 'Genjutsu', specialty: 'Generalist',
    attributes: { ...creator.attributes, Vitality: 70, Perception: 85 },
    selectedTechniqueIds: ['distant-voice', 'ember-shot'] });
  // Lock the reviewed sample's public identities before the usual visual
  // assignment runs. Roster-generation changes should not alter this preview.
  const squad = generateSquad(sampleSeed).map((student, index) => {
    const { name, gender, artSetId } = sampleRoster[index];
    return { ...student, name, gender,
      visualProfile: { ...student.visualProfile, artSetId, libraryAssetId: artSetId } };
  });
  let run = ensureMissionState(ensurePrototypeVisuals(ensureEquipmentState(ensureIntegratedRun({
    seed: sampleSeed, squadNumber: 1, day: 3, ryo: 150, jonin, squad
  }))));
  const [sumi, yuzu, akira] = run.squad;
  for (const [id, slot, item] of [[leaderId, 'weapon', 'field-sword'], [sumi.id, 'tool', 'shuriken-pouch'],
    [yuzu.id, 'tool', 'senbon-kit'], [akira.id, 'weapon', 'field-staff']]) {
    run = checked(equipItem(run, id, slot, item));
  }
  run = beginMissionDeployment(checked(acceptHerb(run)));
  [leaderId, sumi.id, yuzu.id, akira.id].forEach((id, index) => {
    run = checked(setMissionDeploymentSlot(run, index, id));
  });
  run = beginPacking(checked(setMissionDeploymentLeader(run, leaderId)));
  for (const [id, item] of [[leaderId, 'first-aid-kit'], [leaderId, 'chakra-ration'],
    [sumi.id, 'smoke-bomb'], [yuzu.id, 'stabilizing-salve']]) {
    run = checked(changePacking(run, id, item, 1));
  }
  return run;
}

function PreviewDialog({ children, label, onClose, large = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  return <dialog ref={ref} aria-label={label} className={large ? undefined : 'roster-picker'}
    style={large ? fullScreenDialogStyle : undefined}
    onClose={event => { if (event.target === event.currentTarget) onClose(); }}>
    {children(() => ref.current.close())}
  </dialog>;
}

export default function MissionPreparationPreview() {
  const [run, setRun] = useState(sampleRun);
  const [revision, setRevision] = useState(0);
  const [person, setPerson] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const onExit = () => window.location.assign(import.meta.env.BASE_URL);
  const reset = () => {
    setRun(sampleRun());
    setRevision(current => current + 1);
    setFeedback(null);
  };
  const validateDeparture = () => {
    const result = validatePacking(run);
    const packed = packSize(allPackedTotals(run.missions.activeMission.packing));
    setFeedback(result.ok ? { title: 'Ready to deploy', copy: `${packed} packed ${packed === 1 ? 'supply fits' : 'supplies fit'} the assigned field cell. This preview stops at departure. No mission started and no campaign save changed.` }
      : { title: 'Review your preparations', copy: result.reason });
  };

  return <>
    <MissionPreparation key={revision} run={run} canPack initialStage={1} onChange={setRun}
      boardLabel="‹ Return to game" onBoard={onExit} onDeploy={validateDeparture}
      onRelease={() => setFeedback({ title: 'Reset this sample?', copy: 'This restores the sample squad and its original packs without changing your campaign.', reset: true })}
      onReviewEquipment={id => setPerson(id || run.missions.activeMission.deployment?.leaderId || leaderId)} />
    {person && <PreviewDialog large label="Review Equipment" onClose={() => setPerson(null)}>
      {close => <EquipmentManager run={run} initialCharacterId={person} readOnly onClose={close} />}
    </PreviewDialog>}
    {feedback && <PreviewDialog label="Mission preparation preview" onClose={() => setFeedback(null)}>
      {close => <>
        <header className="picker-header"><div className="picker-heading">
          <p className="picker-slot">Supply Slate · Preview</p><h2>{feedback.title}</h2>
          <p className="picker-description">{feedback.copy}</p>
        </div></header>
        <footer className="picker-footer">
          {feedback.reset && <button type="button" className="picker-remove" onClick={reset}>Reset sample</button>}
          <button type="button" className="picker-cancel" onClick={close}>Back to preparation</button>
        </footer>
      </>}
    </PreviewDialog>}
  </>;
}
