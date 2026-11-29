import {act, art, ITEMS, makeState, packInfo, SQUAD, TIERS} from './model.js';
import {render as wayside} from './a.js';
import {render as ledger} from './b.js';
import {render as tray} from './c.js';

const views = {a:wayside, b:ledger, c:tray};
const names = {chest:'A Cache for Passing Shinobi', key:'Among the Discarded Supplies'};
const itemArt = {
  'first-aid-kit':'/images/field-first-aid/bandage.webp',
  'chakra-ration':'/images/mission-preparation/supply-items/chakra-ration.webp',
  'smoke-bomb':'/images/mission-preparation/supply-items/smoke-bomb.webp'
};
const params = new URLSearchParams(location.search);
let design = Object.hasOwn(views, params.get('concept')) ? params.get('concept') : 'a';
let state = makeState({tier:params.get('tier') || 'Bronze', scenario:params.get('scenario'), stop:params.get('stop')});
let expandPack = false;
let inspectedTier = null;
const surface = document.getElementById('encounter');
const metal = document.getElementById('metal');
const scenario = document.getElementById('scenario');
const notice = document.getElementById('notice');
const member = id => SQUAD.find(person => person.id === id);

function keyRing(s) {
  const canInspect = design === 'c';
  const cells = TIERS.map(tier => {
    const tag = canInspect ? 'button' : 'div';
    const attr = canInspect ? `type="button" data-inspect-tier="${tier}" aria-pressed="${tier === inspectedTier}"` : 'role="listitem"';
    return `<${tag} class="tc-key" ${attr} data-tier="${tier.toLowerCase()}" data-count="${s.ring[tier]}" data-active="${s.tier === tier}" aria-label="${canInspect ? 'Inspect ' : ''}${tier} keys, ${s.ring[tier]} on the ring">
       <img src="${art(tier,'key')}" alt=""><strong>${tier}</strong><b>×${s.ring[tier]}</b></${tag}>`;
  }).join('');
  return `<div class="tc-ring" role="${canInspect ? 'group' : 'list'}" aria-label="Shared key ring">${cells}</div>`;
}

function inspection(s) {
  if (!inspectedTier) return '';
  const count = s.ring[inspectedTier];
  const fit = s.stop === 'chest'
    ? inspectedTier === s.tier ? 'Fits this chest.' : 'Fits a '+inspectedTier+' Chest only.'
    : 'Fits a '+inspectedTier+' Chest.';
  return `<p class="tc-inspection" role="status">${inspectedTier} · ${count} on ring. ${fit}</p>`;
}

function squad(s) {
  const packing = s.phase === 'packing';
  const selected = packing ? s.carrierId : s.actorId;
  const role = packing ? 'carrier' : s.stop === 'chest' ? 'opener' : 'finder';
  return `<div class="tc-people" role="group" aria-label="Choose a ${role}">` + SQUAD.map(person => {
    const info = packInfo(s, person.id);
    const label = packing ? `${info.free} of ${info.capacity} free` : person.rank;
    return `<button type="button" class="tc-person" data-action="${packing ? 'carrier' : 'actor'}" data-id="${person.id}" aria-label="Choose ${person.name} as ${role}, ${label}" aria-pressed="${person.id === selected}">
      <img src="${person.portrait}" alt=""><strong>${person.name}</strong><small>${label}</small></button>`;
  }).join('') + '</div>';
}

function details(s) {
  let text;
  if (s.phase === 'result') text = `${s.tier} keys · ${s.receipt.keyBefore} → ${s.receipt.keyAfter}`;
  else if (s.phase === 'packing') text = `${member(s.actorId).name} opened the chest. One ${s.tier} Key was spent.`;
  else if (s.stop === 'key') text = `Adds one ${s.tier} Key to the shared ring. Uses no pack space.`;
  else if (s.ring[s.tier]) text = `Opening spends one ${s.tier} Key, even if the squad leaves the contents.`;
  else text = `Requires one ${s.tier} Key. Other keys on the ring cannot open this chest.`;
  return `<p class="tc-status">${text}</p>`;
}

function itemList(items) {
  return Object.entries(items).map(([id,n]) =>
    `<span>${itemArt[id] ? `<img alt="" src="${itemArt[id]}">` : ''}${ITEMS[id].label} ×${n}</span>`).join('');
}

function packing(s) {
  if (s.phase !== 'packing') return '';
  const info = packInfo(s,s.carrierId);
  const pack = s.packs[s.carrierId];
  const space = info.shortfall ? `Make room for ${info.shortfall} more ${info.shortfall === 1 ? 'unit' : 'units'}, or choose another carrier.`
    : info.freed ? `Swap ${info.freed} ${info.freed === 1 ? 'unit' : 'units'} from this pack when collecting.`
    : `${info.free} of ${info.capacity} spaces free in ${member(s.carrierId).name.split(' ')[0]}’s pack.`;
  const rows = Object.entries(pack).filter(([,n])=>n>0).map(([id,n]) =>
    `<label class="tc-item-row"><span>${ITEMS[id].label} ×${n}</span><span>Leave <input data-item="${id}" aria-label="Number of ${ITEMS[id].label} to leave" type="number" min="0" max="${n}" value="${s.discard[id] || 0}"></span></label>`
  ).join('');
  return `<div class="tc-pack"><div class="tc-loot" aria-label="Revealed contents">${itemList(s.loot)}</div><p>${space}</p>
    ${rows ? `<details ${expandPack || info.shortfall || info.freed ? 'open' : ''}><summary>Manage carried supplies</summary>${rows}</details>` : ''}</div>`;
}

function receipt(s) {
  if (!s.receipt) return '';
  const r = s.receipt;
  const opener = r.actorId && ['packed','left-loot'].includes(r.status) ? `<p>Opened by ${member(r.actorId).name}.</p>` : '';
  return `<div class="tc-receipt"><strong>${r.title}</strong>${opener}<p>${r.text}</p></div>`;
}

function button(id,label,primary,disabled=false) {
  return `<button type="button" data-action="${id}" class="${primary ? 'tc-primary' : 'tc-secondary'}" ${disabled ? 'disabled' : ''}>${label}</button>`;
}
function actions(s) {
  let buttons;
  if (s.phase === 'result') {
    const other = s.stop === 'chest' ? 'key' : 'chest';
    buttons = button('switch', other === 'key' ? 'View loose-key stop' : 'View chest stop', true);
  } else if (s.phase === 'packing') {
    const info = packInfo(s,s.carrierId);
    buttons = button('leave-loot','Leave contents',false) + button('pack',info.freed ? 'Swap and collect' : 'Collect supplies',true,!info.canPack);
  } else {
    const chest = s.stop === 'chest';
    buttons = button('skip',chest ? 'Leave chest' : 'Leave key',false) + button(chest ? 'open' : 'collect-key',chest ? 'Use '+s.tier+' Key' : 'Collect key',true,chest && !s.ring[s.tier]);
  }
  return '<div class="tc-actions">' + buttons + '</div>';
}

function render() {
  const s = state;
  document.body.dataset.concept = design;
  document.querySelectorAll('[data-design]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.design===design));
  document.querySelectorAll('.review-stops [data-stop]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stop===s.stop));
  metal.value=s.tier;
  scenario.value=s.scenario;
  const v={s, title:names[s.stop], art:art(s.tier,s.stop), objectLabel:s.tier+' '+(s.stop==='key'?'Key':'Chest'),
    inspection:inspection(s), stage:s.stop==='key'?3:4, ring:keyRing(s), people:squad(s), details:details(s), actions:actions(s), receipt:receipt(s), pack:packing(s)};
  surface.innerHTML=views[design](v);
  const url=new URL(location.href);
  for (const [key,value] of Object.entries({concept:design,stop:s.stop,tier:s.tier,scenario:s.scenario})) url.searchParams.set(key,value);
  history.replaceState(null,'',url);
}

document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b || b.disabled) return;
  if (b.dataset.design) { design=b.dataset.design; inspectedTier=null; render(); return; }
  if(b.dataset.inspectTier) {
    const tier = b.dataset.inspectTier;
    inspectedTier = inspectedTier === tier ? null : tier;
    render();
    surface.querySelector(`[data-inspect-tier="${tier}"]`).focus({preventScroll:true});
    return;
  }
  if (b.id==='restart') {state=act(state,{type:'reset'});expandPack=false;inspectedTier=null;render();notice.textContent='Sample restarted.';return;}
  const type=b.dataset.action;
  const nextStop=b.dataset.stop || (type==='switch' ? state.stop==='chest'?'key':'chest' : null);
  if (nextStop) {inspectedTier=null;state=act(state,{type:'switch-stop',stop:nextStop});expandPack=false;render();if(type==='switch')surface.focus();return;}
  if(!type || (event.detail>1 && !['actor','carrier'].includes(type))) return;
  const prev=state;
  state=act(state,{type,id:b.dataset.id});
  if(state===prev) return;
  expandPack=false;
  render();
  if(type==='actor'||type==='carrier') surface.querySelector(`[data-action="${type}"][data-id="${b.dataset.id}"]`)?.focus({preventScroll:true});
  else surface.focus({preventScroll:true});
  notice.textContent=state.receipt?.text || (state.phase==='packing' ? 'Choose a carrier. '+member(state.carrierId).name+' is selected.' : member(state.actorId).name+' selected.');
});

document.addEventListener('change',event=>{
  if(event.target===metal || event.target===scenario) {
    inspectedTier=null;state=makeState({tier:metal.value,stop:state.stop,scenario:scenario.value});
    expandPack=false;render();notice.textContent='Sample changed.';return;
  }
  const item=event.target.dataset.item;
  if(item && Object.hasOwn(state.packs[state.carrierId],item)) {
    const max=state.packs[state.carrierId][item];
    const quantity=Math.min(max,Math.max(0,Math.trunc(Number(event.target.value)||0)));
    state=act(state,{type:'discard',item,quantity});expandPack=true;render();
    surface.querySelector(`input[data-item="${item}"]`)?.focus({preventScroll:true});
  }
});
render();
