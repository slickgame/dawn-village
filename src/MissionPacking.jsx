import React, { useMemo, useState } from 'react';
import { scrollPackingOptions, changeScrollPacking } from './arsenalScrolls.js';
import { readyPackingOptions, changeReadyPacking } from './readyWeapons.js';
import { KEY_TIERS, keyCount } from './fieldTreasure.js';
import FieldPortrait from './FieldPortrait.jsx';
import { describeLoadout, equipmentById, TOOL_KITS, toolKitStack } from './equipment.js';
import { FIELD_ITEM_LIBRARY, createCombatItemInventory } from './fieldInventory.js';
import { changeChakraReserve, changePacking, allPackedTotals, packingActors, packSize } from './missionPacking.js';

const archive = '/images/ui/seal-archive/';
const itemArt = {
  'first-aid-kit': '/images/map-objects/first-aid.webp',
  'chakra-ration': '/images/mission-preparation/supply-items/chakra-ration.webp',
  'stabilizing-salve': '/images/mission-preparation/supply-items/stabilizing-salve.webp',
  'smoke-bomb': '/images/mission-preparation/supply-items/smoke-bomb.webp',
  'explosive-tag': '/images/mission-preparation/supply-items/explosive-tag.webp',
};
const glyphs = {
  key: 'M9 14a5 5 0 1 1 3 1l-6 6-3-3 3-3 2 2m-3 2 2 2',
  supply: 'M8 6c0-3 8-3 8 0m-9 1h10l3 4v8c0 2-1 2-3 2H7c-2 0-3 0-3-2v-8zm-3 6 4 2h8l4-2m-10 2v3h4v-3',
  weapon: 'm5 18 4-4 1 1-4 4m-3-3 5 5M8 13l3 3m8-13 2 1-1 7-6 6-6-6zM11 12l6-6',
};

function Glyph({ name }) {
  return <svg viewBox="0 0 24 24" className="glyph" width="22" height="22" fill="none" stroke="currentColor"
    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[name]} /></svg>;
}

function SupplyArtwork({ src, fallback = 'supply' }) {
  const [failed, setFailed] = useState(null);
  return src && failed !== src
    ? <img className="supply-picture" src={src} alt="" onError={() => setFailed(src)} />
    : <Glyph name={fallback} />;
}

function itemDescription(item) {
  switch (item.id) {
    case 'first-aid-kit': return `Restore ${item.amount} HP to a conscious ally.`;
    case 'chakra-ration': return `Restore ${item.amount} Chakra to a conscious ally.`;
    case 'stabilizing-salve': return 'Clear Off-Balance or Disrupted.';
    case 'smoke-bomb': return 'Soften an ally’s next clean hit.';
    case 'explosive-tag': return 'Single-target attack. Spent even if it misses.';
    default: return item.description;
  }
}

function FieldKit({ loadout, onReviewEquipment }) {
  const weapon = equipmentById(loadout?.weapon);
  const toolKit = TOOL_KITS.find(kit => kit.id === toolKitStack(loadout).id);
  const { readySupplies } = describeLoadout(loadout ?? {});
  const tools = Object.entries(readySupplies).map(([resource, count]) => `${count} ${resource}`).join(' · ');
  return <div className="slate-band"><div className="kit slate-kit">
    <div><span className="slate-gear-mark"><SupplyArtwork src={weapon?.art && '/images/equipment/' + weapon.art} fallback="weapon" /></span>
      <span><small>Equipped weapon</small><b>{weapon?.label ?? 'Unarmed'}</b></span></div>
    <div><span className="slate-gear-mark tool-mark"><SupplyArtwork src={toolKit && '/images/equipment/' + toolKit.art} /></span>
      <span><small>Ninja tools</small><b>{tools || 'None equipped'}</b></span></div>
    {onReviewEquipment && <button className="review" type="button" aria-haspopup="dialog" onClick={onReviewEquipment}>
      <img src={archive + 'icon-equipment.webp'} alt="" /> Review Equipment <span aria-hidden="true">→</span>
    </button>}
  </div></div>;
}

function KeyRing({ run }) {
  const tiers = KEY_TIERS.map(tier => [tier, keyCount(run, tier)]);
  const keys = tiers.filter(([, count]) => count > 0).map(([tier, count]) => `${tier} ×${count}`).join(' · ');
  return <div className="key-line" role="group" aria-label="Team key ring">
    <Glyph name="key" /><div><b>Team key ring</b><small>{keys || 'No keys held'} · separate from pack slots</small></div>
  </div>;
}

function SupplyOptions({ run, actor, plan, stock, sealed, setSealed, apply }) {
  const jonin = actor?.id === 'player-jonin';
  const choices = jonin ? readyPackingOptions(run) : [];
  const canChooseWeapons = choices.some(choice => !choice.equipped);
  const canStoreWeapon = jonin && run.jonin?.knownTechniques?.includes('Storage Draw');
  if (!actor || (!actor.sealedCapacity && !actor.canReserve && !canChooseWeapons && !canStoreWeapon)) return null;
  const scrollOptions = canStoreWeapon ? scrollPackingOptions(run) : [];
  const readied = plan?.readyWeapons ?? choices.filter(w => w.equipped).map(w => w.id);
  return <details className="slate-extra" key={actor.id}>
    <summary>Advanced packing</summary>
    {actor.sealedCapacity > 0 && <label>
      <input type="checkbox" checked={sealed} onChange={event => setSealed(event.target.checked)} />
      <span>Pack into sealed storage · {actor.sealingCost} Chakra at departure when used
        <small>{actor.quickRetrieval ? 'One quick retrieval per own turn.' : 'Retrieval uses an action.'} Item use remains separate.</small>
      </span>
    </label>}
    {actor.canReserve && <label>
      <input aria-label="Chakra to reserve" type="number" min="0" max="10" step="1" value={plan?.chakraReserves?.[actor.id] || 0}
        onChange={event => apply(changeChakraReserve(run, actor.id, Number(event.target.value)))} />
      <span>Chakra Reserve (0–10)
        <small>Costs one prepared Reserve Seal at departure. Stores your own Chakra, lowering usable maximum by the same amount. Release once per mission. Village seals: {stock['reserve-seal'] || 0}.</small>
      </span>
    </label>}
    {canChooseWeapons && <section aria-label="Ready Priority Weapons"><h4>Ready Priority Weapons</h4>
      <p>Choose up to two owned weapons to carry ready. This does not add ammunition.</p>
      {choices.map(weapon => <label key={weapon.id}><input type="checkbox" disabled={weapon.equipped}
        checked={readied.includes(weapon.id)} onChange={event => apply(changeReadyPacking(run, weapon.id, event.target.checked))} />
        {weapon.label}</label>)}
    </section>}
    {canStoreWeapon && <section aria-label="Prepared Weapon Scroll"><h4>Prepared Weapon Scroll</h4>
      <p>Pack a Weapon Scroll on the Jōnin, then store one owned reserve weapon. Stored gear is unavailable to Quick Swap until drawn. The scroll does not provide ammunition.</p>
      {scrollOptions.map(weapon => <label key={weapon.id}><input type="checkbox" checked={(plan?.scrollWeapons || []).includes(weapon.id)}
        onChange={event => apply(changeScrollPacking(run, weapon.id, event.target.checked))} />{weapon.label}</label>)}
      {!scrollOptions.length && <p>No unassigned reserve weapon available.</p>}
    </section>}
  </details>;
}

export default function MissionPacking({ run, canPack, members, leaderId, leaderLabel, onChange, onNotice, selectedCarrierId, onSelectCarrier, onReviewEquipment }) {
  const actors = useMemo(() => canPack ? packingActors(run) : [], [canPack, run]);
  const [sealedFor, setSealedFor] = useState(null);
  const selected = members.find(m => m.id === selectedCarrierId) ?? members.find(m => m.id === leaderId) ?? members[0];
  const selectedId = selected?.id;
  const actor = actors.find(a => a.id === selectedId);
  const sealed = !!actor?.sealedCapacity && sealedFor === selectedId;
  const plan = run.missions.activeMission.packing;
  const packs = plan?.packs ?? {}, sealedPacks = plan?.sealedPacks ?? {};
  const totals = allPackedTotals(plan), stock = createCombatItemInventory(run);
  const container = sealed ? sealedPacks : packs;
  const capacity = (sealed ? actor?.sealedCapacity : actor?.capacity) ?? 0;
  const used = packSize(container[selectedId]);
  const items = Object.values(FIELD_ITEM_LIBRARY).filter(item => !item.preparationOnly && (stock[item.id] > 0 || totals[item.id] > 0));
  const apply = result => { onNotice(result.ok ? '' : result.reason); if (result.ok) onChange(result.run); };
  const change = (id, delta) => apply(changePacking(run, selectedId, id, delta, { sealed }));

  return <section className="workspace slate" aria-labelledby="preparation-step">
    <aside className="sentry portrait-slate" aria-label="Selected carrier">
      <div className="sentry-art" aria-hidden="true">
        <div className="jade-moon" />
        {selected && <div className="slate-figure"><FieldPortrait run={run} actorId={selected.id} name={selected.name} /></div>}
        <img src="/images/ui/map-first/foliage-nw.webp" alt="" className="foreground-leaves" />
        <img src="/images/ui/map-first/foliage-se.webp" alt="" className="low-leaves" />
      </div>
      <div className="portrait-ink">
        <span className="eyebrow">Supply Slate <i aria-hidden="true">◆</i> Field Cell</span>
        <h2>{selected?.name ?? 'No carrier'}</h2>
        {selected && <p>{selected.rank}{selected.id === leaderId && ` · ${leaderLabel}`}</p>}
        {actor && <span className="brush">{used} / {capacity} {sealed ? 'sealed ' : ''}slots used</span>}
        <div className="sentry-roster" aria-label="Supply carriers" role="group">
          {members.map(m => {
            const profile = actors.find(a => a.id === m.id);
            return <button key={m.id} type="button" className="carrier" aria-label={m.name}
              aria-pressed={m.id === selectedId} title={m.name}
              onClick={() => { onSelectCarrier(m.id); setSealedFor(null); onNotice(''); }}>
              <span className="medallion"><FieldPortrait run={run} actorId={m.id} name={m.name} />
                <img className="paint-ring" src={archive + 'jade-ring.webp'} alt="" /></span>
              <span className="carrier-copy"><b>{m.name.split(' ')[0]}</b>
                <small>{profile ? `${packSize(packs[m.id])} / ${profile.capacity}` : m.rank}</small></span>
            </button>;
          })}
        </div>
      </div>
    </aside>
    <div className="slate-work">
      <header className="right-title"><span className="eyebrow">Carrier packing</span><h2 id="preparation-step">Equipment &amp; Supplies</h2></header>
      {selected && <FieldKit loadout={selected.member?.equipmentLoadout} onReviewEquipment={onReviewEquipment && (() => onReviewEquipment(selectedId))} />}
      <section className="slate-stock sentry" aria-label="Mission supplies">
        <header>
          <h3 className="brush">{canPack ? actor ? `Pack for ${actor.name}` : 'Select an available carrier' : 'Standard mission supplies'}</h3>
          {canPack && <small>Unpacked stock stays in the village</small>}
        </header>
        {canPack ? <>
          {sealed && <p className="slate-storage-status">Sealed storage · {used} / {capacity} slots used</p>}
          {items.length > 0 ? <div className="slate-inventory-scroll"><table className="stock-table" aria-label="Village stock and packing quantities">
            <thead><tr><th scope="col">Consumable</th><th scope="col">In village</th><th scope="col">{actor ? `On ${actor.name}` : 'Packed'}</th></tr></thead>
            <tbody>{items.map(item => {
              const n = container[selectedId]?.[item.id] || 0;
              const available = Math.max(0, (stock[item.id] || 0) - (totals[item.id] || 0));
              return <tr key={item.id}>
                <th scope="row"><span className="item-mark"><SupplyArtwork src={itemArt[item.id]} /></span>
                  <span><b>{item.label}</b><small>{itemDescription(item)}</small></span></th>
                <td className={`remain${available === 0 ? ' empty' : ''}`}>{available}<small> left</small></td>
                <td><span className="stepper">
                  <button type="button" aria-label={`Remove ${item.label}`} disabled={!actor || !n} onClick={() => change(item.id, -1)}>−</button>
                  <output aria-label={`${item.label} packed`}>{n}</output>
                  <button type="button" aria-label={`Add ${item.label}`} disabled={!actor || available <= 0 || used >= capacity}
                    onClick={() => change(item.id, 1)}>+</button>
                </span></td>
              </tr>;
            })}</tbody>
          </table></div> : <p className="slate-standard">No consumables are available in village stock.</p>}
          {actor && used >= capacity && <p className="slate-pack-note" role="status">This pack is full. Remove an item or choose another shinobi.</p>}
        </> : <p className="slate-standard">This contract uses your equipped loadouts and standard mission supplies.</p>}
        <div className="slate-end">
          <KeyRing run={run} />
          {canPack && <SupplyOptions run={run} actor={actor} plan={plan} stock={stock} sealed={sealed}
            setSealed={checked => {setSealedFor(checked ? selectedId : null); onNotice('');}} apply={apply} />}
        </div>
      </section>
    </div>
  </section>;
}
