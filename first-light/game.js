'use strict';
// Dawn Village: First Light — campaign layer (state, generation, hub, missions, debrief, exam).

// ---------- utilities ----------
let rngState = (Date.now() ^ 0x9e3779b9) >>> 0;
function rand() { rngState = (rngState + 0x6D2B79F5) | 0; let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (a) => a[Math.floor(rand() * a.length)];
const chance = (p) => rand() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $app = () => document.getElementById('app');
const SAVE_KEY = 'dawnVillageFirstLight.v1';

let S = null;       // campaign state
let UI = { tab: 'board' };
const ELEMENT_BASIC = { Fire: 'ember', Water: 'waterLash', Wind: 'galeBlade', Earth: 'rockfall', Lightning: 'spark' };
const SCHOOL_STATS = { Taijutsu: ['Strength', 'Agility'], Ninjutsu: ['Chakra', 'Control'], Genjutsu: ['Control', 'Resolve'] };

// ---------- character helpers ----------
const allChars = () => [S.jonin, ...S.genin];
const charById = (id) => allChars().find((c) => c.id === id);
const living = () => allChars().filter((c) => !c.dead);
const maxHpOf = (c) => Math.round(30 + c.stats.Vitality * 0.8);
const maxChOf = (c) => Math.round(15 + c.stats.Chakra * 0.6);
const hasTrait = (c, t) => c && c.traits && c.traits.includes(t);
const bondKey = (a, b) => [a, b].sort().join('|');
function bond(a, b) { return S.bonds[bondKey(a, b)] ?? 0; }
function addBond(a, b, n) { if (a === b) return; const k = bondKey(a, b); S.bonds[k] = clamp((S.bonds[k] ?? 0) + n, 0, 100); }
function xpNeeded(c) { return 60 + 40 * c.level; }

function revealTrait(c, t, why) {
  if (!c || !hasTrait(c, t) || c.revealed.includes(t)) return false;
  c.revealed.push(t);
  toast(`Discovered: <b>${esc(c.name)}</b> has <b>${TRAITS[t].name}</b>. ${why || ''}`, TRAITS[t].good ? 'good' : 'bad');
  if (window.B) blog(`✦ Discovery: ${c.name} — ${TRAITS[t].name}.`, 'disc');
  return true;
}

function makeGenin(element, usedFamilies, usedGiven) {
  let clanName = chance(0.35) ? pick(Object.keys(CLANS)) : null;
  if (clanName && usedFamilies.has(clanName)) clanName = null;
  let family; do { family = clanName || pick(FAMILY); } while (usedFamilies.has(family) && !clanName);
  usedFamilies.add(family);
  let given; do { given = pick(GIVEN); } while (usedGiven.has(given)); usedGiven.add(given);
  const school = pick(['Taijutsu', 'Taijutsu', 'Ninjutsu', 'Ninjutsu', 'Genjutsu']);
  const specialty = pick(['Medical', 'Sensory', 'Tools', null]);
  const stats = {}, growth = {};
  for (const s of STATS) { stats[s] = 30 + ri(0, 14); growth[s] = 1 + rand() * 1.6; }
  for (const s of SCHOOL_STATS[school]) { stats[s] += 9; growth[s] += 1; }
  if (specialty === 'Medical') { stats.Control += 4; growth.Control += 0.4; }
  if (specialty === 'Sensory') { stats.Perception += 6; growth.Perception += 0.6; }
  if (specialty === 'Tools') { stats.Agility += 4; growth.Agility += 0.4; }
  if (clanName) { stats[CLANS[clanName].bias] += 5; }
  const good = shuffle(Object.keys(TRAITS).filter((t) => TRAITS[t].good));
  const bad = shuffle(Object.keys(TRAITS).filter((t) => !TRAITS[t].good));
  const traits = [good[0]];
  if (chance(0.3)) traits.push(good[1]);
  if (chance(0.55)) traits.push(bad[0]);
  if (traits.includes('GlassBones')) { stats.Vitality -= 4; }
  const techs = ['strike', 'kunai', 'guard', ELEMENT_BASIC[element]];
  if (school === 'Taijutsu') techs.push('driving');
  else if (school === 'Genjutsu') techs.push('falseSound');
  else if (specialty) techs.push(SCHOOL_POOL[specialty][0]);
  else techs.push(SCHOOL_POOL[element][1]);
  const personality = pick(Object.keys(PERSONALITIES));
  const c = {
    id: 'g' + Math.floor(rand() * 1e9).toString(36), name: `${given} ${family}`, given, family, clan: clanName, isJonin: false,
    element, school, specialty, personality, traits, revealed: [], stats, growth, level: 1, xp: 0, techs: [...new Set(techs)],
    injured: 0, dead: false, bloodline: false, chunin: false,
    record: { missions: 0, kos: 0, combos: 0, rescues: 0, events: 0 },
    note: impressionFor(given, school, personality, specialty),
  };
  return c;
}

function impressionFor(given, school, personality, specialty) {
  const schoolLines = {
    Taijutsu: [`${given} spent more time in the practice courts than in the library.`, `${given} broke two training posts in their final year.`, `${given} wins every footrace and pretends not to care.`],
    Ninjutsu: [`${given} cast the Academy's chakra exercises cleanly, if a little stiffly.`, `${given} scorched the ceiling during a nature-transformation drill.`, `${given} keeps notes on every jutsu they have ever seen.`],
    Genjutsu: [`${given} once convinced a proctor the exam room was on fire.`, `${given} is very hard to find when they don't want to be found.`, `${given} reads people better than they read scrolls.`],
  };
  const pers = { Reckless: 'Volunteers first, thinks second.', Steady: 'Didn\'t blink during the graduation spar.', Loyal: 'Stood up for a classmate in front of the whole year.', Proud: 'Asked who the top graduate was before anything else.', Gentle: 'Carried an injured classmate to the infirmary unasked.', Cautious: 'Asked three questions about the route before the field test.' }[personality];
  const spec = specialty ? ` Academy file notes interest in ${specialty === 'Tools' ? 'ninja tools' : specialty === 'Medical' ? 'medical arts' : 'sensory work'}.` : '';
  return `${pick(schoolLines[school])} ${pers}${spec}`;
}

function newCampaign(opts) {
  rngState = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  const stats = {};
  for (const s of STATS) stats[s] = 56 + ri(0, 8);
  for (const s of SCHOOL_STATS[opts.school]) stats[s] += 14;
  if (opts.specialty === 'Medical') stats.Control += 6;
  if (opts.specialty === 'Sensory') stats.Perception += 10;
  if (opts.specialty === 'Tools') stats.Agility += 6;
  const techs = ['strike', 'kunai', 'guard', ...SCHOOL_POOL[opts.element], ...SCHOOL_POOL[opts.specialty]];
  if (opts.school === 'Taijutsu') techs.push('driving', 'sweep');
  if (opts.school === 'Genjutsu') techs.push('falseSound', 'phantom');
  if (opts.school === 'Ninjutsu') techs.push(SCHOOL_POOL[pick(ELEMENTS.filter((e) => e !== opts.element))][0]);
  const jonin = {
    id: 'jonin', name: opts.name || 'The Jonin', isJonin: true, element: opts.element, school: opts.school, specialty: opts.specialty,
    personality: null, traits: [], revealed: [], stats, growth: {}, level: 5, xp: 0, techs: [...new Set(techs)], injured: 0, dead: false,
    record: { missions: 0, kos: 0, combos: 0, rescues: 0, events: 0 }, style: opts.style,
  };
  const elems = shuffle(ELEMENTS);
  const fam = new Set(), giv = new Set();
  const genin = [0, 1, 2].map((i) => {
    let el = elems[i];
    return makeGenin(el, fam, giv);
  });
  // clan element bias
  for (const g of genin) if (g.clan && CLANS[g.clan].element && chance(0.6)) {
    const el = CLANS[g.clan].element;
    if (!genin.some((o) => o !== g && o.element === el)) { g.techs = g.techs.map((t) => t === ELEMENT_BASIC[g.element] ? ELEMENT_BASIC[el] : t); g.element = el; }
  }
  S = { v: 1, week: 1, ryo: 300, rep: 0, jonin, genin, bonds: {}, items: { pill: 2, bandage: 2, smoke: 1, tag: 0 }, board: [], combos: [], fallen: [], journal: [], over: null };
  for (const a of allChars()) for (const b of allChars()) if (a.id < b.id) S.bonds[bondKey(a.id, b.id)] = ri(8, 26);
  rollBoard();
  journal(`Week 1. ${jonin.name} meets their new squad: ${genin.map((g) => g.given).join(', ')}.`);
  save();
}

function journal(t) { S.journal.unshift({ week: S.week, t }); S.journal = S.journal.slice(0, 40); }

function rollBoard() {
  const pool = MISSIONS.filter((m) => m.rank === 'D' || S.week >= (m.rank === 'C' ? 2 : 4));
  const d = shuffle(pool.filter((m) => m.rank === 'D'));
  const c = shuffle(pool.filter((m) => m.rank === 'C'));
  const b = shuffle(pool.filter((m) => m.rank === 'B'));
  const board = [d[0], d[1]];
  if (c.length) board.push(c[0]); else board.push(d[2]);
  if (b.length) board.push(b[0]);
  S.board = board.filter(Boolean).map((m) => m.id);
}

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function load() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }

// ---------- toasts ----------
function toast(html, kind) {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  while (box.children.length >= 4) box.firstChild.remove();
  const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.innerHTML = html; box.appendChild(el);
  setTimeout(() => el.classList.add('out'), 4200); setTimeout(() => el.remove(), 4800);
}

// ---------- rendering helpers ----------
function bar(v, max, cls) { const p = max > 0 ? clamp((v / max) * 100, 0, 100) : 0; return `<div class="bar ${cls}"><i style="width:${p}%"></i><span>${Math.max(0, Math.round(v))}/${max}</span></div>`; }
function elemChip(el) { return el ? `<span class="elem" style="--c:${ELEMENT_COLOR[el]}" title="${el}">${ELEMENT_GLYPH[el]}</span>` : ''; }
function portrait(c) {
  const col = ELEMENT_COLOR[c.element] || '#888';
  const init = c.isJonin ? '上' : (c.given || c.name)[0];
  return `<div class="portrait ${c.dead ? 'dead' : ''}" style="--c:${col}"><span>${esc(init)}</span></div>`;
}
function statusLine(c) {
  if (c.dead) return '<span class="tag dead">Fallen</span>';
  if (c.injured > 0) return `<span class="tag hurt">Hospital · ${c.injured}w</span>`;
  if (c.chunin) return '<span class="tag gold">Chunin</span>';
  return '<span class="tag ok">Ready</span>';
}

function header() {
  const weeksLeft = SEASON_WEEKS - S.week;
  return `<header class="topbar">
    <div class="crest">暁</div>
    <div class="title"><b>Dawn Village</b><small>First Light</small></div>
    <div class="cal" title="The Chunin Exam is held in week ${SEASON_WEEKS}">
      <div class="weeks">${Array.from({ length: SEASON_WEEKS }, (_, i) => `<i class="${i + 1 < S.week ? 'past' : i + 1 === S.week ? 'now' : ''} ${i + 1 === SEASON_WEEKS ? 'exam' : ''}"></i>`).join('')}</div>
      <span>Week ${S.week} of ${SEASON_WEEKS} · ${weeksLeft > 0 ? `${weeksLeft} until the Chunin Exam` : 'Exam week'}</span>
    </div>
    <div class="purse"><span title="Ryō">両 ${S.ryo}</span><span title="Village reputation">★ ${S.rep}</span></div>
  </header>`;
}

// ---------- screens ----------
function render() {
  if (!S) return renderTitle();
  if (S.over) return renderEnding();
  if (window.B) return renderBattle();
  if (UI.screen === 'brief') return renderBrief();
  if (UI.screen === 'event') return renderEvent();
  if (UI.screen === 'debrief') return renderDebrief();
  if (UI.screen === 'exam') return renderExamIntro();
  renderHub();
}

function renderTitle() {
  const saved = load();
  $app().innerHTML = `<div class="title-screen">
    <div class="sun"></div>
    <h1><span>暁</span> Dawn Village</h1>
    <h2>First Light</h2>
    <p class="lede">Ten weeks. Three new Genin. One Chunin Exam.<br>Train them, send them out, bring them home — and find out who they really are.</p>
    <div class="row center">
      <button class="btn gold big" data-act="toCreate">New Squad</button>
      ${saved && !saved.over ? '<button class="btn big" data-act="continue">Continue</button>' : ''}
    </div>
    <p class="fine">A from-scratch prototype built with the original Dawn Village planning docs as reference.</p>
  </div>`;
}

function renderCreate() {
  const f = UI.create || (UI.create = { name: '', element: 'Fire', school: 'Ninjutsu', specialty: 'Sensory', style: 'Protective' });
  const opt = (key, vals, labels) => vals.map((v) => `<button class="chip ${f[key] === v ? 'on' : ''}" data-act="setCreate" data-k="${key}" data-v="${v}">${labels ? labels[v] : v}</button>`).join('');
  $app().innerHTML = `<div class="create panel scroll">
    <h2>Your Jonin</h2>
    <p class="muted">Your students are the stars. Keep this quick: who are you as a teacher and a fighter?</p>
    <label>Name <input id="jname" maxlength="24" value="${esc(f.name)}" placeholder="e.g. Asahi Kuroda"></label>
    <h4>Chakra nature</h4><div class="chips">${opt('element', ELEMENTS, Object.fromEntries(ELEMENTS.map((e) => [e, ELEMENT_GLYPH[e] + ' ' + e])))}</div>
    <h4>Discipline</h4><div class="chips">${opt('school', ['Ninjutsu', 'Taijutsu', 'Genjutsu'])}</div>
    <h4>Specialty</h4><div class="chips">${opt('specialty', ['Medical', 'Sensory', 'Tools'])}</div>
    <h4>Mentor style</h4><div class="chips">${opt('style', Object.keys(MENTOR_STYLES))}</div>
    <p class="hint">${MENTOR_STYLES[f.style]}</p>
    <div class="row"><button class="btn" data-act="title">Back</button><button class="btn gold" data-act="createGo">Meet your squad →</button></div>
  </div>`;
}

function charCard(c, opts = {}) {
  const traitsKnown = c.revealed.map((t) => `<span class="tag ${TRAITS[t].good ? 'ok' : 'bad'}" title="${esc(TRAITS[t].desc)}">${TRAITS[t].name}</span>`).join('');
  const unknown = c.traits.length - c.revealed.length;
  const statsHtml = STATS.map((s) => `<div class="stat"><span>${STAT_SHORT[s]}</span><div class="sbar"><i style="width:${clamp(c.stats[s], 0, 100)}%"></i></div><b>${Math.round(c.stats[s])}</b></div>`).join('');
  const techs = c.techs.filter((t) => !['strike', 'kunai', 'guard'].includes(t)).map((t) => `<span class="tech-pill" title="${esc(TECH[t].desc || '')}">${elemChip(TECH[t].element)}${TECH[t].name}</span>`).join('');
  const xpBar = c.isJonin ? '' : `<div class="xp">Lv ${c.level} ${bar(c.xp, xpNeeded(c), 'xpb')}</div>`;
  return `<div class="card char ${c.dead ? 'is-dead' : ''}">
    <div class="char-head">${portrait(c)}<div><h3>${esc(c.name)} ${elemChip(c.element)}</h3>
      <div class="sub">${c.isJonin ? `Jonin · ${c.school} · ${c.specialty} · ${c.style} mentor` : `${c.school}${c.specialty ? ' · ' + c.specialty : ''}${c.clan ? ' · ' + c.clan + ' clan' : ''}`}</div>
      ${statusLine(c)} ${c.personality ? `<span class="tag" title="${esc(PERSONALITIES[c.personality].effect)}">${c.personality}</span>` : ''}</div></div>
    ${xpBar}
    ${c.note && !opts.compact ? `<p class="note">“${esc(c.note)}”</p>` : ''}
    <div class="stats">${statsHtml}</div>
    <div class="techs">${techs}</div>
    ${c.isJonin ? '' : `<div class="traits">${traitsKnown}${unknown > 0 ? `<span class="tag unknown" title="Something about ${esc(c.given)} hasn't shown itself yet.">? ${unknown} undiscovered</span>` : ''}${c.clan && !c.bloodline ? `<span class="tag unknown" title="${esc(CLANS[c.clan].blurb)}">Dormant bloodline</span>` : ''}${c.bloodline ? `<span class="tag gold">${TECH[CLANS[c.clan].tech].name} awakened</span>` : ''}</div>`}
    ${c.dead ? `<p class="note">Fell in week ${c.diedWeek}. Their name is on the memorial stone.</p>` : ''}
  </div>`;
}

function renderHub() {
  const tab = UI.tab;
  let body = '';
  if (tab === 'board') body = renderBoard();
  if (tab === 'squad') body = renderSquad();
  if (tab === 'village') body = renderVillage();
  if (tab === 'journal') body = `<div class="panel"><h3>Field Journal</h3>${S.journal.map((j) => `<p class="jline"><b>W${j.week}</b> ${esc(j.t)}</p>`).join('')}</div>`;
  $app().innerHTML = `${header()}
  <nav class="tabs">
    ${[['board', 'Mission Board'], ['squad', 'Squad'], ['village', 'Village'], ['journal', 'Journal']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${l}</button>`).join('')}
  </nav>
  <main class="hub">${body}</main>`;
}

function renderBoard() {
  if (S.week >= SEASON_WEEKS) {
    return `<div class="panel exam-call"><h2>The Chunin Exam has arrived</h2><p>Ema slides a sealed envelope across the counter. "Your Genin are registered. Jonin wait in the stands."</p><button class="btn gold big" data-act="toExam">Go to the arena</button></div>`;
  }
  const ready = living().filter((c) => c.injured <= 0);
  const cards = S.board.map((id) => {
    const m = MISSIONS.find((x) => x.id === id);
    const locked = (m.minRep || 0) > S.rep;
    return `<div class="card mission rank-${m.rank} ${locked ? 'locked' : ''}">
      <div class="rank">${m.rank}</div>
      <h3>${m.name}</h3>
      <div class="sub">Client: ${esc(m.client)}</div>
      <p>${m.text}</p>
      <div class="meta"><span>両 ${m.ryo}</span><span>★ +${m.rep}</span><span>${m.battles.length > 1 ? 'Two engagements' : 'One engagement'}</span>${m.event ? '<span>Field decision</span>' : ''}</div>
      ${locked ? `<div class="lock">Needs ★ ${m.minRep} reputation</div>` : `<button class="btn gold" data-act="brief" data-v="${m.id}" ${ready.length < 2 ? 'disabled' : ''}>Brief the squad</button>`}
    </div>`;
  }).join('');
  const tip = S.week <= 2 ? `<p class="small muted"><b>How it works:</b> each week, take one mission <i>or</i> spend it in the Village. In battle, the front row shields the back row from melee. Hit an enemy with one element, then follow up with a different element from another shinobi to trigger a combination jutsu. Downed shinobi bleed out in a few rounds unless someone stabilizes them, and if your Jonin dies, the run ends. Withdrawing is always an honest option.</p>` : '';
  return `<div class="board-intro panel slim"><p><b>Ema</b>, Mission House: “One assignment a week, ${esc(S.jonin.name)}. Or spend the week in the village. Either way, the exam won't wait.”</p>${tip}</div>
    <div class="grid missions">${cards}</div>
    ${ready.length < 2 ? '<p class="warn">You need at least two healthy shinobi to take a mission. Spend the week in the village.</p>' : ''}`;
}

function renderSquad() {
  const people = allChars();
  const pairs = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) if (!people[i].dead && !people[j].dead) pairs.push([people[i], people[j]]);
  const bonds = pairs.map(([a, b]) => { const v = bond(a.id, b.id); return `<div class="bond"><span>${esc(a.given || a.name)} & ${esc(b.given || b.name)}</span><div class="sbar bondbar"><i style="width:${v}%"></i></div><b>${Math.round(v)}</b></div>`; }).join('');
  const combos = Object.entries(COMBOS).map(([k, c]) => S.combos.includes(k) ? `<div class="combo known"><b>${c.name}</b> <small>${k.replace('+', ' + ')}</small><p>${c.desc}</p></div>` : `<div class="combo"><b>???</b> <small>${k.split('+').map((e) => ELEMENT_GLYPH[e]).join(' + ')}</small></div>`).join('');
  return `<div class="grid chars">${people.map((c) => charCard(c)).join('')}</div>
  <div class="grid two">
    <div class="panel"><h3>Bonds</h3><p class="muted small">Bonds grow from shared missions, rescues, combination jutsu and meals. Stronger bonds make combination jutsu hit harder.</p>${bonds}</div>
    <div class="panel"><h3>Combination Jutsu · ${S.combos.length}/${Object.keys(COMBOS).length}</h3><p class="muted small">Hit an enemy with one element, then follow up with a different element from another shinobi before the end of the next round.</p><div class="combos">${combos}</div></div>
  </div>`;
}

function renderVillage() {
  const injured = living().filter((c) => c.injured > 0);
  const healCost = injured.length * 120;
  const items = Object.entries(ITEMS).map(([k, it]) => `<div class="shop-row"><span><b>${it.name}</b> <small>${it.desc}</small></span><span>Have ${S.items[k] || 0}</span><button class="btn small" data-act="buy" data-v="${k}" ${S.ryo < it.price ? 'disabled' : ''}>両 ${it.price}</button></div>`).join('');
  const memorial = S.fallen.length ? S.fallen.map((f) => `<p>${esc(f.name)} · week ${f.week} · ${esc(f.where)}</p>`).join('') : '<p class="muted">The stone is new. Keep it that way.</p>';
  return `<div class="grid two">
    <div class="panel place"><h3>Academy Practice Courts <small>Genta</small></h3><p>“Sound judgment beats flashy jutsu. Give me a week and I'll show you what they're really made of.”</p><p class="small muted">Takes the week. All healthy Genin gain experience and Genta may uncover a hidden trait.</p><button class="btn" data-act="train">Spend the week training</button></div>
    <div class="panel place"><h3>The Shared Pot <small>Chie</small></h3><p>“Rank doesn't get you a bigger bowl here. Sit.”</p><p class="small muted">Takes the week, 両 60. Every bond grows; everyone heals a little.</p><button class="btn" data-act="meal" ${S.ryo < 60 ? 'disabled' : ''}>Share a meal (両 60)</button></div>
    <div class="panel place"><h3>Village Hospital <small>Shiori</small></h3><p>“I'll tell you honestly how long. Then I'll beat that estimate.”</p>
      ${injured.length ? injured.map((c) => `<p class="small">${esc(c.name)}: ${c.injured} week${c.injured > 1 ? 's' : ''}</p>`).join('') : '<p class="small muted">No one is admitted.</p>'}
      <button class="btn" data-act="hospital" ${!injured.length || S.ryo < healCost ? 'disabled' : ''}>Pay for intensive care (両 ${healCost})</button><p class="small muted">Doesn't take the week.</p></div>
    <div class="panel place"><h3>Tsukino Market <small>Ritsu, Stitch & Steel</small></h3>${items}<p class="small muted">Browsing doesn't take the week.</p></div>
    <div class="panel place"><h3>Memorial Stone</h3>${memorial}</div>
  </div>`;
}

// ---------- mission briefing ----------
function renderBrief() {
  const m = MISSIONS.find((x) => x.id === UI.mission);
  const sel = UI.sel;
  const rows = living().map((c) => {
    const avail = c.injured <= 0;
    const on = sel[c.id];
    return `<div class="brief-row ${on ? 'on' : ''} ${avail ? '' : 'off'}">
      ${portrait(c)}<div class="grow"><b>${esc(c.name)}</b> ${elemChip(c.element)}<div class="sub">${c.isJonin ? 'Jonin' : `Genin Lv ${c.level}`} · HP ${maxHpOf(c)} · CH ${maxChOf(c)}</div></div>
      ${avail ? `<button class="chip ${on ? 'on' : ''}" data-act="toggleSel" data-v="${c.id}">${on ? 'Deployed' : 'Stay home'}</button>
      ${on ? `<button class="chip" data-act="toggleRow" data-v="${c.id}">${on === 'front' ? '▲ Front row' : '▼ Back row'}</button>` : ''}` : '<span class="tag hurt">In hospital</span>'}
    </div>`;
  }).join('');
  const n = Object.values(sel).filter(Boolean).length;
  const genins = Object.keys(sel).filter((k) => sel[k] && k !== 'jonin').length;
  return void ($app().innerHTML = `${header()}<main class="hub"><div class="panel brief">
    <div class="rank big rank-${m.rank}">${m.rank}</div><h2>${m.name}</h2><p>${m.text}</p>
    <div class="meta"><span>Reward 両 ${m.ryo} · ★ ${m.rep}</span><span>${m.battles.length > 1 ? 'Two engagements, no rest between' : 'One engagement'}</span></div>
    <h4>Field cell (2–4)</h4>
    <p class="small muted">Front row takes the blows and can be reached by melee. Back row is safe from melee while the front stands. A Genin-only cell earns +25% experience — but if you go, and you fall, the campaign ends.</p>
    ${rows}
    <div class="row"><button class="btn" data-act="tab" data-v="board">Cancel</button><button class="btn gold" data-act="deploy" ${n < 2 || n > 4 ? 'disabled' : ''}>Deploy ${n} ${genins === n ? '(Genin only, +25% XP)' : ''}</button></div>
  </div></main>`);
}

// ---------- field event ----------
function renderEvent() {
  const ev = EVENTS[UI.event.id];
  const st = UI.event;
  let body = '';
  if (st.result) {
    body = `<p class="result ${st.result.ok ? 'good' : 'bad'}">${st.result.who ? `<b>${esc(st.result.who)}</b> ${st.result.ok ? 'succeeds' : 'falls short'}. ` : ''}${st.result.text}</p><button class="btn gold" data-act="eventDone">Continue to the engagement</button>`;
  } else if (st.option != null) {
    const o = ev.options[st.option];
    const team = UI.deploy.map((d) => charById(d.id));
    body = `<h4>Who handles it? <small>${o.stat}</small></h4>${team.map((c) => { const p = eventChance(c, o); return `<button class="btn wide actor" data-act="eventActor" data-v="${c.id}">${portrait(c)}<span>${esc(c.name)}</span><b>${o.stat} ${Math.round(c.stats[o.stat])}</b><em>${Math.round(p * 100)}%</em></button>`; }).join('')}<button class="btn small" data-act="eventBack">Back</button>`;
  } else {
    body = ev.options.map((o, i) => `<button class="btn wide" data-act="eventOpt" data-v="${i}">${o.label}${o.stat ? ` <small>${o.stat} check</small>` : ''}</button>`).join('');
  }
  $app().innerHTML = `${header()}<main class="hub"><div class="panel event"><div class="scroll-top">Field Decision</div><h2>${ev.title}</h2><p>${ev.text}</p>${body}</div></main>`;
}
function eventChance(c, o) { return clamp(0.5 + (c.stats[o.stat] - o.dc) / 40, 0.1, 0.95); }

// ---------- debrief ----------
function renderDebrief() {
  const d = UI.debrief;
  const pend = d.learn.find((l) => !l.done);
  const cards = d.people.map((p) => {
    const c = charById(p.id);
    return `<div class="card deb ${c.dead ? 'is-dead' : ''}">${portrait(c)}<div class="grow"><h4>${esc(c.name)}</h4>
      ${p.lines.length ? `<ul>${p.lines.map((l) => `<li>${l}</li>`).join('')}</ul>` : '<p class="muted small">Kept their head down.</p>'}
      ${c.isJonin ? '' : `<div class="small">+${p.xp} XP ${p.levels ? `<b class="gold">· Level ${c.level}!</b>` : ''}</div>`}</div></div>`;
  }).join('');
  let modal = '';
  if (pend) {
    const c = charById(pend.id);
    modal = `<div class="modal"><div class="panel"><h3>${esc(c.name)} reached level ${pend.level}</h3><p class="muted">Something clicked in training. Choose what ${esc(c.given)} learns:</p>
      ${pend.opts.map((t) => `<button class="btn wide" data-act="learn" data-v="${t}">${elemChip(TECH[t].element)} <b>${TECH[t].name}</b> <small>${TECH[t].school} · ${TECH[t].cost} CH</small><br><span class="small">${TECH[t].desc}</span></button>`).join('')}
      ${pend.opts.length === 0 ? '<button class="btn" data-act="learn" data-v="">Continue</button>' : ''}</div></div>`;
  }
  $app().innerHTML = `${header()}<main class="hub"><div class="panel debrief">
    <div class="scroll-top">Mission Report</div>
    <h2 class="${d.outcomeClass}">${d.title}</h2><p>${d.text}</p>
    <div class="meta">${d.ryo ? `<span>両 ${d.ryo > 0 ? '+' : ''}${d.ryo}</span>` : ''}${d.rep ? `<span>★ ${d.rep > 0 ? '+' : ''}${d.rep}</span>` : ''}</div>
    <div class="grid debs">${cards}</div>
    <button class="btn gold" data-act="debriefDone" ${pend ? 'disabled' : ''}>File the report</button>
  </div></main>${modal}`;
}

// ---------- exam ----------
function renderExamIntro() {
  const entrants = S.genin.filter((g) => !g.dead);
  $app().innerHTML = `${header()}<main class="hub"><div class="panel exam-call">
    <div class="scroll-top">Chunin Exam · Finals</div>
    <h2>The arena at Ashfall Pass</h2>
    <p>The Jonin watch from the stands. ${entrants.length ? `Your entrants: <b>${entrants.map((g) => esc(g.name)).join(', ')}</b>.` : 'None of your students are left to enter.'} Two bouts: the Ashfall squad, then the winners of the other bracket. Proctors stop any fight before it turns lethal, but nobody is going easy.</p>
    <p class="small muted">Promotion is a judgment, not a trophy: proctors watch for good decisions, rescues, teamwork and composure, not just knockouts.</p>
    ${entrants.length ? '<button class="btn gold big" data-act="examStart">Enter the arena</button>' : '<button class="btn gold" data-act="finish">See how the season ends</button>'}
  </div></main>`;
}

// ---------- ending ----------
function renderEnding() {
  const o = S.over;
  const genin = S.genin;
  const promoted = genin.filter((g) => g.chunin).length;
  const fallen = genin.filter((g) => g.dead).length;
  let grade = 'C';
  const score = promoted * 3 + Math.min(S.rep, 40) / 8 - fallen * 3 + S.combos.length * 0.5;
  if (o.type === 'death') grade = '—'; else if (score >= 11 && o.won) grade = 'S'; else if (score >= 8) grade = 'A'; else if (score >= 5) grade = 'B'; else if (score < 2) grade = 'D';
  $app().innerHTML = `<div class="ending scroll">
    <div class="scroll-top">${o.type === 'death' ? 'Game Over' : 'End of the season'}</div>
    <h1>${o.type === 'death' ? 'The Jonin has fallen' : 'First Light'}</h1>
    <p class="lede">${esc(o.text)}</p>
    ${o.type !== 'death' ? `<div class="grade">Season grade <b>${grade}</b></div>` : ''}
    <div class="meta center"><span>★ ${S.rep} reputation</span><span>${promoted} promoted</span><span>${fallen} fallen</span><span>${S.combos.length} combination jutsu discovered</span></div>
    <div class="grid chars">${genin.map((g) => charCard(g, { compact: true }) + '').join('')}</div>
    <div class="epis">${genin.map((g) => `<p>${epilogue(g)}</p>`).join('')}</div>
    <div class="row center"><button class="btn gold big" data-act="restart">Start a new squad</button></div>
  </div>`;
}
function epilogue(g) {
  if (g.dead) return `<b>${esc(g.name)}</b> is remembered at the memorial stone, week ${g.diedWeek}. ${g.record.kos ? `They took ${g.record.kos} enemies down before the end.` : ''}`;
  const known = g.revealed.map((t) => TRAITS[t].name).join(', ');
  const bf = S.genin.filter((o) => o !== g && !o.dead).sort((a, b) => bond(g.id, b.id) - bond(g.id, a.id))[0];
  return `<b>${esc(g.name)}</b> ${g.chunin ? 'wears a Chunin vest now' : 'stays a Genin for another season'}. Level ${g.level}, ${g.record.missions} missions, ${g.record.kos} takedowns, ${g.record.rescues} rescues.${known ? ` Turned out to have ${known}.` : ''}${bf && bond(g.id, bf.id) >= 50 ? ` Inseparable from ${esc(bf.given)}.` : ''}${g.bloodline ? ` Awakened the ${g.clan} bloodline.` : ''}`;
}

// ---------- actions ----------
const ACT = {
  toCreate() { UI.screen = 'create'; renderCreate(); },
  title() { UI.screen = null; renderTitle(); },
  continue() { S = load(); UI = { tab: 'board' }; render(); },
  setCreate(el) { UI.create.name = (document.getElementById('jname') || {}).value || UI.create.name; UI.create[el.dataset.k] = el.dataset.v; renderCreate(); },
  createGo() { const f = UI.create; f.name = (document.getElementById('jname').value || '').trim() || 'Asahi Kuroda'; newCampaign(f); UI = { tab: 'squad' }; render(); toast('Meet your squad. Their Academy files only tell part of the story.'); },
  tab(el) { UI.screen = null; UI.tab = el.dataset.v; render(); },
  brief(el) {
    UI.mission = el.dataset.v; UI.screen = 'brief'; UI.sel = {};
    for (const c of living()) if (c.injured <= 0) UI.sel[c.id] = c.isJonin ? 'front' : (c.school === 'Taijutsu' ? 'front' : 'back');
    const vals = Object.keys(UI.sel); if (vals.length > 4) delete UI.sel[vals[vals.length - 1]];
    if (!Object.values(UI.sel).includes('front') && vals.length) UI.sel[vals[0]] = 'front';
    render();
  },
  toggleSel(el) { const id = el.dataset.v; if (UI.sel[id]) delete UI.sel[id]; else { const c = charById(id); UI.sel[id] = c.school === 'Taijutsu' || c.isJonin ? 'front' : 'back'; } render(); },
  toggleRow(el) { const id = el.dataset.v; UI.sel[id] = UI.sel[id] === 'front' ? 'back' : 'front'; render(); },
  deploy() {
    const m = MISSIONS.find((x) => x.id === UI.mission);
    UI.deploy = Object.entries(UI.sel).filter(([, r]) => r).map(([id, row]) => ({ id, row }));
    UI.run = { mission: m, battleIdx: 0, mods: {}, hpCarry: {}, chCarry: {}, eventLines: {}, rec: {}, failed: false, withdrew: false, genOnly: !UI.sel.jonin };
    if (m.event) { UI.event = { id: m.event }; UI.screen = 'event'; render(); }
    else startMissionBattle();
  },
  eventOpt(el) {
    const o = EVENTS[UI.event.id].options[+el.dataset.v];
    if (!o.stat) { UI.event.result = { ok: true, text: o.ok.text }; applyOutcome(o.ok, null); render(); return; }
    UI.event.option = +el.dataset.v; render();
  },
  eventBack() { UI.event.option = null; render(); },
  eventActor(el) {
    const o = EVENTS[UI.event.id].options[UI.event.option]; const c = charById(el.dataset.v);
    const ok = chance(eventChance(c, o));
    const out = ok ? o.ok : o.bad;
    UI.event.result = { ok, text: out.text, who: c.name };
    applyOutcome(out, c);
    const lines = (UI.run.eventLines[c.id] = UI.run.eventLines[c.id] || []);
    lines.push(ok ? `Handled “${EVENTS[UI.event.id].title}” (${o.stat})` : `Fumbled “${EVENTS[UI.event.id].title}”`);
    if (ok) c.record.events++;
    render();
  },
  eventDone() { UI.screen = null; startMissionBattle(); },
  debriefDone() { UI.screen = null; endWeek(); },
  learn(el) {
    const d = UI.debrief; const pend = d.learn.find((l) => !l.done); const c = charById(pend.id);
    if (el.dataset.v) { c.techs.push(el.dataset.v); toast(`${esc(c.given)} learned <b>${TECH[el.dataset.v].name}</b>.`, 'good'); }
    pend.done = true; renderDebrief();
  },
  buy(el) { const k = el.dataset.v; if (S.ryo < ITEMS[k].price) return; S.ryo -= ITEMS[k].price; S.items[k] = (S.items[k] || 0) + 1; save(); render(); },
  hospital() { const inj = living().filter((c) => c.injured > 0); const cost = inj.length * 120; if (S.ryo < cost) return; S.ryo -= cost; inj.forEach((c) => (c.injured = 0)); journal(`Paid Shiori for intensive care: ${inj.map((c) => c.given || c.name).join(', ')} discharged.`); save(); render(); toast('Shiori beats her own estimate. Everyone is discharged.', 'good'); },
  train() {
    const ready = S.genin.filter((g) => !g.dead && g.injured <= 0);
    const ups = [];
    UI.debrief = { title: 'A week at the practice courts', text: 'Genta runs drills from dawn to dusk: route judgment, withdrawal practice, sparring in pairs.', outcomeClass: 'good', ryo: 0, rep: 0, people: [], learn: [] };
    for (const g of ready) {
      const p = { id: g.id, lines: ['Drilled fundamentals with Genta'], xp: 0, levels: 0 };
      grantXp(g, 55, p);
      UI.debrief.people.push(p);
    }
    for (let i = 0; i < ready.length; i++) for (let j = i + 1; j < ready.length; j++) addBond(ready[i].id, ready[j].id, 4);
    const hidden = shuffle(ready.filter((g) => g.traits.some((t) => !g.revealed.includes(t))));
    if (hidden.length) {
      const g = hidden[0]; const t = shuffle(g.traits.filter((x) => !g.revealed.includes(x)))[0];
      g.revealed.push(t);
      UI.debrief.people.find((p) => p.id === g.id).lines.push(`<b>Genta noticed: ${TRAITS[t].name}</b> — ${TRAITS[t].desc}`);
      ups.push(g.given);
    }
    journal(`Trained at the Academy courts.${ups.length ? ` Genta spotted something in ${ups[0]}.` : ''}`);
    UI.screen = 'debrief'; render();
  },
  meal() {
    if (S.ryo < 60) return; S.ryo -= 60;
    const here = living();
    const gentle = here.some((c) => c.personality === 'Gentle');
    for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) addBond(here[i].id, here[j].id, (gentle ? 12 : 9) + (S.jonin.style === 'Patient' ? 3 : 0));
    const lines = { Reckless: 'tells the story of the last fight, louder each time', Steady: 'quietly refills everyone\'s cup', Loyal: 'makes sure nobody is sitting alone', Proud: 'insists on paying, then can\'t', Gentle: 'asks how everyone is actually doing', Cautious: 'admits they were scared last week' };
    UI.debrief = { title: 'Dinner at the Shared Pot', text: 'Chie ladles out the stew and refuses to hear about rank.', outcomeClass: 'good', ryo: -60, rep: 0, learn: [], people: S.genin.filter((g) => !g.dead).map((g) => ({ id: g.id, xp: 0, lines: [`${esc(g.given)} ${lines[g.personality]}.`] })) };
    for (const c of living()) if (c.injured > 1) c.injured--;
    journal('Shared a meal at Chie\'s. The squad feels closer.');
    UI.screen = 'debrief'; render();
  },
  toExam() { UI.screen = 'exam'; render(); },
  examStart() { startExam(); },
  finish() { finishSeason(); },
  restart() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } S = null; UI = { tab: 'board' }; renderCreate(); },
};

function applyOutcome(o, actor) {
  const r = UI.run;
  if (o.ryo) r.mods.ryo = (r.mods.ryo || 0) + o.ryo;
  if (o.rep) r.mods.rep = (r.mods.rep || 0) + o.rep;
  if (o.firstStrike) r.mods.firstStrike = true;
  if (o.ambushed) r.mods.ambushed = true;
  if (o.reveal) r.mods.reveal = true;
  if (o.removeOne) r.mods.removeOne = true;
  if (o.hurt && actor) r.hpCarry[actor.id] = maxHpOf(actor) - o.hurt;
  if (o.chakra) for (const d of UI.deploy) { const c = charById(d.id); r.chCarry[d.id] = clamp((r.chCarry[d.id] ?? maxChOf(c)) - o.chakra, 0, maxChOf(c)); }
  if (o.bond) for (const a of UI.deploy) for (const b of UI.deploy) if (a.id < b.id) addBond(a.id, b.id, o.bond);
}

function grantXp(c, amount, p) {
  if (c.isJonin || c.dead) return;
  let x = amount;
  if (hasTrait(c, 'QuickStudy')) x = Math.round(x * 1.5);
  if (S.jonin.style === 'Demanding') x = Math.round(x * 1.3);
  p.xp += x; c.xp += x;
  while (c.xp >= xpNeeded(c)) {
    c.xp -= xpNeeded(c); c.level++; p.levels++;
    if (hasTrait(c, 'QuickStudy') && revealTraitQuiet(c, 'QuickStudy')) p.lines.push(`<b>Discovered: Quick Study</b> — learns everything twice as fast as expected.`);
    if (c.level >= 3 && hasTrait(c, 'LateBloomer') && revealTraitQuiet(c, 'LateBloomer')) p.lines.push('<b>Discovered: Late Bloomer</b> — suddenly growing in leaps.');
    if (c.level >= 4 && hasTrait(c, 'StageFright')) { c.traits = c.traits.filter((t) => t !== 'StageFright'); c.revealed = c.revealed.filter((t) => t !== 'StageFright'); p.lines.push('Overcame their <b>Stage Fright</b>.'); }
    const mult = c.level >= 3 && hasTrait(c, 'LateBloomer') ? 2 : 1;
    for (const s of STATS) c.stats[s] = Math.min(99, c.stats[s] + Math.round(c.growth[s] * (0.6 + rand() * 0.8) * mult));
    if (c.clan && !c.bloodline && (c.level >= 4 || (c.level === 3 && chance(0.5)))) {
      c.bloodline = true; c.techs.push(CLANS[c.clan].tech);
      p.lines.push(`<b class="gold">The ${c.clan} bloodline awakens: ${TECH[CLANS[c.clan].tech].name}!</b>`);
      journal(`${c.name} awakened the ${c.clan} bloodline.`);
    }
    const pool = [...SCHOOL_POOL[c.element], ...(SCHOOL_POOL[c.school] || []), ...(c.specialty ? SCHOOL_POOL[c.specialty] : []), ...SCHOOL_POOL[pick(['Medical', 'Sensory', 'Tools', 'Taijutsu', 'Genjutsu'])]].filter((t) => !c.techs.includes(t));
    const opts = shuffle([...new Set(pool)]).slice(0, 2);
    if (UI.debrief) UI.debrief.learn.push({ id: c.id, level: c.level, opts });
  }
}
function revealTraitQuiet(c, t) { if (c.revealed.includes(t)) return false; c.revealed.push(t); return true; }

function endWeek() {
  for (const c of living()) if (c.injured > 0) c.injured--;
  S.week++;
  rollBoard();
  UI = { tab: 'board' };
  save(); render();
}

// ---------- mission flow ----------
function startMissionBattle() {
  const r = UI.run; const m = r.mission;
  const keys = m.battles[r.battleIdx].slice();
  if (r.mods.removeOne && r.battleIdx === 0 && keys.length > 1) keys.splice(keys.findIndex((k) => !ENEMIES[k].boss), 1);
  const scale = RANK_SCALE[m.rank] * (1 + Math.max(0, S.week - 2) * 0.045);
  const enemies = keys.map((k) => enemyUnit(ENEMIES[k], scale));
  const allies = UI.deploy.filter((d) => { const c = charById(d.id); return !c.dead && !(r.out || []).includes(d.id); }).map((d) => allyUnit(charById(d.id), d.row, r.hpCarry[d.id], r.chCarry[d.id]));
  startBattle({ allies, enemies, mods: r.battleIdx === 0 ? r.mods : {}, title: m.name + (m.battles.length > 1 ? ` · Engagement ${r.battleIdx + 1}/${m.battles.length}` : ''), onEnd: missionBattleEnd });
}

function missionBattleEnd(res) {
  const r = UI.run; const m = r.mission;
  // accumulate records
  for (const u of B.units.filter((x) => x.side === 'ally')) {
    const rec = (r.rec[u.charId] = r.rec[u.charId] || { dmg: 0, kos: 0, heal: 0, revives: 0, combos: [], down: false });
    rec.dmg += u.rec.dmg; rec.kos += u.rec.kos; rec.heal += u.rec.heal; rec.revives += u.rec.revives; rec.combos.push(...u.rec.combos);
    if (u.down || u.dead) rec.down = true;
    r.hpCarry[u.charId] = u.hp; r.chCarry[u.charId] = u.ch;
  }
  const downed = B.units.filter((u) => u.side === 'ally' && u.down && !u.dead).map((u) => u.charId);
  r.out = [...new Set([...(r.out || []), ...downed])];
  const deadNow = B.units.filter((u) => u.side === 'ally' && u.dead).map((u) => u.charId);
  r.dead = [...new Set([...(r.dead || []), ...deadNow])];
  if (res === 'victory' && r.battleIdx < m.battles.length - 1 && B.units.some((u) => u.side === 'ally' && !u.down && !u.dead)) {
    r.battleIdx++;
    window.B = null;
    toast('The first engagement is won. No time to rest — push on.');
    startMissionBattle();
    return;
  }
  window.B = null;
  finishMission(res);
}

function finishMission(res) {
  const r = UI.run; const m = r.mission;
  const win = res === 'victory';
  const d = { title: '', text: '', outcomeClass: win ? 'good' : 'bad', ryo: 0, rep: 0, people: [], learn: [] };
  UI.debrief = d;
  if (win) { d.title = 'Mission complete'; d.text = `${m.client} is satisfied. ${m.name} goes in the books as a success.`; d.ryo = m.ryo + (r.mods.ryo || 0); d.rep = m.rep + (r.mods.rep || 0); }
  else if (res === 'withdraw') { d.title = 'Justified withdrawal'; d.text = 'You pulled the squad out. The client is unhappy; the Mission House notes that everyone came home.'; d.ryo = 0; d.rep = -1; }
  else { d.title = 'Mission failed'; d.text = 'The squad was overwhelmed. What happened next will be in the report for a long time.'; d.rep = -3; }
  S.ryo = Math.max(0, S.ryo + d.ryo); S.rep = Math.max(0, S.rep + d.rep);

  const deployed = UI.deploy.map((x) => charById(x.id));
  // outcome for downed characters
  for (const c of deployed) {
    const rec = r.rec[c.id] || { dmg: 0, kos: 0, heal: 0, revives: 0, combos: [], down: false };
    const p = { id: c.id, lines: [...(r.eventLines[c.id] || [])], xp: 0, levels: 0 };
    if (rec.kos) p.lines.push(`Took down ${rec.kos} enem${rec.kos > 1 ? 'ies' : 'y'}`);
    if (rec.dmg >= 30) p.lines.push(`Dealt ${Math.round(rec.dmg)} damage`);
    if (rec.heal >= 10) p.lines.push(`Restored ${Math.round(rec.heal)} HP to teammates`);
    if (rec.revives) p.lines.push(`<b>Pulled ${rec.revives} downed teammate${rec.revives > 1 ? 's' : ''} back up</b>`);
    for (const cb of [...new Set(rec.combos)]) p.lines.push(`Combination jutsu: <b>${cb}</b>`);
    c.record.kos += rec.kos; c.record.rescues += rec.revives; c.record.combos += rec.combos.length; c.record.missions++;
    let dies = (r.dead || []).includes(c.id);
    if (!dies && rec.down && res === 'defeat' && chance(c.isJonin ? 0.35 : 0.5)) dies = true;
    if (dies) {
      c.dead = true; c.diedWeek = S.week;
      p.lines.push(`<b class="bad">Did not come home.</b>`);
      S.fallen.push({ name: c.name, week: S.week, where: m.name });
      journal(`${c.name} fell during ${m.name}.`);
      for (const o of living()) addBond(c.id, o.id, 0);
    } else if (rec.down) {
      c.injured = (res === 'defeat' ? 3 : 2) + (S.jonin.style === 'Demanding' ? 1 : 0);
      p.lines.push(`Hospitalized for ${c.injured} weeks`);
    }
    if (!c.dead) {
      const mult = { D: 1, C: 1.4, B: 1.8 }[m.rank] * (r.genOnly ? 1.25 : 1) * (win ? 1 : 0.6);
      grantXp(c, Math.round((25 + rec.dmg / 3 + rec.kos * 8 + rec.heal / 2 + rec.revives * 15 + rec.combos.length * 10 + (r.eventLines[c.id] ? 10 : 0)) * mult), p);
    }
    d.people.push(p);
  }
  const alive = deployed.filter((c) => !c.dead);
  for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) addBond(alive[i].id, alive[j].id, win ? 4 : 2);
  if (S.jonin.dead) {
    S.over = { type: 'death', text: `${S.jonin.name} fell during ${m.name} in week ${S.week}. Without their Jonin, the squad is dissolved and reassigned.` };
    save(); render(); return;
  }
  if (S.genin.every((g) => g.dead)) journal('The squad is gone. Only the Jonin remains.');
  journal(`${win ? 'Completed' : res === 'withdraw' ? 'Withdrew from' : 'Failed'} ${m.rank}-rank: ${m.name}.`);
  UI.screen = 'debrief'; render();
}

// ---------- exam ----------
function startExam() {
  UI.exam = { round: 0, rec: {} };
  examBout();
}
function examBout() {
  const ex = UI.exam;
  const entrants = S.genin.filter((g) => !g.dead);
  const allies = entrants.map((g) => {
    const prevHp = ex.hp ? ex.hp[g.id] : undefined;
    const u = allyUnit(g, g.school === 'Taijutsu' ? 'front' : 'back', prevHp, ex.ch ? ex.ch[g.id] : undefined);
    return u;
  });
  if (!allies.some((u) => u.row === 'front')) allies[0].row = 'front';
  const roster = ex.round === 0 ? RIVALS_R1 : RIVALS_R2;
  const enemies = roster.map((r) => rivalUnit(r));
  startBattle({ allies, enemies, mods: {}, exam: true, title: ex.round === 0 ? 'Chunin Exam · Bout 1 vs Ashfall' : 'Chunin Exam · Final bout', onEnd: examBoutEnd });
}
function examBoutEnd(res) {
  const ex = UI.exam;
  ex.hp = {}; ex.ch = {};
  for (const u of B.units.filter((x) => x.side === 'ally')) {
    const rec = (ex.rec[u.charId] = ex.rec[u.charId] || { dmg: 0, kos: 0, heal: 0, revives: 0, combos: 0, rounds: 0 });
    rec.dmg += u.rec.dmg; rec.kos += u.rec.kos; rec.heal += u.rec.heal; rec.revives += u.rec.revives; rec.combos += u.rec.combos.length;
    if (!u.down) rec.rounds += 1;
    ex.hp[u.charId] = u.down ? Math.round(u.maxHp * 0.4) : Math.round(u.hp + (u.maxHp - u.hp) * 0.5);
    ex.ch[u.charId] = Math.round(u.ch + (u.maxCh - u.ch) * 0.5);
  }
  window.B = null;
  if (res === 'victory' && ex.round === 0) { ex.round = 1; ex.r1 = true; toast('Ashfall is beaten! Half-healed and on to the final.', 'good'); examBout(); return; }
  ex.won = res === 'victory' && ex.round === 1;
  if (ex.round === 0) ex.r1 = false;
  finishSeason();
}

function finishSeason() {
  const ex = UI.exam || { rec: {} };
  const lines = [];
  for (const g of S.genin.filter((x) => !x.dead)) {
    const rec = ex.rec[g.id] || { dmg: 0, kos: 0, heal: 0, revives: 0, combos: 0 };
    const judgment = rec.kos * 2 + rec.revives * 3 + rec.combos * 1.5 + rec.heal / 20 + rec.dmg / 60 + (ex.won ? 5 : ex.r1 ? 2.5 : 0);
    g.chunin = judgment >= 8.5;
    lines.push(`${g.given}: ${g.chunin ? 'promoted' : 'not this time'}`);
  }
  const promoted = S.genin.filter((g) => g.chunin).map((g) => g.given);
  const outcome = ex.won ? 'Your students won the finals outright.' : ex.r1 ? 'Your students beat Ashfall but fell in the final.' : S.genin.some((g) => !g.dead) ? 'Your students went out in the first bout.' : 'None of your students lived to see the exam.';
  S.over = { type: 'season', won: !!ex.won, text: `${outcome} ${promoted.length ? `The proctors promote ${promoted.join(', ')} to Chunin.` : 'No one is promoted this season.'}` };
  journal(S.over.text);
  save(); render();
}

// ---------- global click dispatch ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act] || (window.BACT && BACT[el.dataset.act]);
  if (fn) { e.preventDefault(); fn(el); }
});
window.addEventListener('DOMContentLoaded', () => { render(); });
