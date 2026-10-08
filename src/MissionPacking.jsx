import {KeyRing} from './FieldTreasure.jsx';
import React, {useEffect, useMemo, useState} from 'react';
import FieldPortrait from './FieldPortrait.jsx';
import {FIELD_ITEM_LIBRARY, createCombatItemInventory} from './fieldInventory.js';
import {beginPacking, changePacking, clearPacking, allPackedTotals, packingActors, packSize, validatePacking} from './missionPacking.js';
import './mission-packing.css';

export default function MissionPacking({run, onChange, onDeploy, onRelease, onClose, error}) {
  const actors = useMemo(() => packingActors(run), [run]);
  const [selected, setSelected] = useState(''), [notice, setNotice] = useState(''),[sealed,setSealed]=useState(false);
  useEffect(() => {const ready = beginPacking(run); if (ready !== run) onChange(ready);}, [run, onChange]);
  const mission = run.missions.activeMission, packs = mission.packing?.packs || {}, sealedPacks=mission.packing?.sealedPacks||{}, totals = allPackedTotals(mission.packing), stock = createCombatItemInventory(run);
  const actor = actors.find(a => a.id === selected), count = packSize(totals), check = validatePacking(run, actors);
  const container=sealed?sealedPacks:packs,capacity=sealed?actor?.sealedCapacity:actor?.capacity;
  const change = (id, delta) => {const result = changePacking(run, selected, id, delta,{sealed}); setNotice(result.ok ? '' : result.reason); if (result.ok) onChange(result.run);};
  return <section className="mission-packing">
    <header className="packing-heading"><small>{mission.rank} RANK · {mission.title}</small><h2>Pack mission supplies</h2><p>Choose a ninja, then add what they will carry. Unpacked supplies stay at the village.</p></header>
    <div className="packing-layout"><section className="packing-team" aria-label="Supply carriers"><h3>Your squad</h3>{actors.map(a => <button key={a.id} aria-pressed={a.id === selected} onClick={() => {setSelected(a.id);setSealed(false);}}><FieldPortrait run={run} actorId={a.id} name={a.name}/><span><b>{a.name}</b><small>{packSize(packs[a.id])} / {a.capacity} slots</small>{a.sealedCapacity>0&&<small>{packSize(sealedPacks[a.id])} / {a.sealedCapacity} sealed slots · {a.sealingLabel}</small>}<meter aria-label={`${a.name} pack`} value={packSize(packs[a.id])} max={a.capacity}/></span></button>)}<p className="packing-note">One consumable uses one slot. Weapons and ammunition are handled separately.</p></section>
    <section className="packing-stock"><h3>{actor ? `${actor.name}’s pack` : 'Select a ninja to pack supplies'}</h3><p className="packing-note">{actor ? 'Add or remove supplies below.' : 'Packs start empty. You can also depart without consumables.'}</p>{actor?.sealedCapacity>0&&<label><input type="checkbox" checked={sealed} onChange={e=>setSealed(e.target.checked)}/>Pack into sealed storage · {actor.sealingCost} Chakra at departure when used</label>}<KeyRing run={run}/><p className="packing-note">Keys travel with the squad separately from consumables and stay available until used.</p><div className="packing-items">{Object.values(FIELD_ITEM_LIBRARY).filter(item => stock[item.id] > 0 || totals[item.id] > 0).map(item => {const n = container[selected]?.[item.id] || 0, available = (stock[item.id] || 0) - (totals[item.id] || 0);return <article className="packing-item" key={item.id}><div><h4>{item.label}</h4><p>{item.description}</p><small>Village stock: {Math.max(0, available)} unpacked</small></div><div className="packing-stepper"><button aria-label={`Remove ${item.label}`} disabled={!actor || !n} onClick={() => change(item.id, -1)}>−</button><output aria-label={`${item.label} packed`}>{n}</output><button aria-label={`Add ${item.label}`} disabled={!actor || available <= 0 || packSize(container[selected]) >= capacity} onClick={() => change(item.id, 1)}>+</button></div></article>;})}</div>{actor && packSize(container[selected]) >= capacity && <p role="status">This pack is full. Remove an item or choose another ninja.</p>}</section></div>
    {(notice || error || (mission.packing && !check.ok)) && <p role="alert">{notice || error || check.reason}</p>}
    <footer className="packing-footer"><div><b>{count} consumable{count === 1 ? '' : 's'} packed</b><small>Saved with this assignment. Packing does not consume items.</small></div><button onClick={() => {setNotice('');onChange(clearPacking(run));}}>Clear packs</button><button onClick={onClose}>Back to Hub</button><button className="packing-deploy" disabled={!check.ok || !actors.some(a => a.id !== 'player-jonin')} onClick={onDeploy}>{count ? 'Deploy Squad' : 'Deploy without consumables'}</button></footer>
    <button className="packing-release" onClick={onRelease}>Release Assignment</button>
  </section>;
}
