'use strict';
(() => {
  let api;
  let activeSlot = 0;
  let pending;
  let filter = 'all';
  let dialog;
  let returnTo;
  let lastView = '';

  const slotKey = value => value === 1 || value === '1' || value === 'partnerId' ? 1 : 0;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const person = id => api.roster.find(member => member.id === id);
  const titleRole = slot => api.roles[slot];
  const health = member => member.hp <= 0 ? 'Knocked out' : member.hp < member.maxHp ? 'Wounded' : 'Full health';
  const healthKey = member => member.hp <= 0 ? 'out' : member.hp < member.maxHp ? 'hurt' : 'well';
  const available = (slot, candidate, pair) => api.candidates(slot, pair[1 - slot]).includes(candidate);
  const byId = (root, attribute, value) => Array.from(root.querySelectorAll('[' + attribute + ']')).find(el => el.getAttribute(attribute) === String(value));
  const chooseOrFocus = (el, fallback) => (el || fallback)?.focus({preventScroll:true});
  const stateMark = member => `<span class="ps-condition" data-condition="${healthKey(member)}">${escape(health(member))}</span>`;
  const careIcon = role => ({Helper:'✧',Patient:'✚',Healer:'✧',Learner:'◇',Tutor:'✦',Teacher:'✦'}[role] || '◇');

  function portrait(member) {
    const source = member.hp <= 0 ? member.knockedOutPortrait || member.injuredPortrait || member.portrait :
      member.hp < member.maxHp ? member.injuredPortrait || member.portrait : member.healthyPortrait || member.portrait;
    return `<img class="ps-portrait" src="${escape(source)}" alt="" draggable="false">`;
  }

  function hpBar(member) {
    const pct = member.maxHp > 0 ? Math.max(0, Math.min(100, member.hp / member.maxHp * 100)) : 0;
    return `<span class="ps-hpbar" data-condition="${healthKey(member)}" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
  }

  function pairPlate(slot, isDraft = false) {
    const member = person((isDraft ? pending : api.pair)[slot]);
    const role = titleRole(slot);
    const context = isDraft ? 'draft' : 'role';
    return `<button type="button" class="ps-plate ${isDraft && activeSlot === slot ? 'ps-plate-active' : ''}" data-ps-${context}="${slot}" ${api.finished ? 'disabled' : ''} aria-label="${escape('Choose ' + role.toLowerCase() + ', currently ' + member.name)}" ${isDraft ? 'aria-pressed="' + (slot === activeSlot) + '"' : 'aria-haspopup="dialog"'}>
      <span class="ps-plate-art" data-condition="${healthKey(member)}">${portrait(member)}</span>
      <span class="ps-plate-copy"><small>${escape(role)}</small><strong>${escape(member.name)}</strong><span>${escape(health(member))} · ${member.hp}/${member.maxHp} HP</span></span>
      ${!api.finished ? '<span class="ps-plate-mark" aria-hidden="true">' + (isDraft ? (slot === activeSlot ? '◆' : '◇') : '›') + '</span>' : ''}
    </button>`;
  }

  function roleTabs() {
    return `<div class="ps-role-tabs" role="tablist" aria-label="Choose role">${api.roles.map((role, i) => {
      const member = person(api.pair[i]);
      return `<button type="button" role="tab" id="ps-tab-${i}" aria-controls="ps-rail-cards" aria-selected="${activeSlot === i}" tabindex="${activeSlot === i ? 0 : -1}" data-ps-tab="${i}"><span aria-hidden="true">${careIcon(role)}</span><span><small>${escape(role)}</small><strong>${escape(member.name)}</strong></span></button>`;
    }).join('')}</div>`;
  }

  function candidateCard(member, variant) {
    const pair = pending || api.pair;
    const ok = available(activeSlot, member.id, pair);
    const selected = pair[activeSlot] === member.id;
    const reason = ok ? '' : api.reason(activeSlot, member.id, pair[1 - activeSlot]) || 'Unavailable for this role';
    const compact = variant === 'rail';
    const label = [member.name, member.rank, health(member), `${member.hp} of ${member.maxHp} HP`, selected ? 'Selected' : '', reason].filter(Boolean).join(', ');
    return `<button type="button" class="ps-candidate ps-${variant}-card" data-ps-member="${escape(member.id)}" data-condition="${healthKey(member)}" data-eligible="${ok}" aria-label="${escape(label)}" aria-pressed="${selected}" ${!ok || api.finished ? 'disabled' : ''}>
      <span class="ps-art-window"><span class="ps-portrait-halo" aria-hidden="true"></span>${portrait(member)}
        <span class="ps-rank">${escape(member.rank)}</span>
        ${selected ? '<span class="ps-check" aria-hidden="true">✓</span>' : ''}
      </span>
      <span class="ps-candidate-copy"><strong>${escape(member.name)}</strong>
        <span class="ps-health-line">${stateMark(member)}<span class="ps-hp">${member.hp}/${member.maxHp}<span> HP</span></span></span>
        ${hpBar(member)}
        ${!compact ? `<small class="ps-card-note ${ok ? 'ps-ok' : ''}">${escape(selected ? 'Assigned ' + titleRole(activeSlot).toLowerCase() : ok ? 'Available' : reason)}</small>`
        : `<small class="ps-card-note ${ok ? 'ps-ok' : ''}">${escape(selected ? 'Assigned' : ok ? 'Available' : reason)}</small>`}
      </span>
    </button>`;
  }

  function renderRail(focusTab) {
    const mount = document.getElementById('selector');
    mount.innerHTML = `<div class="ps-rail">${roleTabs()}<div role="tabpanel" aria-labelledby="ps-tab-${activeSlot}" id="ps-rail-cards" class="ps-candidate-grid">${api.roster.map(member => candidateCard(member, 'rail')).join('')}</div></div>`;
    if (focusTab) byId(mount,'data-ps-tab',activeSlot)?.focus({preventScroll:true});
  }

  function renderMain() {
    const mount = document.getElementById('selector');
    if (!mount) return;
    mount.dataset.psVariant = api.variant;
    if (api.variant === 'rail' && !api.finished) {
      renderRail(false);
    } else {
      mount.innerHTML = `<div class="ps-pair">${pairPlate(0)}${pairPlate(1)}</div>`;
    }
  }

  function closeSheet(restore = true) {
    const el = dialog;
    dialog = null;
    pending = null;
    if (el) {
      if (el.open) el.close();
      el.remove();
    }
    if (restore && returnTo) {
      const target = returnTo.isConnected ? returnTo : byId(document.getElementById('selector'), 'data-ps-role', activeSlot);
      chooseOrFocus(target);
    }
    returnTo = null;
  }

  function sheetHeader() {
    const folio = api.variant === 'folio';
    return `<header class="ps-sheet-header">
      <div class="ps-header-meta"><span class="ps-medic-symbol" aria-hidden="true">✚</span> FIELD FIRST AID</div>
      <button type="button" class="ps-close" data-ps-close aria-label="Close character selection">×</button>
      <h2 id="ps-sheet-title">${folio ? 'Choose ' + escape(titleRole(activeSlot).toLowerCase()) : 'Assign the care pair'}</h2>
      ${folio ? '<p>Choose a squad member for this role.</p>' : ''}
    </header>`;
  }

  function folioContents() {
    return `${sheetHeader()}<div class="ps-sheet-body ps-folio-body"><div class="ps-ruled-title"><strong>Deployed squad</strong><span>${api.candidates(activeSlot,pending[1 - activeSlot]).length} eligible</span></div>
      <div class="ps-candidate-grid">${api.roster.map(member => candidateCard(member,'folio')).join('')}</div></div>
      <footer class="ps-folio-foot"><span>Silverleaf Stream</span><button class="ps-secondary" type="button" data-ps-close>Cancel</button></footer>`;
  }

  function draftForecast() {
    const preview = api.getPreview?.(pending);
    if (!preview) return '';
    const rows = [];
    const add = (label, before, after) => {
      rows.push(`<div><dt>${escape(label)}</dt><dd>${escape(before)} <i aria-label="to">→</i> <b>${escape(after)}</b></dd></div>`);
    };
    if (preview.healing) {
      const item = preview.healing;
      add(item.name + ' · HP', item.before, item.after);
    }
    for (const item of preview.changes || []) {
      const isPercentage = item.label.startsWith('Healing Palm');
      const suffix = isPercentage ? '%' : '';
      add(item.label, item.beforeText || item.before + suffix, item.afterText || item.after + suffix);
    }
    if (preview.supply) add(preview.supply.label, preview.supply.before, preview.supply.after);
    const costLines = (preview.costs || []).filter(cost => cost.chakra || cost.fatigue).map(cost => {
      const pieces = [];
      if (cost.chakra) pieces.push('−' + cost.chakra + ' chakra');
      if (cost.fatigue) pieces.push('+' + cost.fatigue + ' fatigue');
      return `<span><b>${escape(cost.name)}</b> · ${escape(pieces.join(' · '))}</span>`;
    });
    return `<section class="ps-draft-forecast" aria-label="Pair forecast" aria-live="polite"><h3>Pair forecast</h3>
      <dl>${rows.join('')}</dl><div class="ps-draft-costs">${costLines.join('')}</div>
      ${preview.learning ? '<p>Learning only · No HP restored</p>' : ''}</section>`;
  }

  function drawerContents() {
    const eligible = api.candidates(activeSlot, pending[1 - activeSlot]);
    const visible = api.roster.filter(member => filter === 'all' || eligible.includes(member.id));
    const valid = available(0, pending[0], pending) && available(1, pending[1], pending);
    return `${sheetHeader()}<div class="ps-sheet-body ps-drawer-body"><div class="ps-draft-pair" role="group" aria-label="Choose which role to edit">${pairPlate(0,true)}${pairPlate(1,true)}</div>
      <div class="ps-drawer-roster-heading"><h3>Choose ${escape(titleRole(activeSlot).toLowerCase())}</h3><div class="ps-filters" role="group" aria-label="Filter squad">
        <button type="button" data-ps-filter="all" aria-pressed="${filter === 'all'}">All squad</button><button type="button" data-ps-filter="eligible" aria-pressed="${filter === 'eligible'}">Eligible</button></div></div>
      <div class="ps-candidate-grid">${visible.map(member => candidateCard(member,'dossier')).join('')}</div>
      ${draftForecast()}</div>
      <footer class="ps-drawer-foot"><button class="ps-secondary" type="button" data-ps-close>Cancel</button><button class="ps-confirm" type="button" data-ps-apply ${valid ? '' : 'disabled'}>Use this pair <span aria-hidden="true">→</span></button></footer>`;
  }

  function updateSheet(focus) {
    const folio = api.variant === 'folio';
    dialog.innerHTML = `<section class="ps-sheet-inner">${folio ? folioContents() : drawerContents()}</section>`;
    if (focus && focus[0]) chooseOrFocus(byId(dialog, focus[0], focus[1]), dialog.querySelector('[data-ps-close]'));
  }

  function commitPair(next) {
    const previousFocus = returnTo;
    const originSlot = returnTo?.dataset.psRole ?? activeSlot;
    closeSheet(false);
    api.onPair([...next]);
    const mount = document.getElementById('selector');
    const target = api.variant === 'rail' ? byId(mount,'data-ps-member',next[activeSlot]) : byId(mount,'data-ps-role',originSlot);
    chooseOrFocus(target, previousFocus?.isConnected ? previousFocus : null);
  }

  function activateSheet(slot, trigger) {
    if (!api || api.finished) return;
    activeSlot = slotKey(slot);
    if (api.variant === 'rail') {
      renderRail(true);
      return;
    }
    if (dialog) closeSheet(false);
    returnTo = trigger || byId(document.getElementById('selector'),'data-ps-role',activeSlot);
    pending = [...api.pair];
    filter = 'all';
    const el = document.createElement('dialog');
    el.className = 'ps-sheet ps-' + api.variant;
    el.setAttribute('aria-labelledby','ps-sheet-title');
    dialog = el;
    document.body.append(el);
    updateSheet();
    el.addEventListener('cancel', event => {event.preventDefault();closeSheet();});
    el.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const stops = Array.from(el.querySelectorAll('button:not(:disabled)'));
      const first = stops[0], last = stops.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    });
    el.addEventListener('click', event => {
      if (event.target === el && !el.querySelector('.ps-sheet-inner').contains(event.target)) { closeSheet(); return; }
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.hasAttribute('data-ps-close')) { closeSheet(); return; }
      if (button.hasAttribute('data-ps-apply')) {
        if (available(0,pending[0],pending) && available(1,pending[1],pending)) commitPair(pending);
        return;
      }
      if (button.dataset.psDraft !== undefined) {
        activeSlot = slotKey(button.dataset.psDraft);
        updateSheet(['data-ps-draft',activeSlot]);
        return;
      }
      if (button.dataset.psFilter !== undefined) {
        filter = button.dataset.psFilter;
        updateSheet(['data-ps-filter',filter]);
        return;
      }
      const selectedId = button.dataset.psMember;
      if (!selectedId || !available(activeSlot,selectedId,pending)) return;
      pending[activeSlot] = selectedId;
      if (api.variant === 'folio') commitPair(pending);
      else updateSheet(['data-ps-member',selectedId]);
    });
    el.showModal();
    const target = api.variant === 'folio' ? byId(el,'data-ps-member',pending[activeSlot]) : byId(el,'data-ps-draft',activeSlot);
    chooseOrFocus(target,el.querySelector('button'));
  }

  function handleMainClick(event) {
    const button = event.target.closest('button');
    if (!button || button.disabled || api.finished) return;
    if (button.dataset.psRole !== undefined) return activateSheet(button.dataset.psRole, button);
    if (button.dataset.psTab !== undefined) {
      activeSlot = slotKey(button.dataset.psTab);
      renderRail(true);
      return;
    }
    if (button.dataset.psMember && available(activeSlot,button.dataset.psMember,api.pair)) {
      const next = [...api.pair];
      next[activeSlot] = button.dataset.psMember;
      commitPair(next);
    }
  }

  window.renderSelector = next => {
    const view = next.variant + ':' + next.roles.join('|');
    if (dialog) closeSheet(false);
    if (view !== lastView) activeSlot = 0;
    api = next;
    lastView = view;
    const mount = document.getElementById('selector');
    if (!mount) return;
    if (!mount.dataset.psWired) {
      mount.dataset.psWired = 'true';
      mount.addEventListener('click',handleMainClick);
      mount.addEventListener('keydown',event=>{
        const tab = event.target.closest('[data-ps-tab]');
        if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        activeSlot = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - activeSlot;
        renderRail(true);
      });
    }
    renderMain();
  };
  window.openSelector = slot => activateSheet(slot);
})();
