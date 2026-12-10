'use strict';
// Dawn Village: First Light — Jonin creator and Academy roster.
// Modeled on the original game's five-step creator (Identity & Attributes, Disciplines & Specialty,
// Chakra Nature, Starting Techniques, Final Review), sized for this prototype, plus a squad pick at the end.

const CREATE_RULES = { base: 50, soft: 72, cap: 85, budget: 112, tp: 8, maxPicks: 6 };
const CREATE_STEPS = ['Identity', 'Training', 'Chakra Nature', 'Techniques', 'Review'];
const STAT_HELP = {
  Vitality: 'Maximum health and staying power.',
  Strength: 'Damage from strikes and taijutsu.',
  Agility: 'Turn order, evasion, thrown weapons. 62+ adds a tile of movement.',
  Chakra: 'Maximum chakra for techniques.',
  Control: 'Ninjutsu damage, healing and genjutsu accuracy.',
  Perception: 'Spotting hidden enemies and field decisions.',
  Resolve: 'Resisting genjutsu and holding on when downed.',
};
const STAT_PRESETS = {
  Balanced: { Vitality: 66, Strength: 66, Agility: 66, Chakra: 66, Control: 66, Perception: 66, Resolve: 66 },
  Vanguard: { Vitality: 76, Strength: 76, Agility: 70, Chakra: 56, Control: 56, Perception: 58, Resolve: 62 },
  Jutsu: { Vitality: 62, Strength: 54, Agility: 58, Chakra: 76, Control: 76, Perception: 62, Resolve: 66 },
  Scout: { Vitality: 62, Strength: 58, Agility: 76, Chakra: 58, Control: 66, Perception: 76, Resolve: 58 },
};
const PRESET_LABEL = { Balanced: 'Balanced', Vanguard: 'Vanguard', Jutsu: 'Jutsu specialist', Scout: 'Scout' };
const DISC_INFO = {
  Ninjutsu: { sub: 'Chakra techniques', text: 'Unlocks the advanced technique of your chakra nature.' },
  Taijutsu: { sub: 'Physical combat', text: 'Driving Strike, Sweeping Kick and Iron Stance. Primary adds Dawnbreak Flurry.' },
  Genjutsu: { sub: 'Illusion techniques', text: 'False Sound and Phantom Double. Primary adds Dread Veil.' },
};
const SPECIALTY_INFO = {
  Medical: { icon: 'mend', text: 'Mending Palm and Stabilize. The difference between a bad mission and a funeral.' },
  Sensory: { icon: 'pulse', text: 'Chakra Pulse and Weakness Read. Nothing stays hidden near you for long.' },
  Tools: { icon: 'tagVolley', text: 'Wire Snare and Tag Volley. Cheap, reliable and always loaded.' },
  Generalist: { icon: 'kunai', text: 'No specialty kit, but one technique from any specialty and +1 Technique Point.' },
};
const BACKGROUNDS = {
  hospital: { name: 'Hospital volunteer', text: 'Shiori trained you on the night shift. Mending Palm is open to you, and you start with 2 extra Field Bandages.' },
  instructor: { name: 'Academy instructor', text: 'You taught these kids last year. Bonds with your students start much higher.' },
  border: { name: 'Border watch', text: 'Years on the ridge. +6 Perception (past the creation cap) and an extra Smoke Bomb.' },
  caravan: { name: 'Caravan guard', text: 'You know the road and the merchants on it. Start with 150 extra ryō and an Explosive Tag.' },
};
const NATURE_TEXT = {
  Fire: 'Pressure and burning attacks.',
  Water: 'Flowing defense and adaptable attacks.',
  Wind: 'Cutting attacks and battlefield movement.',
  Earth: 'Steady defense and solid attacks.',
  Lightning: 'Fast strikes and disruptive attacks.',
};
const DISC_TECHS = { Taijutsu: ['driving', 'sweep', 'ironStance', 'dawnbreak'], Genjutsu: ['falseSound', 'phantom', 'dreadVeil'] };
const PRIMARY_ONLY = ['dawnbreak', 'dreadVeil'];
const SPEC_TECHS = ['mend', 'stabilize', 'pulse', 'weakRead', 'wireSnare', 'tagVolley'];
const FOUNDATIONS = ['strike', 'kunai', 'guard'];

const statCost = (v) => Math.max(0, Math.min(v, CREATE_RULES.soft) - CREATE_RULES.base) + Math.max(0, v - CREATE_RULES.soft) * 2;
const statSpent = (f) => STATS.reduce((n, s) => n + statCost(f.stats[s]), 0);
const techTP = (id) => { const c = TECH[id].cost || 0; return c <= 6 ? 1 : c <= 9 ? 2 : 3; };
const tpBudget = (f) => CREATE_RULES.tp + (f.specialty === 'Generalist' ? 1 : 0);
const tpSpent = (f) => f.picks.reduce((n, id) => n + techTP(id), 0);
const advancedOf = (el) => SCHOOL_POOL[el].find((t) => t !== ELEMENT_BASIC[el]);

function freshCreator() {
  return { step: 0, tab: 'disc', filter: 'eligible', name: '', stats: { ...STAT_PRESETS.Balanced }, primary: 'Ninjutsu', secondary: 'Taijutsu', specialty: 'Sensory', background: 'hospital', element: 'Wind', picks: [], style: 'Protective' };
}

// Which channel lets this Jonin learn a technique, or why not.
function techAccess(f, id) {
  const t = TECH[id]; const trained = [f.primary, f.secondary];
  if (t.element) {
    if (t.element !== f.element) return { why: `Needs ${t.element} nature` };
    if (id === ELEMENT_BASIC[f.element]) return { ch: 'Nature' };
    return trained.includes('Ninjutsu') ? { ch: 'Nature' } : { why: 'Needs Ninjutsu as primary or secondary' };
  }
  for (const d of ['Taijutsu', 'Genjutsu']) if (DISC_TECHS[d].includes(id)) {
    if (PRIMARY_ONLY.includes(id)) return f.primary === d ? { ch: 'Discipline' } : { why: `Needs Primary ${d}` };
    return trained.includes(d) ? { ch: 'Discipline' } : { why: `Needs ${d} training` };
  }
  if (SPEC_TECHS.includes(id)) {
    if (SCHOOL_POOL[f.specialty] && SCHOOL_POOL[f.specialty].includes(id)) return { ch: 'Specialty' };
    if (id === 'mend' && f.background === 'hospital') return { ch: 'Background' };
    if (f.specialty === 'Generalist') {
      const flex = f.picks.filter((p) => p !== id && SPEC_TECHS.includes(p) && !(p === 'mend' && f.background === 'hospital'));
      return flex.length ? { why: 'Generalist: one specialty technique only' } : { ch: 'Flex' };
    }
    return { why: `Needs ${TECH[id].school} specialty` };
  }
  return { why: 'Not available at creation' };
}
const creatorTechs = () => [...new Set([...SCHOOL_POOL.Fire, ...SCHOOL_POOL.Water, ...SCHOOL_POOL.Wind, ...SCHOOL_POOL.Earth, ...SCHOOL_POOL.Lightning, ...DISC_TECHS.Taijutsu, ...DISC_TECHS.Genjutsu, ...SPEC_TECHS])];

// Remove picks that a later change made illegal.
function prunePicks(f) {
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of f.picks) if (techAccess(f, id).why) { f.picks = f.picks.filter((p) => p !== id); changed = true; break; }
  }
  while (tpSpent(f) > tpBudget(f)) f.picks.pop();
}

function creatorErrors(f) {
  const e = [];
  const n = (f.name || '').trim();
  if (!n) e.push({ step: 0, msg: 'Give your Jonin a name.' });
  if (statSpent(f) > CREATE_RULES.budget) e.push({ step: 0, msg: 'Too many attribute points spent.' });
  if (f.primary === f.secondary) e.push({ step: 1, msg: 'Primary and secondary disciplines must differ.' });
  if (tpSpent(f) > tpBudget(f)) e.push({ step: 3, msg: 'Too many Technique Points spent.' });
  if (!f.picks.some((id) => TECH[id].power)) e.push({ step: 3, msg: 'Pick at least one attacking technique.' });
  return e;
}

// Greedy loadout so a player in a hurry gets something sensible.
function suggestPicks(f) {
  f.picks = [];
  const order = [ELEMENT_BASIC[f.element], ...(SCHOOL_POOL[f.specialty] || []), advancedOf(f.element), ...(DISC_TECHS[f.primary] || []), ...(DISC_TECHS[f.secondary] || []), 'mend', 'stabilize', 'weakRead', 'wireSnare'];
  for (const id of order) {
    if (f.picks.includes(id) || f.picks.length >= CREATE_RULES.maxPicks) continue;
    if (techAccess(f, id).why) continue;
    if (tpSpent(f) + techTP(id) > tpBudget(f)) continue;
    f.picks.push(id);
  }
}

// ---------- rendering ----------
function creatorHeader(f, title) {
  return `<header class="cr-head">
    <div class="cr-brand"><img src="${ART('ui/medallion')}" alt=""><h1>${title}</h1></div>
    <nav class="cr-steps">${CREATE_STEPS.map((s, i) => `<button class="${i === f.step ? 'on' : ''} ${i < f.step ? 'done' : ''}" data-act="crStep" data-v="${i}"><b>${i + 1}</b><span>${s}</span></button>`).join('<i>›</i>')}</nav>
  </header>`;
}
function crFooter(back, next, disabled) {
  return `<footer class="cr-foot">${back}${next ? `<button class="btn gold" ${disabled ? 'disabled' : ''} ${next.attrs}>${next.label} ›</button>` : ''}</footer>`;
}
function crErrors(list) { return list.length ? `<div class="cr-errors">${list.map((e) => `<p>${e.msg}</p>`).join('')}</div>` : ''; }

function renderCreate() {
  const f = UI.create || (UI.create = freshCreator());
  const errs = creatorErrors(f);
  const steps = [crIdentity, crTraining, crNature, crTechniques, crReview];
  const titles = ['Identity & Attributes', 'Disciplines & Specialty', 'Chakra Nature', 'Starting Techniques', 'Final Review'];
  $app().innerHTML = scene('creator', `${creatorHeader(f, titles[f.step])}
    <div class="cr-layout ${f.step >= 3 ? 'wide' : ''}"><section class="cr-panel">${steps[f.step](f, errs.filter((e) => e.step === f.step || f.step === 4))}</section></div>`, 'full');
  const inp = document.getElementById('jname');
  if (inp) inp.addEventListener('input', () => { f.name = inp.value; });
}

function crIdentity(f, errs) {
  const left = CREATE_RULES.budget - statSpent(f);
  const rows = STATS.map((s) => {
    const v = f.stats[s]; const pct = ((v - 30) / (CREATE_RULES.cap - 30)) * 100; const soft = ((CREATE_RULES.soft - 30) / (CREATE_RULES.cap - 30)) * 100;
    const canUp = v < CREATE_RULES.cap && statCost(v + 1) - statCost(v) <= left; const canDown = v > CREATE_RULES.base;
    return `<div class="cr-stat"><div class="cr-sname"><b>${s}</b><small>${STAT_HELP[s]}</small></div>
      <div class="cr-sbar" style="--soft:${soft}%"><i style="width:${pct}%"></i></div>
      <button class="cr-pm" data-act="crStat" data-k="${s}" data-v="-2" ${canDown ? '' : 'disabled'} aria-label="Lower ${s}">−</button>
      <output>${v}</output>
      <button class="cr-pm" data-act="crStat" data-k="${s}" data-v="2" ${canUp ? '' : 'disabled'} aria-label="Raise ${s}">+</button></div>`;
  }).join('');
  const probe = { stats: f.stats };
  return `<label class="cr-name"><span>Jonin name</span><input id="jname" maxlength="24" value="${esc(f.name)}" placeholder="Enter your name" autocomplete="off"></label>
    <div class="cr-sub"><h2>Attributes</h2><div class="cr-budget"><strong class="${left < 0 ? 'bad' : ''}">${left} / ${CREATE_RULES.budget}</strong> points left<small>Base ${CREATE_RULES.base} · cap ${CREATE_RULES.cap} · each point above ${CREATE_RULES.soft} costs 2</small></div></div>
    <div class="cr-presets"><span>Quick build</span>${Object.keys(STAT_PRESETS).map((k) => `<button class="chip" data-act="crPreset" data-v="${k}">${PRESET_LABEL[k]}</button>`).join('')}</div>
    <div class="cr-stats">${rows}</div>
    <div class="cr-derived"><span>Max HP <b>${maxHpOf(probe)}</b></span><span>Max chakra <b>${maxChOf(probe)}</b></span><span>Movement <b>${f.stats.Agility >= 62 ? 4 : 3} tiles</b></span></div>
    ${crErrors(errs)}
    ${crFooter('<button class="btn" data-act="title">Back to title</button>', { label: 'Continue to training', attrs: 'data-act="crStep" data-v="1"' })}`;
}

function crTraining(f, errs) {
  const tabs = `<div class="cr-tabs"><button class="${f.tab === 'disc' ? 'on' : ''}" data-act="crTab" data-v="disc">Disciplines</button><button class="${f.tab === 'spec' ? 'on' : ''}" data-act="crTab" data-v="spec">Specialty & Background</button></div>`;
  let body;
  if (f.tab === 'disc') {
    const row = (key, label, note) => `<div class="cr-sub"><h2>${label}</h2><small class="muted">${note}</small></div>
      <div class="cr-discs">${['Ninjutsu', 'Taijutsu', 'Genjutsu'].map((d) => {
        const other = key === 'primary' ? f.secondary : f.primary;
        return `<button class="cr-disc ${f[key] === d ? 'on' : ''} ${other === d ? 'taken' : ''}" data-act="crSet" data-k="${key}" data-v="${d}" style="--img:url('${ART('ui/disc-' + d.toLowerCase())}')">
          ${f[key] === d ? '<em class="check">✓</em>' : ''}<span><b>${d}</b><small>${DISC_INFO[d].sub}</small></span></button>`;
      }).join('')}</div>`;
    body = row('primary', 'Primary discipline', 'Up to the strongest techniques') + `<p class="cr-note">${DISC_INFO[f.primary].text}</p>` +
      row('secondary', 'Secondary discipline', 'Core techniques only') + `<p class="cr-note">${DISC_INFO[f.secondary].text}</p>`;
  } else {
    body = `<div class="cr-sub"><h2>Specialty</h2><small class="muted">Your field kit</small></div>
      <div class="cr-opts">${Object.keys(SPECIALTY_INFO).map((s) => `<button class="cr-opt ${f.specialty === s ? 'on' : ''}" data-act="crSet" data-k="specialty" data-v="${s}">
        <img src="${ART('icons/' + SPECIALTY_INFO[s].icon)}" alt=""><span><b>${s === 'Tools' ? 'Ninja Tools' : s === 'Medical' ? 'Medical Arts' : s === 'Sensory' ? 'Sensory Arts' : s}</b><small>${SPECIALTY_INFO[s].text}</small></span></button>`).join('')}</div>
      <div class="cr-sub"><h2>Background</h2><small class="muted">What you did before this squad</small></div>
      <div class="cr-opts">${Object.keys(BACKGROUNDS).map((k) => `<button class="cr-opt ${f.background === k ? 'on' : ''}" data-act="crSet" data-k="background" data-v="${k}">
        <img src="${ART('ui/brief-' + { hospital: 'foundations', instructor: 'identity', border: 'specialty', caravan: 'equipment' }[k])}" alt=""><span><b>${BACKGROUNDS[k].name}</b><small>${BACKGROUNDS[k].text}</small></span></button>`).join('')}</div>`;
  }
  return tabs + body + crErrors(errs) +
    crFooter('<button class="btn" data-act="crStep" data-v="0">Back to identity</button>', f.tab === 'disc' ? { label: 'Continue to specialty', attrs: 'data-act="crTab" data-v="spec"' } : { label: 'Continue to chakra nature', attrs: 'data-act="crStep" data-v="2"' }, errs.length);
}

function crNature(f, errs) {
  const el = f.element;
  const examples = SCHOOL_POOL[el].map((id) => { const a = techAccess(f, id); return `<li class="${a.why ? 'locked' : ''}"><img src="${ART('icons/' + id)}" alt=""><span><b>${TECH[id].name}</b><small>${a.why ? a.why : TECH[id].desc}</small></span><em>${techTP(id)} TP</em></li>`; }).join('');
  const partners = Object.keys(COMBOS).filter((k) => k.split('+').includes(el)).map((k) => { const o = k.split('+').find((x) => x !== el); return `<span class="cr-combo" style="--c:${ELEMENT_COLOR[o]}">${ELEMENT_GLYPH[o]} ${o} → <b>${COMBOS[k].name}</b></span>`; }).join('');
  return `<div class="cr-affs">${ELEMENTS.map((e) => `<button class="cr-aff ${el === e ? 'on' : ''}" data-act="crSet" data-k="element" data-v="${e}"><img src="${ART('ui/aff-' + e.toLowerCase())}" alt=""><span>${e}</span>${el === e ? '<em class="check">✓</em>' : ''}</button>`).join('')}</div>
    <div class="cr-nature">
      <div class="cr-flavor" style="--img:url('${ART('ui/aff-' + el.toLowerCase() + '-detail')}')"><h2>${el} affinity</h2><p>${NATURE_TEXT[el]}</p><small>A student of another nature can finish what you start.</small></div>
      <div><h3>Starting techniques</h3><ul class="cr-examples">${examples}</ul></div>
    </div>
    <div class="cr-sub"><h2>Combination partners</h2><small class="muted">Prime an enemy with ${el}; a squadmate of these natures completes the combo</small></div>
    <div class="cr-combos">${partners}</div>
    ${crErrors(errs)}
    ${crFooter('<button class="btn" data-act="crBackSpec">Back to specialty</button>', { label: 'Continue to techniques', attrs: 'data-act="crStep" data-v="3"' })}`;
}

function crTechCard(f, id) {
  const t = TECH[id]; const a = techAccess(f, id); const on = f.picks.includes(id);
  const over = !on && (tpSpent(f) + techTP(id) > tpBudget(f) || f.picks.length >= CREATE_RULES.maxPicks);
  const reach = t.target === 'self' ? 'Self' : t.target === 'allAllies' ? 'Squad' : t.target === 'allEnemies' ? 'Nearby foes' : techReach(id) === 1 ? 'Melee' : `Range ${techReach(id)}`;
  const tag = t.element ? elemChip(t.element) : `<small class="cr-school">${t.school}</small>`;
  return `<div class="cr-tech ${on ? 'on' : ''} ${a.why ? 'locked' : ''}">
    <img src="${ART('icons/' + id)}" alt="">
    <div class="cr-tech-body"><div class="cr-tech-top"><b>${t.name}</b>${tag}</div><p>${t.desc || ''}</p>
      <small>${t.cost} chakra · ${reach}${a.ch ? ` · <span class="ch">${a.ch}</span>` : ''}</small></div>
    <div class="cr-tech-side"><span class="tp">${techTP(id)} TP</span>${a.why ? `<small class="why">${a.why}</small>` : `<button class="btn small ${on ? '' : 'gold'}" data-act="crPick" data-v="${id}" ${over ? 'disabled' : ''}>${on ? 'Remove' : 'Add'}</button>`}</div>
  </div>`;
}
function crTechniques(f, errs) {
  const all = creatorTechs();
  const filters = [['eligible', 'All eligible'], ['Nature', 'Nature'], ['Discipline', 'Discipline'], ['Specialty', 'Specialty'], ['locked', 'Locked']];
  const list = all.filter((id) => {
    const a = techAccess(f, id);
    if (f.filter === 'locked') return !!a.why;
    if (a.why) return f.picks.includes(id);
    if (f.filter === 'eligible') return true;
    if (f.filter === 'Specialty') return ['Specialty', 'Flex', 'Background'].includes(a.ch);
    return a.ch === f.filter;
  });
  const left = tpBudget(f) - tpSpent(f);
  const slots = Array.from({ length: CREATE_RULES.maxPicks }, (_, i) => f.picks[i] ? `<button class="cr-slot on" data-act="crPick" data-v="${f.picks[i]}" title="Remove ${TECH[f.picks[i]].name}"><img src="${ART('icons/' + f.picks[i])}" alt=""><span>${TECH[f.picks[i]].name}</span></button>` : '<div class="cr-slot">—</div>').join('');
  return `<div class="cr-tech-head"><div><p class="muted small">${esc(f.name || 'Unnamed Jonin')} · ${f.primary} primary · ${f.secondary} secondary · ${f.specialty} · ${f.element}</p>
      <p class="cr-found">Included foundations: ${FOUNDATIONS.map((id) => `<span><img src="${ART('icons/' + id)}" alt="">${TECH[id].name}</span>`).join('')}</p></div>
      <div class="cr-tp"><strong>${left}</strong><span>/ ${tpBudget(f)} TP left</span></div></div>
    <div class="cr-filters">${filters.map(([k, l]) => `<button class="${f.filter === k ? 'on' : ''}" data-act="crFilter" data-v="${k}">${l}</button>`).join('')}<button class="suggest" data-act="crSuggest">Suggest a loadout</button></div>
    <div class="cr-techs">${list.map((id) => crTechCard(f, id)).join('') || '<p class="muted">Nothing here.</p>'}</div>
    <div class="cr-rep"><h3>Selected repertoire <small>${f.picks.length} / ${CREATE_RULES.maxPicks}</small></h3><div class="cr-slots">${slots}</div></div>
    ${crErrors(errs)}
    ${crFooter('<button class="btn" data-act="crStep" data-v="2">Back to chakra nature</button>', { label: 'Continue to final review', attrs: 'data-act="crStep" data-v="4"' })}`;
}

function crReview(f, errs) {
  const statMini = STATS.map((s) => `<div class="stat"><span>${STAT_SHORT[s]}</span><div class="sbar"><i style="width:${f.stats[s]}%"></i></div><b>${f.stats[s] + (s === 'Perception' && f.background === 'border' ? 6 : 0)}</b></div>`).join('');
  const box = (title, icon, step, inner) => `<div class="cr-box"><h3><img src="${ART('ui/brief-' + icon)}" alt="">${title}<button class="btn small" data-act="crStep" data-v="${step}">Edit</button></h3>${inner}</div>`;
  const styles = Object.keys(MENTOR_STYLES).map((s) => `<button class="cr-opt ${f.style === s ? 'on' : ''}" data-act="crSet" data-k="style" data-v="${s}"><span><b>${s}</b><small>${MENTOR_STYLES[s]}</small></span></button>`).join('');
  return `<div class="cr-review">
      <div class="cr-boxes">
        ${box(esc(f.name.trim() || 'Unnamed Jonin'), 'identity', 0, `<div class="stats">${statMini}</div>`)}
        ${box('Training', 'disciplines', 1, `<dl><dt>Primary</dt><dd>${f.primary}</dd><dt>Secondary</dt><dd>${f.secondary}</dd><dt>Specialty</dt><dd>${f.specialty}</dd><dt>Background</dt><dd>${BACKGROUNDS[f.background].name}</dd><dt>Nature</dt><dd>${elemChip(f.element)} ${f.element}</dd></dl>`)}
        ${box(`Techniques <small>${tpSpent(f)} / ${tpBudget(f)} TP</small>`, 'foundations', 3, `<div class="techs">${[...FOUNDATIONS, ...f.picks].map((id) => `<span class="tech-pill"><img src="${ART('icons/' + id)}" alt="">${TECH[id].name}</span>`).join('')}</div>`)}
      </div>
      <div class="cr-sub"><h2>Mentor style</h2><small class="muted">How you run the squad between fights</small></div>
      <div class="cr-opts three">${styles}</div>
    </div>
    ${crErrors(errs)}
    ${crFooter('<button class="btn" data-act="crStep" data-v="3">Back to techniques</button>', { label: 'Meet the graduates', attrs: 'data-act="crBegin"' }, errs.length)}`;
}

// ---------- Academy roster: choose three of five graduates ----------
function comboCount(els) {
  const set = [...new Set(els)]; let n = 0;
  for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) if (COMBOS[comboKey(set[i], set[j])]) n++;
  return n;
}
function renderRoster() {
  const pick3 = UI.roster || (UI.roster = []);
  const cards = S.candidates.map((g) => {
    const on = pick3.includes(g.id);
    const stats = STATS.map((s) => `<div class="stat"><span>${STAT_SHORT[s]}</span><div class="sbar"><i style="width:${clamp(g.stats[s], 0, 100)}%"></i></div><b>${Math.round(g.stats[s])}</b></div>`).join('');
    return `<button class="grad ${on ? 'on' : ''}" data-act="rosterPick" data-v="${g.id}">
      ${on ? '<em class="check">✓</em>' : ''}
      <img class="fullbody" src="${ART('genin/' + g.art + '/front')}" alt="">
      <div class="grad-body"><h3>${esc(g.name)} ${elemChip(g.element)}</h3>
        <small>${g.school}${g.specialty ? ' · ' + g.specialty : ''}${g.clan ? ' · ' + g.clan + ' clan' : ''}</small>
        <div class="grad-tags"><span class="tag" title="${esc(PERSONALITIES[g.personality].effect)}">${g.personality}</span><span class="tag unknown">? ${g.traits.length} undiscovered</span>${g.clan ? '<span class="tag unknown">Dormant bloodline</span>' : ''}</div>
        <p class="note">“${esc(g.note)}”</p>
        <div class="stats">${stats}</div></div>
    </button>`;
  }).join('');
  const chosen = S.candidates.filter((g) => pick3.includes(g.id));
  const combos = comboCount([S.jonin.element, ...chosen.map((g) => g.element)]);
  $app().innerHTML = scene('office', `<div class="roster">
    <div class="kicker">Academy graduation files</div>
    <h1>Choose your three Genin</h1>
    <p class="lede">Five graduates were put forward for your squad. The files tell you their training and temperament. What they are really like, you will find out in the field.</p>
    <div class="grads">${cards}</div>
    <div class="roster-bar"><span><b>${chosen.length}</b> / 3 chosen</span><span>Combination jutsu your squad can reach: <b>${combos}</b> of ${Object.keys(COMBOS).length}</span>
      <button class="btn gold big" data-act="rosterGo" ${chosen.length === 3 ? '' : 'disabled'}>Take this squad</button></div>
  </div>`, 'full dim');
}

Object.assign(ACT, {
  toCreate() { UI.screen = 'create'; UI.create = UI.create || freshCreator(); renderCreate(); },
  crStep(el) { const f = UI.create; const to = +el.dataset.v; if (to > f.step && creatorErrors(f).some((e) => e.step < to && e.step >= f.step)) { toast(creatorErrors(f).find((e) => e.step < to).msg, 'bad'); return; } f.step = to; if (to === 1) f.tab = 'disc'; renderCreate(); window.scrollTo(0, 0); },
  crTab(el) { UI.create.tab = el.dataset.v; renderCreate(); },
  crBackSpec() { UI.create.step = 1; UI.create.tab = 'spec'; renderCreate(); },
  crStat(el) {
    const f = UI.create; const s = el.dataset.k; const d = +el.dataset.v;
    let v = clamp(f.stats[s] + d, CREATE_RULES.base, CREATE_RULES.cap);
    while (v > f.stats[s] && statSpent({ stats: { ...f.stats, [s]: v } }) > CREATE_RULES.budget) v--;
    f.stats[s] = v; renderCreate();
  },
  crPreset(el) { UI.create.stats = { ...STAT_PRESETS[el.dataset.v] }; renderCreate(); },
  crSet(el) {
    const f = UI.create; const k = el.dataset.k; const v = el.dataset.v;
    if (k === 'primary' && f.secondary === v) f.secondary = f.primary;
    if (k === 'secondary' && f.primary === v) f.primary = f.secondary;
    f[k] = v; prunePicks(f); renderCreate();
  },
  crFilter(el) { UI.create.filter = el.dataset.v; renderCreate(); },
  crPick(el) {
    const f = UI.create; const id = el.dataset.v;
    if (f.picks.includes(id)) f.picks = f.picks.filter((p) => p !== id);
    else if (!techAccess(f, id).why && tpSpent(f) + techTP(id) <= tpBudget(f) && f.picks.length < CREATE_RULES.maxPicks) f.picks.push(id);
    renderCreate();
  },
  crSuggest() { suggestPicks(UI.create); renderCreate(); },
  crBegin() {
    const f = UI.create; const errs = creatorErrors(f);
    if (errs.length) { f.step = errs[0].step; renderCreate(); toast(errs[0].msg, 'bad'); return; }
    newCampaign({ ...f, name: f.name.trim() });
    UI = { tab: 'board', screen: null, roster: [] }; render(); window.scrollTo(0, 0);
  },
  rosterPick(el) {
    const id = el.dataset.v; const r = UI.roster || (UI.roster = []);
    if (r.includes(id)) UI.roster = r.filter((x) => x !== id); else if (r.length < 3) r.push(id);
    renderRoster();
  },
  rosterGo() {
    if (!UI.roster || UI.roster.length !== 3) return;
    finalizeSquad(UI.roster); UI = { tab: 'board' }; render(); window.scrollTo(0, 0);
  },
});
