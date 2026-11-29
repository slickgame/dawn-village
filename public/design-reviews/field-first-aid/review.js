'use strict';
(() => {
  const data = window.fieldAidFixture;
  const root = document.querySelector('.aid-review');
  const variants = ['a','b','c'];
  const options = data.options;
  const modes = ['bandage', 'medical', 'learn'];
  const names = new Map(data.roster.map(row => [row.id,row.name]));
  const short = id => names.get(id)?.split(' ')[0] || 'Unknown';
  const meta = {
    bandage:{asset:'bandage', tag:'Field Medicine', cost:'1 kit · +2 helper fatigue', note:'No chakra spent. This practices Field Medicine without teaching a jutsu.', action:'Bandage'},
    medical:{asset:'healing-palm', tag:'Known technique', cost:'10 chakra · +3 healer fatigue', note:'No kit used. The healer must already know Healing Palm and meet medical foundations.', action:'Healing Palm practice'},
    learn:{asset:'lesson', tag:'No HP restored', cost:'4 chakra · +3 fatigue each', note:'No HP restored. Healing Palm becomes available at 100% learning.', action:'Healing Palm study'}
  };
  const params = new URLSearchParams(window.location.search);
  let exercise = modes.includes(params.get('care')) ? params.get('care') : 'bandage';
  let pair = options[exercise].choice;
  let status = 'setup';
  const $ = selector => root.querySelector(selector);
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = x => Number(Number(x).toFixed(2));
  const amount = x => x<0 ? `−${fmt(-x)}` : `+${fmt(x)}`;
  const metrics = (label,before,after,delta,kind='change') => `<dl class="metric" data-kind="${kind}"><dt>${escape(label)}</dt><dd>${escape(before)}<i aria-hidden="true">→</i>${escape(after)}</dd><b>${escape(delta)}</b></dl>`;
  const currentChoice = () => options[exercise].eligiblePairs.find(item => item.actorId===pair.actorId && item.partnerId===pair.partnerId);
  const focusKey = target => target?.dataset?.mode ? `[data-mode=${target.dataset.mode}]` : target?.dataset?.person ? `[data-person="${target.dataset.person}"]` : null;
  const healTag = miss => miss ? `${miss} HP missing` : 'Unhurt';
  function setVariant(id,updateUrl) {
    const value = variants.includes(id) ? id : 'a';
    root.dataset.variant=value;
    root.querySelectorAll('[data-variant-choice]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.variantChoice===value)));
    if (updateUrl) { const url = new URL(window.location.href); url.searchParams.set('concept', value); if (url.protocol !== 'file:') history.replaceState(null,'',url); }
  }
  function render(restoreFocus) {
    const spec=options[exercise],selected=meta[exercise],record=currentChoice(), active=record?.preview;
    const finished=status!=='setup';
    root.dataset.phase=status;
    $('#roster-heading').textContent=root.dataset.variant === 'b' ? 'Triage queue' : 'Squad condition';
    $('.roster-list').innerHTML=data.roster.map(person=>{
      const applied=status==='result' && active?.healing?.id===person.id ? active.healing.after : person.hp;
      const canChoose=!finished && exercise!=='learn' && spec.eligiblePairs.some(entry=>entry.partnerId===person.id);
      const isCurrent=exercise!=='learn' && pair.partnerId===person.id && status!=='skipped';
      return `<button class="person" type="button" data-person="${escape(person.id)}" aria-pressed="${isCurrent}" ${canChoose?'':'disabled'} aria-label="${escape(`${person.name}, ${applied} of ${person.maxHp} HP`)}"><img class="portrait" src="${escape(person.portrait)}" width="34" height="34" alt=""><span class="person-copy"><strong>${escape(person.name)}</strong><small>${fmt(applied)} / ${fmt(person.maxHp)} HP · ${escape(healTag(person.maxHp-applied))}</small><meter min="0" max="${person.maxHp}" value="${applied}" aria-label="${escape(person.name)} health"></meter></span></button>`;
    }).join('');
    $('.treatment-list').innerHTML=modes.map(mode=>{
      const option=options[mode],info=meta[mode];
      return `<button type="button" class="treatment" data-mode="${mode}" aria-pressed="${mode===exercise}" ${finished?'disabled':''}><img class="art-icon" src="./assets/${info.asset}.webp" alt=""><span class="treatment-copy"><strong>${escape(option.title)}</strong><small>${escape(info.cost)}</small></span><span class="treatment-tag">${escape(info.tag)}</span></button>`;
    }).join('');
    $('#forecast-heading').textContent=finished ? (status==='skipped'?'Care skipped':'Preview of recorded care') : 'Care forecast';
    $('.forecast .kicker').textContent=finished ? 'Sample outcome' : 'Before → after';
    if (status==='skipped') $('.participants').innerHTML='';
    else $('.participants').innerHTML=spec.roles.map((role,index)=>{
      const prop=index?'partnerId':'actorId';
      const tag=role==='Teacher'?'Tutor':role;
      const allowed=new Set(spec.eligiblePairs.filter(v=>!index || v.actorId===pair.actorId).map(value=>value[prop]));
      return `<label><span>${tag}</span><select aria-label="${tag}" data-role="${prop}" ${finished?'disabled':''}>${data.roster.filter(v=>allowed.has(v.id)).map(person=>`<option value="${escape(person.id)}" ${pair[prop]===person.id?'selected':''}>${escape(person.name)} · ${escape(person.rank)}</option>`).join('')}</select></label>`;
    }).join('');
    const rows=[];
    if (status==='skipped') rows.push('<p class="empty">No HP, kit, chakra, fatigue or learning changes.</p>');
    else if (active) {
      if (active.healing) { const item=active.healing; rows.push(metrics(`${short(item.id)} · HP`,item.before,item.after,amount(item.after-item.before))); }
      for (const item of active.changes ?? []) {
        const percent=item.label.includes('Healing Palm');
        const trim=value=>value.split(' ').at(-1);
        const delta=format=>format ? `${amount(item.after-item.before)} pts` : amount(item.after-item.before);
        rows.push(metrics(item.label,item.beforeText?trim(item.beforeText):`${fmt(item.before)}${percent?'%':''}`,item.afterText?trim(item.afterText):`${fmt(item.after)}${percent?'%':''}`,delta(percent)));
      }
      if (active.supply) rows.push(metrics(active.supply.label,active.supply.before,active.supply.after,amount(active.supply.after-active.supply.before),'cost'));
      for (const item of active.costs) {
        if (item.chakra) rows.push(metrics(`${short(item.id)} · Chakra`,item.chakraBefore,item.chakraBefore-item.chakra,amount(-item.chakra),'cost'));
        if (item.fatigue) rows.push(metrics(`${short(item.id)} · Fatigue`,item.fatigueBefore,item.fatigueBefore+item.fatigue,amount(item.fatigue),'cost'));
      }
    } else rows.push('<p class="empty">Select an eligible pair to see the result.</p>');
    $('.metrics').innerHTML=rows.join('');
    $('.forecast-note').textContent=status==='skipped' ? 'The squad continues without applying first aid.' : selected.note;
    $('.footer-icon').src=`./assets/${selected.asset}.webp`;
    $('#footer-label').textContent=finished?'Concept result':'Care forecast';
    $('#footer-summary').textContent=status==='skipped' ? 'Continued without spending resources' : active ? `${selected.action} · ${active.costs.map(cost=>short(cost.id)).join(' + ')}` : 'Choose an eligible pair';
    $('#footer-caption').textContent=finished?'Sample only · no campaign saved':'One action at this stop';
    $('#skip').hidden=finished;
    $('#apply').disabled=!finished&&!active;
    $('#apply').innerHTML=finished ? 'Back to setup <span aria-hidden="true">↶</span>' : 'Preview result <span aria-hidden="true">→</span>';
    if (restoreFocus) $(restoreFocus)?.focus({preventScroll:true});
  }
  $('#campaign-day').textContent='Day 3';
  $('#route-caption').textContent=`Stage ${data.stage} / ${data.totalStages}`;
  $('#route-stages').innerHTML=Array.from({length:data.totalStages},(_,i)=>`<li${i+1===data.stage?' aria-current="step"':i+1<data.stage?' data-visited':''}>${i+1}</li>`).join('');
  setVariant(params.get('concept'),false);
  root.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if (!target) return;
    if (target.dataset.variantChoice) { setVariant(target.dataset.variantChoice,true); render(); return; }
    if (status!=='setup') return;
    if (target.dataset.mode) {
      const next=target.dataset.mode;
      pair=options[next].eligiblePairs.find(item=>item.actorId===pair.actorId && item.partnerId===pair.partnerId) || options[next].choice;
      exercise=next; render(focusKey(target));
    } else if (target.dataset.person) {
      const candidate=options[exercise].eligiblePairs.find(item=>item.partnerId===target.dataset.person && item.actorId===pair.actorId) || options[exercise].eligiblePairs.find(item=>item.partnerId===target.dataset.person);
      if (candidate) {pair=candidate;render(focusKey(target));}
    }
  });
  root.addEventListener('change',event=>{
    const key=event.target.dataset.role;
    if (!key || status!=='setup') return;
    const other=key==='actorId'?'partnerId':'actorId';
    const choices=options[exercise].eligiblePairs.filter(item=>item[key]===event.target.value);
    const selected=choices.find(item=>item[other]===pair[other])||choices[0];
    if (selected) {pair=selected;render(`[data-role=${key}]`);}
  });
  $('#skip').addEventListener('click',()=>{status='skipped';render('#apply');});
  $('#apply').addEventListener('click',()=>{status=status==='setup'?'result':'setup';render('#apply');});
  render();
})();
