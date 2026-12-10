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
const SAVE_KEY = 'dawnVillageFirstLight.v2';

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

function makeGenin(element, usedFamilies, usedGiven, artSet) {
  let clanName = chance(0.35) ? pick(Object.keys(CLANS)) : null;
  if (clanName && usedFamilies.has(clanName)) clanName = null;
  let family; do { family = clanName || pick(FAMILY); } while (usedFamilies.has(family) && !clanName);
  usedFamilies.add(family);
  let given; do { given = pick(artSet.gender === 'f' ? NAMES_F : NAMES_M); } while (usedGiven.has(given)); usedGiven.add(given);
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
    id: 'g' + Math.floor(rand() * 1e9).toString(36), name: `${given} ${family}`, given, family, art: artSet.id, gender: artSet.gender, clan: clanName, isJonin: false,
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
  const sets = shuffle(ART_SETS);
  const genin = [0, 1, 2].map((i) => makeGenin(elems[i], fam, giv, sets[i]));
  // clan element bias
  for (const g of genin) if (g.clan && CLANS[g.clan].element && chance(0.6)) {
    const el = CLANS[g.clan].element;
    if (!genin.some((o) => o !== g && o.element === el)) { g.techs = g.techs.map((t) => t === ELEMENT_BASIC[g.element] ? ELEMENT_BASIC[el] : t); g.element = el; }
  }
  S = { v: 2, week: 1, ryo: 300, rep: 0, jonin, genin, bonds: {}, items: { pill: 2, bandage: 2, smoke: 1, tag: 0 }, board: [], combos: [], fallen: [], journal: [], over: null };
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
function bar(v, max, cls) { const p = max > 0 ? clamp((v / max) * 100, 0, 100) : 0; return `<div class="bar ${cls}"><i style="width:${p}%"></i><span>${Math.max(0, Math.round(v))} / ${max}</span></div>`; }
function elemChip(el) { return el ? `<span class="elem" style="--c:${ELEMENT_COLOR[el]}" title="${el}">${ELEMENT_GLYPH[el]}</span>` : ''; }
function portraitSrc(c, mood) {
  if (c.isJonin) return ART('jonin/p_neutral');
  const m = mood || (c.dead ? 'injured' : c.injured > 0 ? 'injured' : 'neutral');
  return ART(`genin/${c.art}/p_${m}`);
}
function portrait(c, mood, cls) { return `<div class="portrait ${cls || ''} ${c.dead ? 'dead' : ''}" style="--c:${ELEMENT_COLOR[c.element] || '#888'}"><img src="${portraitSrc(c, mood)}" alt="${esc(c.name)}"></div>`; }
function statusLine(c) {
  if (c.dead) return '<span class="tag dead">Fallen</span>';
  if (c.injured > 0) return `<span class="tag hurt">Hospital · ${c.injured} wk</span>`;
  if (c.chunin) return '<span class="tag gold">Chunin</span>';
  return '<span class="tag ok">Ready</span>';
}
function scene(bg, inner, cls) { return `<div class="scene ${cls || ''}" style="--bg:url('${ART('bg/' + bg)}')">${inner}</div>`; }

function header() {
  const weeksLeft = SEASON_WEEKS - S.week;
  return `<header class="topbar">
    <img class="logo-sm" src="${ART('ui/logo')}" alt="Village in the Dawn">
    <div class="cal" title="The Chunin Exam is held in week ${SEASON_WEEKS}">
      <div class="weeks">${Array.from({ length: SEASON_WEEKS }, (_, i) => `<i class="${i + 1 < S.week ? 'past' : i + 1 === S.week ? 'now' : ''} ${i + 1 === SEASON_WEEKS ? 'exam' : ''}"></i>`).join('')}</div>
      <span>Week ${S.week} of ${SEASON_WEEKS} · ${weeksLeft > 0 ? `${weeksLeft} until the Chunin Exam` : 'Exam week'}</span>
    </div>
    <div class="purse"><span title="Ryō"><img src="${ART('ui/coins')}" alt="">${S.ryo}</span><span title="Village reputation">★ ${S.rep}</span></div>
  </header>`;
}

// ---------- screens ----------
function render() {
  if (!S) return UI.screen === 'create' ? renderCreate() : renderTitle();
  if (S.over) return renderEnding();
  if (window.B) return renderBattle();
  if (UI.screen === 'reveal') return renderReveal();
  if (UI.screen === 'brief') return renderBrief();
  if (UI.screen === 'event') return renderEvent();
  if (UI.screen === 'debrief') return renderDebrief();
  if (UI.screen === 'exam') return renderExamIntro();
  renderHub();
}

function renderTitle() {
  const saved = load();
  const canContinue = saved && !saved.over && saved.v === 2;
  $app().innerHTML = scene('gate', `<div class="title-screen">
    <img class="logo" src="${ART('ui/logo')}" alt="Village in the Dawn">
    <div class="subtitle">First Light</div>
    <nav class="brush-menu">
      ${canContinue ? '<button data-act="continue">Continue</button>' : ''}
      <button data-act="toCreate" class="${canContinue ? '' : 'first'}">New Game</button>
    </nav>
    <p class="tagline">Ten weeks. Three new Genin. One Chunin Exam.</p>
  </div>`, 'full');
}

function renderCreate() {
  const f = UI.create || (UI.create = { name: '', element: 'Fire', school: 'Ninjutsu', specialty: 'Sensory', style: 'Protective' });
  const opt = (key, vals, labels) => vals.map((v) => `<button class="chip ${f[key] === v ? 'on' : ''}" data-act="setCreate" data-k="${key}" data-v="${v}">${labels ? labels[v] : v}</button>`).join('');
  const aff = ELEMENTS.map((e) => `<button class="affcard ${f.element === e ? 'on' : ''}" data-act="setCreate" data-k="element" data-v="${e}" style="--img:url('${ART('ui/aff-' + e.toLowerCase())}')"><span>${ELEMENT_GLYPH[e]} ${e}</span></button>`).join('');
  const disc = ['Ninjutsu', 'Taijutsu', 'Genjutsu'].map((d) => `<button class="disccard ${f.school === d ? 'on' : ''}" data-act="setCreate" data-k="school" data-v="${d}" style="--img:url('${ART('ui/disc-' + d.toLowerCase())}')"><span>${d}</span></button>`).join('');
  $app().innerHTML = scene('overlook', `<div class="creator">
    <div class="jonin-figure"><img src="${ART('jonin/front')}" alt="Your Jonin"></div>
    <div class="panel create">
      <div class="kicker">New Assignment</div>
      <h2>Your Jonin</h2>
      <p class="muted">The students are the stars. Keep this quick: who are you as a teacher and a fighter?</p>
      <label>Name <input id="jname" maxlength="24" value="${esc(f.name)}" placeholder="Asahi Kuroda"></label>
      <h4>Chakra nature</h4><div class="affs">${aff}</div>
      <h4>Discipline</h4><div class="discs">${disc}</div>
      <h4>Specialty</h4><div class="chips">${opt('specialty', ['Medical', 'Sensory', 'Tools'])}</div>
      <h4>Mentor style</h4><div class="chips">${opt('style', Object.keys(MENTOR_STYLES))}</div>
      <p class="hint">${MENTOR_STYLES[f.style]}</p>
      <div class="row"><button class="btn" data-act="title">Back</button><button class="btn gold" data-act="createGo">Receive your squad</button></div>
    </div>
  </div>`, 'full dim');
}

function renderReveal() {
  $app().innerHTML = scene('office', `<div class="reveal">
    <div class="kicker">Squad assignment</div>
    <h1>Your three Genin</h1>
    <p class="lede">No rerolls. Their Academy files only tell part of the story.</p>
    <div class="reveal-row">${S.genin.map((g) => `<div class="recruit">
      <img class="fullbody" src="${ART('genin/' + g.art + '/front')}" alt="${esc(g.name)}">
      <div class="nameplate"><h3>${esc(g.name)} ${elemChip(g.element)}</h3><small>${g.school}${g.specialty ? ' · ' + g.specialty : ''}${g.clan ? ' · ' + g.clan + ' clan' : ''}</small></div>
      <p class="note">“${esc(g.note)}”</p></div>`).join('')}</div>
    <button class="btn gold big" data-act="tab" data-v="board">To the village</button>
  </div>`, 'full dim');
}

function charCard(c, opts = {}) {
  const traitsKnown = c.revealed.map((t) => `<span class="tag ${TRAITS[t].good ? 'ok' : 'bad'}" title="${esc(TRAITS[t].desc)}">${TRAITS[t].name}</span>`).join('');
  const unknown = c.traits.length - c.revealed.length;
  const statsHtml = STATS.map((s) => `<div class="stat"><span>${STAT_SHORT[s]}</span><div class="sbar"><i style="width:${clamp(c.stats[s], 0, 100)}%"></i></div><b>${Math.round(c.stats[s])}</b></div>`).join('');
  const techs = c.techs.filter((t) => !['strike', 'kunai', 'guard'].includes(t)).map((t) => `<span class="tech-pill" title="${esc(TECH[t].desc || '')}"><img src="${ART('icons/' + t)}" alt="">${TECH[t].name}</span>`).join('');
  const xpBar = c.isJonin ? '' : `<div class="xp">Lv ${c.level} ${bar(c.xp, xpNeeded(c), 'xpb')}</div>`;
  return `<div class="card char ${c.dead ? 'is-dead' : ''}">
    <div class="char-head">${portrait(c, null, 'lg')}<div><h3>${esc(c.name)} ${elemChip(c.element)}</h3>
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

const HUB_TABS = [['board', 'Mission Board', 'cmd-missions'], ['squad', 'Squad', 'cmd-squad'], ['village', 'Village', 'cmd-village'], ['journal', 'Journal', 'cmd-travel']];
function renderHub() {
  const tab = UI.tab;
  let body = '';
  if (tab === 'board') body = renderBoard();
  if (tab === 'squad') body = renderSquad();
  if (tab === 'village') body = renderVillage();
  if (tab === 'journal') body = `<div class="panel silk"><h2>Field Journal</h2>${S.journal.map((j) => `<p class="jline"><b>Week ${j.week}</b> ${esc(j.t)}</p>`).join('')}</div>`;
  const bg = { board: 'office', squad: 'courtyard', village: 'overlook', journal: 'hall' }[tab] || 'overlook';
  const strip = living().map((c) => `<div class="mini ${c.injured > 0 ? 'hurt' : ''}" title="${esc(c.name)}">${portrait(c)}<small>${esc(c.isJonin ? 'Jonin' : c.given)}</small></div>`).join('');
  $app().innerHTML = scene(bg, `${header()}
  <div class="hub-wrap"><main class="hub">${body}</main></div>
  <nav class="terrace">
    <div class="squad-strip">${strip}</div>
    ${HUB_TABS.map(([k, l, ic]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}"><img src="${ART('ui/' + ic)}" alt=""><span>${l}</span></button>`).join('')}
  </nav>`, 'full hubscene');
}

function renderBoard() {
  if (S.week >= SEASON_WEEKS) {
    return `<div class="panel exam-call"><div class="kicker">Week ${SEASON_WEEKS}</div><h2>The Chunin Exam has arrived</h2><p>Ema slides a sealed envelope across the counter. “Your Genin are registered. Jonin wait in the stands.”</p><button class="btn gold big" data-act="toExam">Go to the arena</button></div>`;
  }
  const ready = living().filter((c) => c.injured <= 0);
  const cards = S.board.map((id, i) => {
    const m = MISSIONS.find((x) => x.id === id);
    const locked = (m.minRep || 0) > S.rep;
    return `<div class="notice rank-${m.rank} ${locked ? 'locked' : ''}" style="--tilt:${[-1.5, 1, -0.5, 1.5][i % 4]}deg">
      <div class="medal"><span>${m.rank}</span></div>
      <div class="nscene" style="background-image:url('${ART('bg/' + m.scene)}')"></div>
      <h3>${m.name}</h3>
      <div class="client">${esc(m.client)}</div>
      <p>${m.text}</p>
      <div class="meta"><span>${m.ryo} ryō</span><span>★ +${m.rep}</span><span>${m.battles.length > 1 ? 'Two fights' : 'One fight'}</span></div>
      ${locked ? `<div class="lock">Needs ★ ${m.minRep} reputation</div>` : `<button class="btn ink" data-act="brief" data-v="${m.id}" ${ready.length < 2 ? 'disabled' : ''}>Take this contract</button>`}
    </div>`;
  }).join('');
  const tip = S.week <= 2 ? `<p class="small"><b>How it works:</b> each week, take one contract <i>or</i> spend the week in the Village. In battle, move up to 3 tiles and then act. Rocks and trees give cover against ranged attacks. Hit an enemy with one element, then follow up with a different element from another shinobi to trigger a combination jutsu. Downed shinobi bleed out unless someone stabilizes them, and if your Jonin dies, the run ends.</p>` : '';
  return `<div class="board-frame">
    <div class="board-head"><h2>Mission Board</h2><p><b>Ema</b>, Mission House: “One contract a week, ${esc(S.jonin.name.split(' ')[0])}. Or spend the week in the village. The exam won't wait.”</p>${tip}</div>
    <div class="notices">${cards}</div>
    ${ready.length < 2 ? '<p class="warn">You need at least two healthy shinobi for a contract. Spend the week in the village.</p>' : ''}
  </div>`;
}

function renderSquad() {
  const people = allChars();
  const pairs = [];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) if (!people[i].dead && !people[j].dead) pairs.push([people[i], people[j]]);
  const bonds = pairs.map(([a, b]) => { const v = bond(a.id, b.id); return `<div class="bond">${portrait(a, null, 'xs')}${portrait(b, null, 'xs')}<span>${esc(a.isJonin ? 'You' : a.given)} & ${esc(b.given || b.name)}</span><div class="sbar bondbar"><i style="width:${v}%"></i></div><b>${Math.round(v)}</b></div>`; }).join('');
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
  const items = Object.entries(ITEMS).map(([k, it]) => `<div class="shop-row"><img src="${ART('icons/' + k)}" alt=""><span><b>${it.name}</b><small>${it.desc}</small></span><span class="have">×${S.items[k] || 0}</span><button class="btn small" data-act="buy" data-v="${k}" ${S.ryo < it.price ? 'disabled' : ''}>${it.price} ryō</button></div>`).join('');
  const memorial = S.fallen.length ? S.fallen.map((f) => `<p>${esc(f.name)} · week ${f.week} · ${esc(f.where)}</p>`).join('') : '<p class="muted">The stone is new. Keep it that way.</p>';
  const place = (bg, title, who, body) => `<div class="place"><div class="pimg" style="background-image:url('${ART('bg/' + bg)}')"></div><div class="pbody"><h3>${title} <small>${who}</small></h3>${body}</div></div>`;
  return `<div class="places">
    ${place('courtyard', 'Academy Practice Courts', 'Genta', `<p>“Sound judgment beats flashy jutsu. Give me a week and I'll show you what they're really made of.”</p><p class="small muted">Takes the week. Healthy Genin gain experience, and Genta may uncover a hidden trait.</p><button class="btn" data-act="train">Spend the week training</button>`)}
    ${place('hall', 'The Shared Pot', 'Chie', `<p>“Rank doesn't get you a bigger bowl here. Sit.”</p><p class="small muted">Takes the week, 60 ryō. Every bond grows, and hospital stays shorten by a week.</p><button class="btn" data-act="meal" ${S.ryo < 60 ? 'disabled' : ''}>Share a meal</button>`)}
    ${place('clinic', 'Village Hospital', 'Shiori', `<p>“I'll tell you honestly how long. Then I'll beat that estimate.”</p>${injured.length ? injured.map((c) => `<p class="small">${esc(c.name)}: ${c.injured} week${c.injured > 1 ? 's' : ''}</p>`).join('') : '<p class="small muted">No one is admitted.</p>'}<button class="btn" data-act="hospital" ${!injured.length || S.ryo < healCost ? 'disabled' : ''}>Intensive care (${healCost} ryō)</button><p class="small muted">Doesn't take the week.</p>`)}
    ${place('market', 'Tsukino Market', 'Ritsu, Stitch & Steel', `${items}<p class="small muted">Browsing doesn't take the week.</p>`)}
    ${place('forest', 'Memorial Stone', '', memorial)}
  </div>`;
}

// ---------- mission briefing ----------
function renderBrief() {
  const m = MISSIONS.find((x) => x.id === UI.mission);
  const sel = UI.sel;
  const cards = living().map((c) => {
    const avail = c.injured <= 0; const on = sel[c.id];
    return `<div class="deploy ${on ? 'on' : ''} ${avail ? '' : 'off'}">
      <button class="dimg" data-act="toggleSel" data-v="${c.id}" ${avail ? '' : 'disabled'}>${portrait(c, on ? 'focused' : null, 'lg')}</button>
      <b>${esc(c.isJonin ? c.name : c.given)}</b> ${elemChip(c.element)}
      <small>${c.isJonin ? 'Jonin' : `Genin Lv ${c.level}`} · HP ${maxHpOf(c)} · CH ${maxChOf(c)}</small>
      ${avail ? `<button class="chip ${on ? 'on' : ''}" data-act="toggleSel" data-v="${c.id}">${on ? 'Deployed' : 'Stay home'}</button>
      ${on ? `<button class="chip" data-act="toggleRow" data-v="${c.id}">${on === 'front' ? 'Starts in front' : 'Starts behind'}</button>` : ''}` : '<span class="tag hurt">In hospital</span>'}
    </div>`;
  }).join('');
  const n = Object.values(sel).filter(Boolean).length;
  const genins = Object.keys(sel).filter((k) => sel[k] && k !== 'jonin').length;
  $app().innerHTML = scene(m.scene, `${header()}<main class="hub"><div class="panel brief">
    <div class="medal big"><span>${m.rank}</span></div>
    <div class="kicker">Briefing · ${esc(m.client)}</div><h2>${m.name}</h2><p>${m.text}</p>
    <div class="meta"><span>Reward ${m.ryo} ryō · ★ ${m.rep}</span><span>${m.battles.length > 1 ? 'Two fights, no rest between' : 'One fight'}</span></div>
    <h4>Field cell (2 to 4)</h4>
    <p class="small muted">A Genin-only cell earns +25% experience. If your Jonin goes and falls, the campaign ends.</p>
    <div class="deploys">${cards}</div>
    <div class="row"><button class="btn" data-act="tab" data-v="board">Cancel</button><button class="btn gold" data-act="deploy" ${n < 2 || n > 4 ? 'disabled' : ''}>Deploy ${n}${genins === n ? ' (Genin only, +25% XP)' : ''}</button></div>
  </div></main>`, 'full dim');
}

// ---------- field event ----------
function renderEvent() {
  const ev = EVENTS[UI.event.id];
  const st = UI.event;
  let body = '';
  if (st.result) {
    const who = st.result.whoId ? charById(st.result.whoId) : null;
    body = `<div class="result ${st.result.ok ? 'good' : 'bad'}">${who ? portrait(who, st.result.ok ? 'happy' : 'injured', 'md') : ''}<p>${who ? `<b>${esc(who.name)}</b> ${st.result.ok ? 'succeeds' : 'falls short'}. ` : ''}${st.result.text}</p></div><button class="btn gold" data-act="eventDone">Continue to the engagement</button>`;
  } else if (st.option != null) {
    const o = ev.options[st.option];
    const team = UI.deploy.map((d) => charById(d.id));
    body = `<h4>Who handles it? <small>${o.stat}</small></h4>${team.map((c) => { const p = eventChance(c, o); return `<button class="btn wide actor" data-act="eventActor" data-v="${c.id}">${portrait(c, 'focused', 'sm')}<span>${esc(c.name)}</span><b>${o.stat} ${Math.round(c.stats[o.stat])}</b><em>${Math.round(p * 100)}%</em></button>`; }).join('')}<button class="btn small" data-act="eventBack">Back</button>`;
  } else {
    body = ev.options.map((o, i) => `<button class="btn wide" data-act="eventOpt" data-v="${i}">${o.label}${o.stat ? ` <small>${o.stat} check</small>` : ''}</button>`).join('');
  }
  $app().innerHTML = scene(EVENT_SCENE[UI.event.id] || 'road', `${header()}<main class="hub"><div class="panel event"><div class="kicker">Field decision</div><h2>${ev.title}</h2><p class="lede">${ev.text}</p>${body}</div></main>`, 'full');
}
function eventChance(c, o) { return clamp(0.5 + (c.stats[o.stat] - o.dc) / 40, 0.1, 0.95); }

// ---------- debrief ----------
function renderDebrief() {
  const d = UI.debrief;
  const pend = d.learn.find((l) => !l.done);
  const win = d.outcomeClass === 'good';
  const cards = d.people.map((p) => {
    const c = charById(p.id);
    const pose = c.dead ? '' : `<img class="pose" src="${c.isJonin ? ART('jonin/' + (win ? 'success' : 'failure')) : ART('genin/' + c.art + '/' + (win ? 'success' : 'failure'))}" alt="">`;
    return `<div class="deb ${c.dead ? 'is-dead' : ''}">${pose || portrait(c, 'injured', 'lg')}<div class="dtext"><h4>${esc(c.name)}</h4>
      ${p.lines.length ? `<ul>${p.lines.map((l) => `<li>${l}</li>`).join('')}</ul>` : '<p class="muted small">Kept their head down.</p>'}
      ${c.isJonin ? '' : `<div class="small">+${p.xp} XP ${p.levels ? `<b class="gold">· Level ${c.level}!</b>` : ''}</div>`}</div></div>`;
  }).join('');
  let modal = '';
  if (pend) {
    const c = charById(pend.id);
    modal = `<div class="modal"><div class="panel"><div class="learn-head">${portrait(c, 'happy', 'lg')}<div><div class="kicker">Breakthrough</div><h3>${esc(c.name)} reached level ${pend.level}</h3><p class="muted">Choose what ${esc(c.given)} learns:</p></div></div>
      ${pend.opts.map((t) => `<button class="btn wide learn" data-act="learn" data-v="${t}"><img src="${ART('icons/' + t)}" alt=""><span><b>${TECH[t].name}</b> ${elemChip(TECH[t].element)}<small>${TECH[t].school} · ${TECH[t].cost} chakra</small><br><span class="small">${TECH[t].desc}</span></span></button>`).join('')}
      ${pend.opts.length === 0 ? '<button class="btn" data-act="learn" data-v="">Continue</button>' : ''}</div></div>`;
  }
  $app().innerHTML = scene('hall', `${header()}<main class="hub"><div class="panel debrief">
    <div class="kicker">Mission report</div>
    <h2 class="${d.outcomeClass}">${d.title}</h2><p>${d.text}</p>
    <div class="meta">${d.ryo ? `<span>${d.ryo > 0 ? '+' : ''}${d.ryo} ryō</span>` : ''}${d.rep ? `<span>★ ${d.rep > 0 ? '+' : ''}${d.rep}</span>` : ''}</div>
    <div class="debs">${cards}</div>
    <button class="btn gold" data-act="debriefDone" ${pend ? 'disabled' : ''}>File the report</button>
  </div></main>${modal}`, 'full dim');
}

// ---------- exam ----------
function renderExamIntro() {
  const entrants = S.genin.filter((g) => !g.dead);
  $app().innerHTML = scene('dojo', `${header()}<main class="hub"><div class="panel exam-call">
    <div class="kicker">Chunin Exam · Finals</div>
    <h2>The arena at Ashfall Pass</h2>
    <div class="reveal-row small">${entrants.map((g) => `<div class="recruit sm"><img class="fullbody" src="${ART('genin/' + g.art + '/front')}" alt=""><div class="nameplate"><h3>${esc(g.name)}</h3></div></div>`).join('')}</div>
    <p>The Jonin watch from the stands. Two bouts: the Ashfall squad, then the winners of the other bracket. Proctors stop any fight before it turns lethal, but nobody is going easy.</p>
    <p class="small muted">Promotion is a judgment, not a trophy. Proctors watch for knockouts, rescues, teamwork and results.</p>
    ${entrants.length ? '<button class="btn gold big" data-act="examStart">Enter the arena</button>' : '<button class="btn gold" data-act="finish">See how the season ends</button>'}
  </div></main>`, 'full dim');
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
  const poses = genin.map((g) => g.dead ? `<div class="epose fallen">${portrait(g, 'injured', 'lg')}<small>${esc(g.given)}</small></div>` : `<div class="epose"><img src="${ART('genin/' + g.art + '/' + (g.chunin ? 'success' : 'failure'))}" alt=""><small>${esc(g.given)}${g.chunin ? ' · Chunin' : ''}</small></div>`).join('');
  $app().innerHTML = scene(o.type === 'death' ? 'forest' : 'gate', `<div class="ending">
    <div class="kicker">${o.type === 'death' ? 'Game over' : 'End of the season'}</div>
    <h1>${o.type === 'death' ? 'The Jonin has fallen' : 'First Light'}</h1>
    <p class="lede">${esc(o.text)}</p>
    ${o.type !== 'death' ? `<div class="grade">Season grade <b>${grade}</b></div>` : ''}
    <div class="eposes">${poses}</div>
    <div class="meta center"><span>★ ${S.rep} reputation</span><span>${promoted} promoted</span><span>${fallen} fallen</span><span>${S.combos.length} combination jutsu</span></div>
    <div class="panel epis">${genin.map((g) => `<p>${epilogue(g)}</p>`).join('')}</div>
    <div class="row center"><button class="btn gold big" data-act="restart">Start a new squad</button></div>
  </div>`, 'full dim');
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
  createGo() { const f = UI.create; f.name = (document.getElementById('jname').value || '').trim() || 'Asahi Kuroda'; newCampaign(f); UI = { tab: 'board', screen: 'reveal' }; render(); },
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
    UI.event.result = { ok, text: out.text, whoId: c.id };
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
  startBattle({ allies, enemies, map: m.map, mods: r.battleIdx === 0 ? r.mods : {}, title: m.name, sub: `${m.rank}-rank contract${m.battles.length > 1 ? ` · Fight ${r.battleIdx + 1} of ${m.battles.length}` : ''}`, onEnd: missionBattleEnd });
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
  if (!allies.some((u) => u.pref === 'front') && allies[0]) allies[0].pref = 'front';
  if (!ex.rivals) ex.rivals = makeRivals();
  const enemies = ex.rivals[ex.round].map((r) => rivalUnit(r));
  startBattle({ allies, enemies, map: ex.round === 0 ? 'courtyard' : 'dojo', mods: {}, exam: true, title: ex.round === 0 ? 'Bout 1 · The Ashfall squad' : 'Final bout', sub: 'Chunin Exam', onEnd: examBoutEnd });
}
function makeRivals() {
  const used = new Set(S.genin.map((g) => g.art));
  const free = shuffle(ART_SETS.filter((a) => !used.has(a.id)));
  const tpl = [
    [{ el: 'Earth', school: 'Taijutsu', hp: 80, st: [52, 40, 44, 38, 50], techs: ['strike', 'driving', 'rockfall', 'ironStance'] }, { el: 'Wind', ranged: true, hp: 64, st: [30, 54, 52, 46, 40], techs: ['kunai', 'galeBlade', 'galeShove'] }, { el: 'Lightning', ranged: true, hp: 60, st: [34, 50, 50, 52, 42], techs: ['kunai', 'spark', 'chainBolt', 'falseSound'] }],
    [{ el: 'Water', hp: 96, st: [50, 56, 58, 50, 56], techs: ['strike', 'waterLash', 'dawnbreak', 'mend'] }, { el: 'Fire', hp: 104, st: [60, 44, 54, 44, 52], techs: ['driving', 'ember', 'flameArc', 'strike'] }, { el: 'Wind', ranged: true, hidden: true, hp: 70, st: [36, 62, 60, 60, 54], techs: ['kunai', 'galeBlade', 'dreadVeil', 'needle'] }],
  ];
  const fam = ['Seto', 'Mabuchi', 'Hayame', 'Kurogane', 'Tatsuo', 'Nene'];
  let i = 0;
  return tpl.map((bout) => bout.map((t) => {
    const art = free[i % free.length]; const given = pick(art.gender === 'f' ? NAMES_F : NAMES_M); const fn = fam[i]; i++;
    const [Strength, Agility, Control, Perception, Resolve] = t.st;
    return { name: `${given} ${fn}`, art: art.id, element: t.el, ranged: t.ranged, hidden: t.hidden, hp: t.hp, stats: { Strength, Agility, Control, Perception, Resolve, Vitality: 50, Chakra: 50 }, techs: t.techs };
  }));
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
