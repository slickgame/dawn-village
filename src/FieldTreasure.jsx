import React, {useContext, useEffect, useId, useRef, useState} from 'react';
import {GoldCacheStudyContext} from './GoldCacheStudyContext.js';
import {ChestPresentationContext} from './ChestPresentationContext.js';
import {chestFieldRecordStyle} from './chestFieldRecord.js';
import GoldFieldRecord from './GoldFieldRecord.jsx';
import InkChronicleFieldRecord from './InkChronicleFieldRecord.jsx';
import ChestLootPreview from './ChestLootPreview.jsx';
import {chestLootPreview} from './chestLootPreview.js';
import {FieldConditionPortrait} from './FieldPortrait.jsx';
import {FIELD_ITEM_LIBRARY} from './fieldInventory.js';
import {fieldPackItem,findPackItems} from './cacheEquipment.js';
import {keyCount} from './fieldTreasure.js';
import {routeFieldState} from './routeFieldState.js';
import {treasureArtSrc} from './TreasureArt.jsx';
import {ShrineSealFrame} from './ShrineSealDecision.jsx';
import {waysideActors, WaysideAssignment, WaysideRoster, WaysideShell} from './WaysideCache.jsx';

export {KeyRing} from './WaysideCache.jsx';

export default function FieldTreasure({run, node, onConfirm, ...controls}) {
  const study = useContext(GoldCacheStudyContext);
  const presentation = useContext(ChestPresentationContext);
  const find = routeFieldState(run).treasures[node.id];
  const silverStudy = find.tier === 'Silver' && presentation?.nodeId === node.id ? presentation.silverStudy : null;
  const studyOdds = silverStudy?.odds ?? (find.tier === 'Gold' && study?.nodeId === node.id ? study.odds : null);
  const chest = node.event === 'chest';
  const lootStyle = chest && presentation?.nodeId === node.id ? presentation.lootStyle : null;
  const count = keyCount(run, find.tier);
  const actors = waysideActors(run);
  const available = new Set(actors.filter(actor => actor.hp > 0).map(actor => actor.id));
  const initialActor = run.squad.find(student => available.has(student.id))?.id ?? available.values().next().value;
  const [chosen, setChosen] = useState(null);
  const previewRef = useRef(null);
  const previewButton = useRef(null);
  const previewCopy = useId(), openCopy = useId();
  const selected = available.has(chosen) ? chosen : initialActor;
  useEffect(() => {
    const dialog = previewRef.current;
    if (lootStyle && dialog && !dialog.open) dialog.showModal();
  }, [lootStyle, node.id]);
  const role = chest ? 'opener' : 'finder';
  const detail = !chest ? `Adds one ${find.tier} Key to the shared ring. Uses no pack space.`
    : count ? 'The key is spent even if you leave all the loot behind.'
      : `Only a ${find.tier} Key can open this chest.`;
  return <>
    <WaysideShell {...controls} run={run} node={node} kind={node.event} tier={find.tier} detail={detail} actions={chest ? <>
      <div className="ss-tray">
        <ShrineSealFrame kind="dock"/>
      <button ref={previewButton} type="button" className="cd-action cd-preview" aria-haspopup="dialog"
        aria-label="Preview contents" aria-describedby={previewCopy}
        onClick={() => {
          const dialog = previewRef.current;
          if (dialog && !dialog.open) dialog.showModal();
        }}>
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16c3.4-5 8-8 13-8s9.6 3 13 8c-3.4 5-8 8-13 8S6.4 21 3 16Z" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="16" cy="16" r="4" fill="currentColor"/><path d="M16 3v2m9 1-2 2m-16-2 2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        <span><strong>Preview contents</strong><small id={previewCopy}>No key spent</small></span>
      </button>
      <button type="button" className="cd-action cd-open" disabled={!selected || count < 1}
        aria-label={`Use ${find.tier} Key`} aria-describedby={openCopy}
        onClick={() => onConfirm({mode:'open-chest', actorId:selected})}>
        <img src={treasureArtSrc(find.tier,'key')} alt="" draggable={false}/>
        <span><strong>Use {find.tier} Key</strong><small id={openCopy}>Spends 1 key</small></span>
      </button>
      </div>
      <button type="button" className="cd-leave" onClick={() => onConfirm({mode:'skip'})}>Leave chest <span aria-hidden="true">→</span></button>
    </> : <>
      <button type="button" className="tc-secondary" onClick={() => onConfirm({mode:'skip'})}>Leave key</button>
      <button type="button" className="tc-primary" disabled={!selected}
        onClick={() => onConfirm({mode:'take-key', actorId:selected})}>Collect key</button>
    </>}>
      <WaysideAssignment title={chest ? 'Choose an opener' : 'Choose a finder'}>
        <WaysideRoster {...{run, actors, role, selected}} onSelect={setChosen}/>
        {!available.size && <p className="tc-status">The squad needs a conscious {role}.</p>}
      </WaysideAssignment>
    </WaysideShell>
    {chest && <ChestLootPreview dialogRef={previewRef} tier={find.tier} silverStudyMode={silverStudy?.mode} lootStyle={lootStyle}
      rows={chestLootPreview(run,node,studyOdds)} onClose={() => previewButton.current?.focus({preventScroll:true})} />}
  </>;
}

function itemSummary(items) {
  return Object.entries(items || {}).filter(([, amount]) => amount > 0)
    .map(([id, amount]) => `${fieldPackItem(id)?.label || id} ×${amount}`).join(', ');
}

export function TreasureOutcome({run, node, outcome, onContinue, ...controls}) {
  const {drop} = outcome;
  const preview = useContext(ChestPresentationContext);
  const saved = routeFieldState(run)?.treasures?.[node?.id];
  const finder = outcome.finder || saved?.finder;
  const kind = node?.event || saved?.kind || (outcome.chestTier || drop?.chestTier || outcome.name?.startsWith('Chest') ? 'chest' : 'key');
  const tier = outcome.chestTier || drop?.chestTier || outcome.tier || saved?.tier;
  const opened = kind === 'chest' && !!(outcome.keySpent || drop?.keySpent || saved?.keySpent);
  const collected = kind === 'key' && (saved?.status === 'collected' || outcome.keyAfter > outcome.keyBefore);
  const carrier = outcome.carrier || drop?.carrier;
  const carriers = drop?.carriers || [];
  const remaining = itemSummary(findPackItems({items:drop?.leftItems,equipment:drop?.leftEquipment}));
  const includesGear = Object.keys(drop?.equipment || {}).length > 0;
  const departed = itemSummary(outcome.discarded || drop?.discarded);
  const title = opened ? (drop?.status === 'left' ? 'Contents left behind' : remaining ? 'Selected loot packed' : includesGear ? 'Chest contents packed' : 'Supplies packed')
    : collected ? `${tier} Key collected` : outcome.name || (kind === 'chest' ? 'Chest left unopened' : 'Key left behind');
  // Earlier saves did not record the opening balance. Describe the saved spend
  // independently from the player's present inventory.
  const balance = Number.isFinite(outcome.keyBefore) && Number.isFinite(outcome.keyAfter)
    ? `${tier} keys · ${outcome.keyBefore} → ${outcome.keyAfter}`
    : opened ? `One ${tier} Key was spent.` : `Shared ${tier} keys · ${keyCount(run, tier)}`;
  const participants = new Set([finder?.id,carrier?.id,...carriers.map(entry=>entry.id)]);
  const witnesses = waysideActors(run).filter(actor => participants.has(actor.id));
  const itemChanges = Object.keys({...drop?.items, ...outcome.discarded, ...drop?.discarded})
    .filter(id => (outcome.inventoryBefore?.[id] || 0) !== (outcome.inventoryAfter?.[id] || 0));
  const recordStyle=chestFieldRecordStyle({opened,tier,previewStyle:preview?.nodeId===node?.id?preview?.style:undefined});
  if (recordStyle!=='classic') {
    const recordProps={...controls,run,node,outcome,drop,finder,balance,onContinue,tier};
    return recordStyle==='compare'?<GoldFieldRecord {...recordProps}/>:<InkChronicleFieldRecord {...recordProps}/>;
  }
  return <WaysideShell {...controls} {...{run, node, kind, tier, opened, collected}} phase="result" detail={balance}
    actions={<button type="button" className="tc-primary" onClick={onContinue}>Continue mission</button>}>
    <div className="wayside-receipt">
      <div className="tc-receipt"><strong>{title}</strong>
        {opened && finder && <p>Opened by {finder.name}.</p>}
        <p>{outcome.text}</p>
        {opened && drop?.status === 'collected' && <p>{includesGear ? 'Equipment goes to the Dawn Armory when the report is filed. ' : drop.rarity ? `${drop.rarity} supplies · ` : ''}Kept if the squad withdraws.</p>}
        {carriers.length > 0 && <ul className="wayside-pack-receipt" aria-label="Packed by squadmate">
          {carriers.map(entry=><li key={entry.id}><b>{entry.name}</b> · {itemSummary(findPackItems(entry))}</li>)}
        </ul>}
        {remaining && <p><b>Left in chest</b> · {remaining}</p>}
        {departed && <p>Left from the pack · {departed}</p>}
        {itemChanges.length > 0 && <div className="wayside-inventory" aria-label="Changes to shared supplies">
          {itemChanges.map(id => <p key={id}>{FIELD_ITEM_LIBRARY[id]?.label || id} · {outcome.inventoryBefore?.[id] || 0} → {outcome.inventoryAfter?.[id] || 0}</p>)}
        </div>}
      </div>
      {witnesses.length > 0 && <div className="wayside-witnesses" aria-hidden="true">
        {witnesses.map(person => <FieldConditionPortrait key={person.id} run={run} person={person}/>)}
      </div>}
    </div>
  </WaysideShell>;
}
