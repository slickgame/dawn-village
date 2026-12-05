import React, {useContext, useState} from 'react';
import ChestPackboard from './ChestPackboard.jsx';
import GoldChestDragBoard from './GoldChestDragBoard.jsx';
import SupplyTransferPreview from './SupplyTransferPreview.jsx';
import {goldChestTransferSetup} from './fieldSupplyTransferPreview.js';
import {chestDistributionPlan} from './chestPackboardState.js';
import {ChestPresentationContext} from './ChestPresentationContext.js';
import {goldChestPackingMode} from './goldChestDragState.js';
import ShrineTierChestPacking from './ShrineTierChestPacking.jsx';
import {usesShrinePacking} from './shrinePackingView.js';
import FieldPortrait from './FieldPortrait.jsx';
import FieldSalvage from './FieldSalvage.jsx';
import {fieldSalvageScene} from './fieldSalvage.js';
import {WaysideAssignment, WaysideRoster, WaysideShell, waysideActors} from './WaysideCache.jsx';
import {carriedFindPack, fieldPackItem, findPackItems} from './cacheEquipment.js';
import {carriedCount, carrierLimit, reconcileCarriedSupplies, decideFieldFind, decideGoldChestPacking} from './carriedSupplies.js';
import {ensureEquipmentState} from './equipment.js';
import {chestItemArt} from './chestItemArt.js';
import './field-loot-packing.css';
const itemLabel = id => fieldPackItem(id)?.label || id;

export default function FieldLootPacking({run, onChange, onClose, onOpenBingoBook, classicSalvage=false}) {
  const raw = run.missions.activeMission.herb || run.missions.activeMission.cat;
  const state = reconcileCarriedSupplies(raw);
  const find = state.pendingFinds[0];
  const scene = !classicSalvage && fieldSalvageScene(run.missions.activeMission,find);
  const presentation = useContext(ChestPresentationContext);
  const goldMode = goldChestPackingMode(run,find,presentation);
  const assignGold = goldMode === 'assign';
  const contents = findPackItems(find);
  const includesGear = Object.keys(find.equipment || {}).length > 0;
  const needed = carriedCount(contents);
  const freeSpace = id => carrierLimit(id) - carriedCount(carriedFindPack(state,id));
  const [actorId, setActor] = useState(() => {
    if (!find.chestTier && !scene) return '';
    const available = waysideActors(run).filter(actor => actor.hp > 0);
    return (available.find(actor => freeSpace(actor.id) >= needed) || available[0])?.id || '';
  });
  const [ordinaryDiscard, setDiscard] = useState({});
  const [draft,setDraft] = useState({assignments:{},marks:{}});
  const [error, setError] = useState('');
  const [transferOpen, setTransferOpen] = useState(false);
  const actor = state.actors.find(actor => actor.id === actorId && actor.hp > 0);
  const pack = carriedFindPack(state,actorId);
  const discard = ordinaryDiscard;
  const freed = carriedCount(discard);
  const room = actor ? freeSpace(actorId) : 0;
  const ready = !!actor && room + freed >= needed;
  const chooseCarrier = id => {
    if (actorId !== id) { setActor(id); setDiscard({}); setError(''); }
  };
  const markDiscard = (id,count,value) => {
    const quantity = Math.max(0, Math.min(count, Math.trunc(Number(value) || 0)));
    setDiscard(current => ({...current, [id]:quantity}));
    setError('');
  };

  function decide(mode) {
    const result = mode === 'collect' && assignGold
      ? decideGoldChestPacking(run,{findId:find.id,allocations:chestDistributionPlan(state,contents,draft).allocations})
      : decideFieldFind(run, {findId:find.id, mode, actorId, discard});
    if (!result.ok) { setError(result.reason); return; }
    setError('');
    setActor('');
    setDiscard({});
    setDraft({assignments:{},marks:{}});
    onChange(result.run);
  }

  if (scene) return <FieldSalvage {...{run,scene,contents,actor,freeSpace,needed,room,pack,discard,freed,ready,error}}
    actors={waysideActors(run).filter(a=>a.hp>0)} onSelect={chooseCarrier} onDiscard={markDiscard}
    onCollect={()=>decide('collect')} onLeave={()=>decide('leave')} onPause={onClose} onBingo={onOpenBingoBook}/>;

  if (find.chestTier) {
    const node = state.routeMap?.nodes?.find(node => node.id === find.chestNodeId);
    const opener = state.treasures?.[find.chestNodeId]?.finder || state.routeMap?.outcome?.finder;
    const detail = opener ? `Opened by ${opener.name} · 1 ${find.chestTier} Key spent` : `1 ${find.chestTier} Key spent`;
    const shortfall = Math.max(0, needed - room - freed);
    const sealed = carriedCount(state.sealedPacks?.[actorId]);
    const carriedItems = Object.entries(pack).filter(([, count]) => count > 0);
    const armoryStock = includesGear ? ensureEquipmentState(run).armoryStock : {};
    const classicPreview = presentation?.nodeId === find.chestNodeId && presentation?.classicPacking;
    if (usesShrinePacking(find.chestTier,classicPreview)) {
      return <ShrineTierChestPacking {...{run,detail,contents,needed,includesGear,room,pack,freed,sealed,actor,actorId,freeSpace,ready,error}}
        packOrder={state.packSlotOrder?.[actorId]} tier={find.chestTier} armory={armoryStock} actors={waysideActors(run)}
        onSelect={chooseCarrier} onDiscard={markDiscard} onCollect={()=>decide('collect')} onLeave={()=>decide('leave')}
        onPause={onClose} onBingo={onOpenBingoBook}/>;
    }
    if (goldMode === 'drag') {
      return <GoldChestDragBoard {...{run,state,find,detail,onChange}} armory={armoryStock} actors={waysideActors(run)}
        playtest={!!presentation?.isolated} onPause={onClose} onBingo={onOpenBingoBook} onLeave={()=>decide('leave')}/>;
    }
    if (assignGold) {
      const plan = chestDistributionPlan(state,contents,draft);
      const inspected = actor ? plan.byActor[actor.id] : null;
      const chestTransfer = actor && inspected?.decision.incoming
        ? {findId:find.id,carrierId:actor.id,needed:inspected.decision.incoming} : null;
      const transferSetup = inspected?.decision.shortfall > 0 ? goldChestTransferSetup(run,chestTransfer) : null;
      return <><ChestPackboard run={run} tier={find.chestTier} detail={detail} contents={contents} armory={armoryStock}
        actor={actor} actors={waysideActors(run)} inspected={inspected} plan={plan} assignments={draft.assignments}
        onAssign={(key,id) => {
          if (id) setActor(id);
          setDraft(current => {
            const assignments = {...current.assignments,[key]:id};
            const next = chestDistributionPlan(state,contents,{...current,assignments});
            const marks = Object.fromEntries(Object.entries(next.byActor).map(([id,value])=>[id,value.marked]));
            return {assignments,marks};
          });
          setError('');
        }}
        onToggle={key => {
          setDraft(current => {
            const {marked,maxMarks} = chestDistributionPlan(state,contents,current).byActor[actor.id];
            if (marked.has(key)) marked.delete(key);
            else if (marked.size < maxMarks) marked.add(key);
            return {...current,marks:{...current.marks,[actor.id]:marked}};
          });
          setError('');
        }}
        onSelect={id => { setActor(id); setError(''); }}
        onCollect={() => decide('collect')} onLeave={() => decide('leave')} onPause={onClose} onBingo={onOpenBingoBook}
        transferOpen={transferOpen} transferBlocked={transferSetup?.blocked}
        onTransfer={transferSetup && !transferSetup.blocked ? () => setTransferOpen(true) : null}
        error={error}/>
        {transferOpen && chestTransfer && <SupplyTransferPreview run={run} layout="grid" chest={chestTransfer}
          onChange={next => {
            // Transfers can renumber units. Recheck only the moved packs' discard drafts.
            const nextField = next.missions.activeMission.herb || next.missions.activeMission.cat;
            setDraft(current => ({...current,marks:Object.fromEntries(Object.entries(current.marks).filter(([id])=>{
              const before = raw.carriedPacks[id] || {}, after = nextField.carriedPacks[id] || {};
              return [...new Set([...Object.keys(before),...Object.keys(after)])].every(token=>(before[token] || 0)===(after[token] || 0));
            }))}));
            setError('');
            onChange(next);
          }} onClose={() => setTransferOpen(false)}/>}
      </>;
    }
    const passiveGear = Object.keys(find.equipment || {}).map(id => fieldPackItem(`gear:${id}`)).filter(item => item?.fieldPassive);
    const swaps = Object.entries(discard).filter(([, count]) => count > 0)
      .map(([id, count]) => `${itemLabel(id)} ×${count}`).join(', ');
    const actions = <>
      <button type="button" className="tc-secondary" onClick={() => decide('leave')}>Leave contents</button>
      <button type="button" className="tc-primary" disabled={!ready} onClick={() => decide('collect')}>{freed ? 'Swap and collect' : includesGear ? 'Pack contents' : 'Collect supplies'}</button>
    </>;
    return <WaysideShell run={run} node={node} kind="chest" tier={find.chestTier} phase="packing" detail={detail}
      onPause={onClose} onBingo={onOpenBingoBook} error={error} actions={actions}>
      <div className="wayside-contents" role="group" aria-label="Chest contents"><div className="tc-pack">
        <div className="wayside-loot-title"><h3>Contents</h3><span>{needed} pack {needed === 1 ? 'slot' : 'slots'}</span></div>
        <div className="wayside-loot-cards" role="list" aria-label="Revealed contents">{Object.entries(contents).filter(([, n]) => n > 0).map(([id,n], index) => {
          const item = fieldPackItem(id);
          const art = chestItemArt(id,item?.equipment ? item.art : null);
          return <article key={id} role="listitem" className="wayside-loot-card" data-equipment={!!item?.equipment}
            style={{'--loot-index':index}} title={item?.description}>
            <span className="wayside-loot-quantity">×{n}</span>
            <div className="wayside-loot-art">{art && <img src={art} alt="" />}</div>
            <p><strong>{itemLabel(id)}</strong><small>{item?.fieldPassive ? 'Field passive' : item?.equipment ? 'Armory gear' : 'Field supply'}</small>
              {item?.equipment && <small className="wayside-armory-owned">Armory copies owned: {armoryStock[item.id] ?? 0}</small>}
            </p>
          </article>;
        })}</div>
        {passiveGear.map(item => <p className="wayside-loot-destination" key={item.id}>
          <strong>{item.label}</strong> · {item.fieldPassive.description}
        </p>)}
        {includesGear && <p className="wayside-loot-destination"><span aria-hidden="true">◇</span> Packed gear goes to the Dawn Armory when you file the report.</p>}
        {actor && <>
          <p aria-live="polite">{shortfall ? `Make room for ${shortfall} more ${shortfall === 1 ? 'unit' : 'units'}, or choose another carrier.`
            : freed ? `Collecting this find will leave ${swaps} behind.`
            : `${room} of ${carrierLimit(actorId)} spaces free in ${actor.name.split(' ')[0]}’s pack.`}</p>
          {!!sealed && <p>{sealed} sealed {sealed === 1 ? 'supply remains' : 'supplies remain'} in mission inventory. New finds use ordinary pack space.</p>}
          {!!carriedItems.length && <details key={actorId} open={needed > room || undefined}>
            <summary>Manage pack space</summary>
            {carriedItems.map(([id,count]) => <label key={id} className="tc-item-row">
              <span>{itemLabel(id)} ×{count}</span>
              <span>Leave <input type="number" aria-label={`Number of ${itemLabel(id)} to leave`} min="0" max={count} step="1" value={discard[id] || 0}
                onChange={event => markDiscard(id,count,event.target.value)} /></span>
            </label>)}
          </details>}
        </>}
      </div></div>
      <WaysideAssignment title="Choose a carrier"><WaysideRoster run={run} selected={actorId} role="carrier"
        subtitle={actor => `${freeSpace(actor.id)} of ${carrierLimit(actor.id)} free`}
        onSelect={chooseCarrier} /></WaysideAssignment>
    </WaysideShell>;
  }
 return <section className="field-loot-packing"><header><small>FIELD SUPPLIES · {find.rarity}</small><h2>Choose who carries the find</h2><p>Collect these supplies, make room by leaving selected items, or leave the find here.</p></header><div className="field-loot-scroll"><div className="field-find-items">{Object.entries(contents).map(([id,n])=><article key={id}><h3>{itemLabel(id)} <span>×{n}</span></h3><p>{fieldPackItem(id)?.description}</p></article>)}</div><div className="field-carriers" aria-label="Choose carrier">{state.actors.filter(a=>a.hp>0).map(a=>{const available=carrierLimit(a.id)-carriedCount(carriedFindPack(state,a.id));return <button key={a.id} aria-pressed={a.id===actorId} onClick={()=>{setActor(a.id);setDiscard({});setError('');}}><FieldPortrait run={run} actorId={a.id} name={a.name}/><span><b>{a.name}</b><small>{available>=needed?'Room for this find':'Make room in this pack'}</small></span></button>;})}</div>{!actor&&<p>Select an available ninja.</p>}{actor&&<section className="field-pack-choice"><h3>{actor.name}’s pack</h3>{carriedCount(state.sealedPacks?.[actor.id])>0&&<p>{carriedCount(state.sealedPacks[actor.id])} sealed supplies remain available in mission inventory. New finds use ordinary pack space; sealing is prepared before departure.</p>}{room+freed<needed&&<p className="field-loot-cost">Make room for {needed-room-freed} pack slot{needed-room-freed===1?'':'s'}, or choose another ninja.</p>}{Object.entries(pack).filter(([,n])=>n>0).map(([id,n])=><div className="field-discard" key={id}><span>{itemLabel(id)} ×{n}</span><label>Leave <input aria-label={`Leave ${itemLabel(id)}`} type="number" min="0" max={n} step="1" value={discard[id]||0} onChange={e=>setDiscard({...discard,[id]:Math.max(0,Math.min(n,Math.trunc(Number(e.target.value)||0)))})}/></label></div>)}{!carriedCount(pack)&&<p>This pack is empty.</p>}{freed>0&&<p className="field-loot-cost">You will leave {Object.entries(discard).filter(([,n])=>n>0).map(([id,n])=>`${itemLabel(id)} ×${n}`).join(', ')} here. These items will be removed from the pack.</p>}</section>}</div>{error&&<p role="alert">{error}</p>}<footer><button onClick={onClose}>Pause</button><button onClick={()=>decide('leave')}>Leave find</button><button className="field-loot-primary" disabled={!ready} onClick={()=>decide('collect')}>{freed?'Swap and collect':'Collect supplies'}</button></footer></section>;
}
