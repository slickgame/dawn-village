'use strict';
// Dawn Village: First Light — tile-grid tactical combat.
// A 4-column battlefield painted onto the mission's scene. Move, then act.
// Elemental hits Prime a target; a different element from another shinobi completes a Combination Jutsu.

window.B = null;
let uidSeq = 1;
const COLS = 4, ROWS = 7;
const VB_W = 1600, VB_H = 900, Y0 = 290, Y1 = 880, WT = 900, WB = 1500, CX = 800;

function baseUnit(o) {
  return Object.assign({ uid: 'u' + uidSeq++, st: {}, down: false, dead: false, bleed: 0, move: 3, rec: { dmg: 0, kos: 0, heal: 0, revives: 0, combos: [] }, secondWind: false, pos: { c: 0, r: 0 } }, o);
}
function allyUnit(c, row, hp, ch) {
  const maxHp = maxHpOf(c), maxCh = maxChOf(c);
  return baseUnit({ side: 'ally', charId: c.id, name: c.isJonin ? c.name.split(' ')[0] : c.given, full: c.name, pref: row, maxHp, maxCh, hp: hp != null ? clamp(hp, 1, maxHp) : maxHp, ch: ch != null ? clamp(ch, 0, maxCh) : maxCh, stats: c.stats, techs: c.techs.slice(), element: c.element, ref: c, isJonin: c.isJonin, move: c.stats.Agility >= 62 ? 4 : 3, art: c.isJonin ? 'jonin' : 'genin/' + c.art });
}
function enemyUnit(def, scale) {
  const stats = {}; for (const k in def.stats) stats[k] = Math.round(def.stats[k] * (0.85 + 0.15 * scale) + (scale - 1) * 12);
  const element = def.element ? pick(ELEMENTS) : null;
  const techs = def.techs.map((t) => (t === 'ELEM' ? ELEMENT_BASIC[element] : t));
  const hp = Math.round(def.hp * 1.3 * scale);
  return baseUnit({ side: 'enemy', name: def.name, maxHp: hp, hp, maxCh: 99, ch: 99, stats, techs: [...new Set(techs)], element, boss: def.boss, ranged: def.ranged, move: def.move || 3, art: 'enemies/' + def.art, tint: def.tint, st: def.hidden ? { hidden: 99 } : {} });
}
function rivalUnit(r) {
  const lv = S.genin.filter((g) => !g.dead).reduce((a, g) => a + g.level, 0) / Math.max(1, S.genin.filter((g) => !g.dead).length);
  const stats = {}; for (const k in r.stats) stats[k] = r.stats[k] + Math.round((lv - 1) * 2);
  const hp = Math.round(r.hp * 0.95 + (lv - 1) * 4);
  return baseUnit({ side: 'enemy', name: r.name, maxHp: hp, hp, maxCh: 80, ch: 80, stats, techs: r.techs, element: r.element, rival: true, ranged: r.ranged, move: 3, art: 'genin/' + r.art, st: r.hidden ? { hidden: 99 } : {} });
}

// ---------- queries ----------
const allies = () => B.units.filter((u) => u.side === 'ally');
const enemies = () => B.units.filter((u) => u.side === 'enemy' && !u.dead);
const standing = (side) => B.units.filter((u) => u.side === side && !u.dead && !u.down);
const unit = (uid) => B.units.find((u) => u.uid === uid);
const foes = (u) => standing(u.side === 'ally' ? 'enemy' : 'ally');
const friends = (u) => standing(u.side);
const key = (c, r) => c + ',' + r;
const inBounds = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
const dist = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r));
const occupant = (c, r) => B.units.find((u) => !u.dead && u.pos.c === c && u.pos.r === r);
const blocked = (c, r) => ['rock', 'tree'].includes(B.terrain[key(c, r)]);
const visible = (viewer, u) => !(u.st.hidden && u.side !== viewer.side);

function blog(t, cls) { if (!B) return; B.log.unshift({ t, cls: cls || '' }); B.log = B.log.slice(0, 60); }

// ---------- setup ----------
function layoutTerrain(map) {
  const t = {};
  const cells = []; for (let r = 2; r <= 4; r++) for (let c = 0; c < COLS; c++) cells.push([c, r]);
  const sh = shuffle(cells);
  const nObs = map === 'dojo' || map === 'courtyard' ? 0 : ri(2, 3);
  const obs = map === 'woods' || map === 'forest' ? 'tree' : 'rock';
  let placed = 0;
  for (const [c, r] of sh) {
    if (placed >= nObs) break;
    if (Object.keys(t).some((k) => { const [a, b] = k.split(',').map(Number); return b === r && Math.abs(a - c) <= 1; })) continue;
    let kind = placed === 0 ? obs : pick(['rock', 'tree']);
    if (kind === 'tree' && (c === 1 || c === 2)) kind = 'rock';
    t[key(c, r)] = kind; placed++;
  }
  if (map === 'river' || map === 'marsh') { let w = 0; for (const [c, r] of sh) { if (w >= 3) break; if (!t[key(c, r)]) { t[key(c, r)] = 'water'; w++; } } }
  return t;
}

function place(list, rows) {
  const free = [];
  for (const r of rows) for (const c of [1, 2, 0, 3]) free.push({ c, r });
  for (const u of list) {
    const ok = (p) => !occupant(p.c, p.r) && !blocked(p.c, p.r);
    const colFree = (p) => !B.units.some((o) => o !== u && o.pos.c === p.c && Math.abs(o.pos.r - p.r) <= 1 && (o.pos.r < 3) === (p.r < 3));
    const spot = free.find((p) => ok(p) && colFree(p)) || free.find(ok);
    if (spot) u.pos = { ...spot };
  }
}

function startBattle(cfg) {
  window.B = { units: [], terrain: layoutTerrain(cfg.map), map: cfg.map || 'road', round: 0, order: [], idx: -1, log: [], mods: cfg.mods || {}, exam: !!cfg.exam, title: cfg.title, sub: cfg.sub || '', onEnd: cfg.onEnd, sel: null, busy: false, ended: null, pose: {}, floats: [], moved: false };
  for (const u of [...cfg.allies, ...cfg.enemies]) u.pos = { c: -9, r: -9 };
  B.units = [...cfg.allies, ...cfg.enemies];
  const front = cfg.allies.filter((u) => u.pref === 'front'), back = cfg.allies.filter((u) => u.pref !== 'front');
  place(front, [5, 6]); place(back, [6, 5]);
  const melee = cfg.enemies.filter((u) => !u.ranged), ranged = cfg.enemies.filter((u) => u.ranged);
  place(melee, [1, 0]); place(ranged, [0, 1]);
  const style = S.jonin.style;
  if (B.mods.reveal) for (const e of enemies()) delete e.st.hidden;
  for (const a of allies()) {
    if (hasTrait(a.ref, 'NaturalSensor') && enemies().some((e) => e.st.hidden)) { revealTrait(a.ref, 'NaturalSensor', 'They felt the hidden enemy before anyone saw it.'); for (const e of enemies()) if (e.st.hidden) { delete e.st.hidden; blog(`${a.name} senses ${e.name}!`, 'good'); } }
    if (style === 'Protective' && a.pos.r === 5 && !a.isJonin) a.st.guard = 1;
  }
  if (B.mods.firstStrike) blog('Your squad has the initiative.', 'good');
  if (B.mods.ambushed) blog('Ambush! The enemy moves first.', 'bad');
  if (enemies().some((e) => e.st.hidden)) blog('You feel chakra being suppressed nearby. Something is Hidden.', 'bad');
  blog(`${B.title}`, 'sys');
  nextRound();
}

function nextRound() {
  B.round++;
  for (const u of B.units) if (u.st.primed && u.st.primed.until < B.round) delete u.st.primed;
  for (const e of enemies().filter((x) => x.st.hidden)) {
    for (const a of standing('ally')) if (dist(a.pos, e.pos) <= 3 && chance(a.stats.Perception / 120)) { delete e.st.hidden; blog(`${a.name} spots ${e.name}!`, 'good'); break; }
  }
  const keyed = B.units.filter((u) => !u.dead && !u.down).map((u) => {
    let k = u.stats.Agility + ri(0, 22);
    if (u.st.slow) { k -= 45; u.st.slow = 0; }
    if (B.round === 1) {
      if (B.mods.firstStrike && u.side === 'ally') k += 200;
      if (B.mods.ambushed && u.side === 'enemy') k += 200;
      if (u.ref && hasTrait(u.ref, 'SlowStarter')) { k -= 300; revealTrait(u.ref, 'SlowStarter', 'Always a beat behind at the start of a fight.'); }
    }
    return [k, u.uid];
  });
  B.order = keyed.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  B.idx = -1;
  if (B.round > 1) blog(`Round ${B.round}`, 'sys');
  advance();
}

function endRoundEffects() {
  for (const a of allies()) {
    if (a.down && !a.dead && !B.exam) {
      a.bleed--;
      if (a.bleed <= 0) { a.dead = true; blog(`${a.name} has bled out.`, 'bad'); }
      else blog(`${a.name} is bleeding out: ${a.bleed} round${a.bleed > 1 ? 's' : ''} left.`, 'bad');
    }
  }
}

function checkEnd() {
  if (B.ended) return true;
  if (!enemies().length) { endBattle('victory'); return true; }
  if (!standing('ally').length) { endBattle('defeat'); return true; }
  if (!B.exam && allies().some((u) => u.isJonin && u.dead)) { endBattle('defeat'); return true; }
  return false;
}

function endBattle(res) {
  B.ended = res; B.sel = null;
  blog(res === 'victory' ? 'Victory!' : res === 'withdraw' ? 'The squad withdraws.' : 'Defeat…', res === 'victory' ? 'good' : 'bad');
  renderBattle();
}

function advance() {
  if (checkEnd()) return;
  B.idx++;
  if (B.idx >= B.order.length) { endRoundEffects(); if (checkEnd()) return; nextRound(); return; }
  const u = unit(B.order[B.idx]);
  if (!u || u.dead || u.down) return advance();
  B.actor = u.uid; B.sel = null; B.moved = false; B.prevPos = { ...u.pos };
  const st = u.st;
  if (st.guard) st.guard = 0;
  for (const k of ['armor', 'evasion', 'blind', 'mark', 'defDown']) if (st[k]) st[k]--;
  if (u.side === 'ally' && st.hidden) st.hidden--;
  if (st.burn) {
    const d = Math.max(3, Math.round(u.maxHp * 0.06)); st.burn--;
    blog(`${u.name} burns for ${d}.`, 'bad'); damage(u, d, null);
    if (u.down || u.dead) { renderBattle(); return later(advance); }
  }
  if (st.stun) { st.stun = 0; blog(`${u.name} is stunned and loses the turn.`, 'bad'); float(u, 'Stunned', 'fx'); renderBattle(); return later(advance); }
  if (u.side === 'enemy') { renderBattle(); return later(() => enemyAct(u), 380); }
  const p = u.ref.personality;
  if (p === 'Reckless' && chance(0.15)) {
    const opts = u.techs.filter((id) => TECH[id].power && TECH[id].target === 'enemy' && cost(u, TECH[id]) <= u.ch).sort((a, b) => TECH[b].power - TECH[a].power);
    for (const id of opts) { const tg = targetsFor(u, id); if (tg.length) { blog(`${u.name} charges in on instinct!`, 'imp'); renderBattle(); return later(() => execute(u, id, pick(tg))); } }
  }
  if (p === 'Cautious' && u.hp < u.maxHp * 0.35 && chance(0.4)) { blog(`${u.name} hesitates and raises a guard.`, 'imp'); renderBattle(); return later(() => execute(u, 'guard', null)); }
  renderBattle();
}
function later(fn, ms) { B.busy = true; setTimeout(() => { if (!B) return; B.busy = false; fn(); }, window.FAST ? 0 : (ms ?? 650)); }
function cost(u, t) { let c = t.cost || 0; if (u.ref && hasTrait(u.ref, 'FineChakra')) c = Math.ceil(c * 0.7); return c; }
function setPose(u, pose, ms) { B.pose[u.uid] = { pose, until: Date.now() + (ms ?? 700) }; }
function float(u, text, cls) { B.floats.push({ uid: u.uid, text, cls, t: Date.now() }); B.floats = B.floats.filter((f) => Date.now() - f.t < 1400); }

// ---------- movement ----------
function reachable(u) {
  const out = new Map(); const q = [[u.pos.c, u.pos.r, 0]]; const seen = new Map([[key(u.pos.c, u.pos.r), 0]]);
  while (q.length) {
    const [c, r, d] = q.shift();
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = c + dc, nr = r + dr; if (!inBounds(nc, nr) || blocked(nc, nr)) continue;
      const occ = occupant(nc, nr);
      if (occ && occ.side !== u.side) continue;
      const nd = d + (B.terrain[key(nc, nr)] === 'water' ? 2 : 1);
      if (nd > u.move) continue;
      const k = key(nc, nr); if (seen.has(k) && seen.get(k) <= nd) continue;
      seen.set(k, nd); q.push([nc, nr, nd]);
      if (!occ) out.set(k, { c: nc, r: nr });
    }
  }
  return [...out.values()];
}

// ---------- targeting ----------
function targetsFor(u, id, from) {
  const t = TECH[id]; const pos = from || u.pos; const reach = techReach(id);
  if (t.target === 'enemy') return foes(u).filter((e) => (visible(u, e) || t.ignoresHidden) && dist(pos, e.pos) <= reach);
  if (t.target === 'ally') return friends(u).filter((a) => dist(pos, a.pos) <= reach);
  if (t.target === 'downAlly') return B.units.filter((x) => x.side === u.side && x.down && !x.dead && dist(pos, x.pos) <= reach);
  if (t.target === 'area') { const out = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (dist(pos, { c, r }) <= reach && !blocked(c, r)) out.push({ tile: { c, r } }); return out; }
  return [];
}
const plus = (p) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ c: p.c + a, r: p.r + b })).filter((q) => inBounds(q.c, q.r));
function affected(u, id, target) {
  const t = TECH[id];
  if (t.target === 'area') { const tiles = plus(target.tile); return foes(u).filter((e) => tiles.some((q) => q.c === e.pos.c && q.r === e.pos.r)); }
  if (t.target === 'allEnemies') { const rad = RADIUS[id] ?? 99; return foes(u).filter((e) => dist(u.pos, e.pos) <= rad); }
  if (t.target === 'allAllies') { const rad = RADIUS[id] ?? 99; return friends(u).filter((a) => dist(u.pos, a.pos) <= rad); }
  if (t.target === 'self') return [u];
  return [target];
}
function coverBetween(a, d) {
  if (dist(a.pos, d.pos) <= 1) return false;
  const dc = Math.sign(a.pos.c - d.pos.c), dr = Math.sign(a.pos.r - d.pos.r);
  return blocked(d.pos.c + dc, d.pos.r + dr);
}

function comboFor(actor, t, target) {
  const p = target && target.st && target.st.primed;
  if (!t.element || !p || p.el === t.element || p.by === actor.uid || p.side !== actor.side) return null;
  const k = comboKey(p.el, t.element);
  return COMBOS[k] ? { key: k, ...COMBOS[k], partner: p.by } : null;
}

// ---------- resolution ----------
function execute(actor, id, target) {
  const t = TECH[id];
  B.sel = null;
  const c = cost(actor, t);
  actor.ch -= c;
  if (c > 0 && actor.ref && hasTrait(actor.ref, 'FineChakra') && t.cost > 0) revealTrait(actor.ref, 'FineChakra', 'Their jutsu cost noticeably less chakra.');
  blog(`${actor.name} uses ${t.name}.`, actor.side === 'ally' ? 'ally' : 'enemy');
  setPose(actor, t.power && (t.melee || t.school === 'Tools' || t.school === 'Basic') ? 'attack' : 'sign', 800);
  if (t.selfDmg) damage(actor, Math.round(actor.maxHp * t.selfDmg), null, true);
  const list = affected(actor, id, target);
  if (id === 'guard' || id === 'ironStance') { actor.st.guard = 1; if (S.jonin.style === 'Patient' && actor.side === 'ally' && !actor.isJonin) actor.ch = Math.min(actor.maxCh, actor.ch + 8); }
  for (const tg of list) {
    if (t.power) attack(actor, t, tg, list.length > 1 || t.target === 'area');
    if (t.heal) heal(actor, tg, t);
    if (t.target === 'downAlly') revive(actor, tg, 0.3);
    if (t.fx && !t.power) applyFx(actor, t, tg);
  }
  if (t.chain && list[0]) for (const o of foes(actor).filter((e) => e !== list[0] && dist(e.pos, list[0].pos) <= 2)) { blog(`The bolt arcs to ${o.name}.`, 'fx'); attack(actor, { ...t, power: Math.round(t.power * 0.6), chain: false }, o, true); }
  if (actor.st.hidden && t.power && actor.side === 'enemy') { delete actor.st.hidden; blog(`${actor.name} is revealed!`, 'good'); }
  if (actor.st.hidden && t.power && actor.side === 'ally') actor.st.hidden = 0;
  finishTurn();
}
function finishTurn() { renderBattle(); later(advance, 650); }

function hitChance(a, t, d, area) {
  let h = 84 + (a.stats.Perception - d.stats.Agility) * 0.35 + (area ? 8 : 0);
  if (a.st.blind) h -= 30;
  if (d.st.evasion) h -= 25;
  if (d.ref && d.ref.personality === 'Cautious') h -= 8;
  if (B.exam && a.ref && hasTrait(a.ref, 'StageFright')) h -= 15;
  if (!area && coverBetween(a, d)) h -= 30;
  return clamp(h, 25, 97);
}

function attack(a, t, d, area) {
  if (d.dead || d.down) return;
  const combo = comboFor(a, t, d);
  if (!combo && !chance(hitChance(a, t, d, area) / 100)) {
    blog(`${d.name} evades${!area && coverBetween(a, d) ? ' behind cover' : ''}.`, 'miss'); float(d, 'Miss', 'miss');
    if (B.exam && a.ref && hasTrait(a.ref, 'StageFright')) revealTrait(a.ref, 'StageFright', 'The crowd is getting to them.');
    return;
  }
  let dmg = t.power * (0.55 + (a.stats[t.stat] || 40) / 55) * (0.88 + rand() * 0.24);
  let crit = combo && combo.crit;
  if (!crit) crit = chance((5 + a.stats.Perception / 8 + (t.crit || 0)) / 100);
  if (crit) dmg *= 1.5;
  if (a.ref) {
    const p = a.ref.personality;
    if (p === 'Reckless') dmg *= 1.1;
    if (p === 'Proud' && a.hp > a.maxHp * 0.7) dmg *= 1.15;
    if (p === 'Loyal' && a.vengeance === d.uid) dmg *= 1.3;
    if (hasTrait(a.ref, 'WeaponProdigy') && t.school === 'Tools') { dmg *= 1.6; revealTrait(a.ref, 'WeaponProdigy', 'Every throw lands exactly where they meant it to.'); }
  }
  if (a.st.hidden && a.side === 'enemy') { dmg *= 1.5; blog('Ambush opening!', 'bad'); }
  if (combo) { const bnd = a.side === 'ally' ? bond(a.charId, unit(combo.partner)?.charId) : 30; dmg *= combo.mult * (1 + bnd / 250); }
  const dealt = damage(d, dmg, a, false, crit);
  if (combo) {
    const partner = unit(combo.partner);
    blog(`✦ ${combo.name}! ${partner ? partner.name + ' & ' : ''}${a.name} combine their jutsu.`, 'combo');
    float(d, combo.name, 'combo');
    delete d.st.primed;
    if (combo.fx && !d.dead) for (const k in combo.fx) setStatus(d, k, k === 'burn' ? 3 : combo.fx[k]);
    if (combo.splash) for (const o of foes(a).filter((x) => x !== d && dist(x.pos, d.pos) <= 2)) { damage(o, dealt * combo.splash, a); if (combo.fx && combo.fx.burn) setStatus(o, 'burn', 2); }
    if (a.side === 'ally') {
      a.rec.combos.push(combo.name);
      if (partner) { partner.rec.combos.push(combo.name); addBond(a.charId, partner.charId, 6); }
      if (!S.combos.includes(combo.key)) { S.combos.push(combo.key); toast(`New combination jutsu discovered: <b>${combo.name}</b>`, 'good'); journal(`Discovered ${combo.name} (${combo.key}).`); }
    }
    return;
  }
  if (t.fx) applyFx(a, t, d);
  if (t.element && !d.dead && !d.down) d.st.primed = { el: t.element, by: a.uid, side: a.side, until: B.round + 1 };
}

function push(a, d, n) {
  let dc = Math.sign(d.pos.c - a.pos.c), dr = Math.sign(d.pos.r - a.pos.r);
  if (!dc && !dr) dr = a.side === 'ally' ? -1 : 1;
  let moved = 0;
  for (let i = 0; i < n; i++) {
    const nc = d.pos.c + dc, nr = d.pos.r + dr;
    if (!inBounds(nc, nr) || blocked(nc, nr) || occupant(nc, nr)) { blog(`${d.name} slams into ${!inBounds(nc, nr) ? 'the edge of the field' : blocked(nc, nr) ? 'a ' + B.terrain[key(nc, nr)] : occupant(nc, nr).name}!`, 'good'); damage(d, 7, a); break; }
    d.pos = { c: nc, r: nr }; moved++;
  }
  if (moved) blog(`${d.name} is blown back ${moved} tile${moved > 1 ? 's' : ''}.`, 'good');
}

function applyFx(a, t, d) {
  for (const k in t.fx) {
    const v = t.fx[k];
    if (k === 'burn' || k === 'stun' || k === 'slow') { if (chance(v)) setStatus(d, k, k === 'burn' ? 3 : 1); }
    else if (k === 'genStun') {
      if (d.ref && d.ref.personality === 'Steady') { blog(`${d.name} doesn't flinch at the illusion.`, 'miss'); continue; }
      if (chance(clamp(0.75 + (a.stats.Control - d.stats.Resolve) / 80, 0.2, 0.9))) setStatus(d, 'stun', 1); else blog(`${d.name} sees through the illusion.`, 'miss');
    }
    else if (k === 'push') { if (!d.dead && !d.down) push(a, d, v); }
    else if (k === 'pulse') {
      foes(a).filter((e) => e.st.hidden).forEach((e) => { delete e.st.hidden; blog(`${e.name} detected!`, 'good'); });
      const weakest = foes(a).sort((x, y) => x.hp - y.hp)[0]; if (weakest) setStatus(weakest, 'mark', 3);
    }
    else if (k === 'mark') { if (d.st.hidden) { delete d.st.hidden; blog(`${d.name} is revealed!`, 'good'); } setStatus(d, 'mark', v); }
    else if (k === 'cleanse') { for (const s of ['burn', 'stun', 'slow', 'blind', 'mark', 'defDown']) delete d.st[s]; }
    else setStatus(d, k, v);
  }
}

const STATUS_LABEL = { guard: 'Guard', armor: 'Armor', evasion: 'Evasion', slow: 'Slow', stun: 'Stun', burn: 'Burn', blind: 'Blind', mark: 'Marked', defDown: 'Def down', hidden: 'Hidden' };
function setStatus(d, k, v) {
  if (d.dead) return;
  if (k === 'stun' && d.ref && hasTrait(d.ref, 'IronNerves')) { revealTrait(d.ref, 'IronNerves', 'They shrugged off a stun like it was nothing.'); blog(`${d.name} can't be stunned.`, 'good'); return; }
  d.st[k] = Math.max(d.st[k] || 0, v);
  blog(`${d.name}: ${STATUS_LABEL[k] || k}.`, 'fx');
  if (!['guard', 'armor', 'evasion', 'hidden'].includes(k)) float(d, STATUS_LABEL[k] || k, 'fx');
}

function damage(d, amount, src, selfInflicted, crit) {
  if (d.dead) return 0;
  let dmg = amount;
  if (d.st.mark) dmg *= 1.25;
  if (d.st.defDown) dmg *= 1.3;
  if (d.st.armor) dmg *= 0.65;
  if (d.st.guard) dmg *= 0.5;
  if (d.ref && hasTrait(d.ref, 'GlassBones')) dmg *= 1.2;
  dmg = Math.max(1, Math.round(dmg));
  d.hp -= dmg;
  if (src && src.side !== d.side && src.rec) src.rec.dmg += dmg;
  if (!selfInflicted) { blog(`${crit ? 'Critical! ' : ''}${d.name} takes ${dmg}.`, d.side === 'ally' ? 'hurt' : 'hit'); float(d, (crit ? 'Crit ' : '') + dmg, crit ? 'crit' : 'dmg'); setPose(d, 'hit', 600); }
  if (d.hp <= 0) {
    if (d.side === 'enemy') {
      d.hp = 0; d.dead = true; blog(`${d.name} is defeated.`, 'good');
      if (src && src.rec) src.rec.kos++;
    } else {
      if (d.ref && hasTrait(d.ref, 'SecondWind') && !d.secondWind) { d.secondWind = true; d.hp = 1; revealTrait(d.ref, 'SecondWind', 'They refused to go down.'); blog(`${d.name} refuses to fall!`, 'good'); return dmg; }
      if (d.ref && hasTrait(d.ref, 'GlassBones')) revealTrait(d.ref, 'GlassBones', 'They go down faster than they should.');
      d.hp = 0; d.down = true; delete d.st.primed;
      d.bleed = B.exam ? 99 : (S.jonin.style === 'Protective' ? 4 : 3);
      blog(B.exam ? `${d.name} is down. The proctor calls them out.` : `${d.name} is DOWN! Stabilize them within ${d.bleed} rounds.`, 'bad');
      if (src) for (const f of friends(d)) if (f.ref && f.ref.personality === 'Loyal' && bond(f.charId, d.charId) >= 25) { f.vengeance = src.uid; blog(`${f.name} glares at ${src.name}.`, 'imp'); }
    }
  }
  return dmg;
}

function heal(a, d, t) {
  if (d.dead || d.down) return;
  let h = t.heal * (0.6 + (a.stats.Control || 40) / 70);
  if (a.ref && a.ref.personality === 'Gentle') h *= 1.3;
  h = Math.round(Math.min(h, d.maxHp - d.hp));
  d.hp += h; if (a.rec) a.rec.heal += h;
  blog(`${d.name} recovers ${h} HP.`, 'heal'); float(d, '+' + h, 'heal');
}

function revive(a, d, frac) {
  if (!d.down || d.dead) return;
  d.down = false; d.bleed = 0; d.hp = Math.max(1, Math.round(d.maxHp * frac));
  blog(`${a.name} pulls ${d.name} back to their feet!`, 'heal'); float(d, 'Stabilized', 'heal');
  if (a.rec && a !== d) { a.rec.revives++; if (a.charId && d.charId) addBond(a.charId, d.charId, 10); }
}

// ---------- enemy AI ----------
function enemyAct(u) {
  if (B.ended) return;
  const usable = u.techs.filter((id) => TECH[id] && (TECH[id].cost || 0) <= u.ch);
  if (usable.includes('warcry') && B.round % 3 === 0 && friends(u).length > 1) return execute(u, 'warcry', null);
  if (usable.includes('mend')) { const hurt = friends(u).filter((f) => f.hp < f.maxHp * 0.5 && dist(f.pos, u.pos) <= 1); if (hurt.length) return execute(u, 'mend', hurt[0]); }
  const tiles = [{ ...u.pos }, ...reachable(u)];
  let best = null;
  for (const tile of tiles) {
    const adjFoes = foes(u).filter((a) => visible(u, a) && dist(tile, a.pos) <= 1).length;
    for (const id of usable) {
      const t = TECH[id]; if (!t.power) continue;
      let opts;
      if (t.target === 'area') opts = foes(u).filter((a) => visible(u, a) && dist(tile, a.pos) <= techReach(id)).map((a) => ({ tile: a.pos, unit: a }));
      else if (t.target === 'allEnemies') opts = foes(u).some((a) => dist(tile, a.pos) <= (RADIUS[id] ?? 1)) ? [{}] : [];
      else opts = targetsFor(u, id, tile).map((a) => ({ unit: a }));
      for (const o of opts) {
        const tg = o.unit;
        let score = t.power * (t.target === 'area' ? 1 + 0.6 * foes(u).filter((a) => o.tile && dist(a.pos, o.tile) <= 1 && a !== tg).length : 1);
        if (tg) { score *= 1 + (1 - tg.hp / tg.maxHp) * 0.6; if (tg.st.guard) score *= 0.7; if (tg.isJonin && !B.exam) score *= 0.85; }
        if (u.ranged && adjFoes) score *= 0.6;
        if (tile.c === u.pos.c && tile.r === u.pos.r) score *= 1.05;
        score *= 0.85 + rand() * 0.3;
        if (!best || score > best.score) best = { score, tile, id, target: t.target === 'area' ? { tile: o.tile } : tg };
      }
    }
  }
  if (best) {
    if (best.tile.c !== u.pos.c || best.tile.r !== u.pos.r) u.pos = { ...best.tile };
    return execute(u, best.id, best.target);
  }
  const vis = foes(u).filter((a) => visible(u, a));
  if (!vis.length) { blog(`${u.name} searches for a target.`, 'miss'); return finishTurn(); }
  const goal = vis.sort((a, b) => dist(a.pos, u.pos) - dist(b.pos, u.pos))[0];
  const step = tiles.sort((a, b) => dist(a, goal.pos) - dist(b, goal.pos) || Math.abs(a.c - goal.pos.c) - Math.abs(b.c - goal.pos.c))[0];
  if (step) u.pos = { ...step };
  blog(`${u.name} advances.`, 'enemy');
  finishTurn();
}

// ---------- player actions ----------
window.BACT = {
  bTile(el) {
    if (!B || B.busy || B.ended) return;
    const u = unit(B.actor); if (!u || u.side !== 'ally') return;
    const [c, r] = el.dataset.v.split(',').map(Number);
    if (B.sel) {
      const hit = selTargets(u).find((o) => (o.tile ? o.tile.c === c && o.tile.r === r : o.pos.c === c && o.pos.r === r));
      if (!hit) return;
      if (B.sel.kind === 'tech') return execute(u, B.sel.id, hit);
      return useItem(u, B.sel.id, hit);
    }
    if (B.moved) return;
    if (reachable(u).some((p) => p.c === c && p.r === r)) { u.pos = { c, r }; B.moved = true; renderBattle(); }
  },
  bTech(el) {
    if (B.busy || B.ended) return;
    const u = unit(B.actor); const id = el.dataset.v; const t = TECH[id];
    if (['enemy', 'ally', 'downAlly', 'area'].includes(t.target)) { B.sel = B.sel && B.sel.id === id ? null : { kind: 'tech', id }; renderBattle(); return; }
    execute(u, id, null);
  },
  bItem(el) {
    if (B.busy || B.ended) return;
    const k = el.dataset.v; const u = unit(B.actor);
    if (k === 'smoke') { S.items.smoke--; blog(`${u.name} throws a smoke bomb!`, 'good'); return endBattle('withdraw'); }
    B.sel = B.sel && B.sel.id === k ? null : { kind: 'item', id: k }; renderBattle();
  },
  bCancel() { B.sel = null; renderBattle(); },
  bUndo() { if (B.busy || !B.moved) return; const u = unit(B.actor); u.pos = { ...B.prevPos }; B.moved = false; B.sel = null; renderBattle(); },
  bWait() { if (B.busy || B.ended) return; const u = unit(B.actor); blog(`${u.name} holds position.`, 'ally'); finishTurn(); },
  bWithdraw() {
    if (B.busy || B.ended) return;
    const u = unit(B.actor);
    if (chance(withdrawChance() / 100)) { blog(`${u.name} calls the withdrawal. Everyone gets out, carrying the wounded.`, 'good'); return endBattle('withdraw'); }
    blog(`${u.name} calls the withdrawal, but the enemy cuts off the retreat!`, 'bad'); finishTurn();
  },
  bDone() { const cb = B.onEnd; const res = B.ended; cb(res); },
};
function withdrawChance() {
  const avg = (arr) => arr.reduce((s, x) => s + x.stats.Agility, 0) / Math.max(1, arr.length);
  return Math.round(clamp(0.45 + (avg(standing('ally')) - avg(enemies())) / 100, 0.25, 0.85) * 100);
}
const ITEM_REACH = { pill: 1, bandage: 1, tag: 3 };
function selTargets(u) {
  if (!B.sel) return [];
  if (B.sel.kind === 'tech') return targetsFor(u, B.sel.id);
  const k = B.sel.id, reach = ITEM_REACH[k];
  if (k === 'tag') return targetsFor(u, 'tagVolley').filter((o) => dist(u.pos, o.tile) <= reach);
  return B.units.filter((x) => x.side === 'ally' && !x.dead && dist(u.pos, x.pos) <= reach && (k === 'bandage' ? (x.down || x.hp < x.maxHp) : !x.down));
}
function useItem(u, k, tg) {
  S.items[k]--; B.sel = null; setPose(u, 'attack', 600);
  if (k === 'pill') { const g = Math.min(25, tg.maxCh - tg.ch); tg.ch += g; blog(`${tg.name} chews a soldier pill (+${g} CH).`, 'heal'); float(tg, '+' + g + ' CH', 'heal'); }
  if (k === 'bandage') { if (tg.down) revive(u, tg, 0.2); else { const h = Math.min(30, tg.maxHp - tg.hp); tg.hp += h; u.rec.heal += h; blog(`${u.name} bandages ${tg.name} (+${h} HP).`, 'heal'); float(tg, '+' + h, 'heal'); } }
  if (k === 'tag') { blog(`${u.name} hurls an explosive tag!`, 'ally'); const tiles = plus(tg.tile); for (const e of foes(u).filter((e) => tiles.some((q) => q.c === e.pos.c && q.r === e.pos.r))) damage(e, 26, u); }
  finishTurn();
}

// ---------- rendering ----------
function proj(c, r) {
  const t = r / ROWS; const tt = t * 0.85 + t * t * 0.15;
  const y = Y0 + (Y1 - Y0) * tt; const hw = (WT + (WB - WT) * t) / 2;
  return { x: CX - hw + (2 * hw) * c / COLS, y };
}
function tileCenter(c, r) { const a = proj(c, r), b = proj(c + 1, r), d = proj(c, r + 1), e = proj(c + 1, r + 1); return { x: (a.x + b.x + d.x + e.x) / 4, y: (a.y + d.y) / 2, w: ((b.x - a.x) + (e.x - d.x)) / 2, h: d.y - a.y }; }
const scaleAt = (r) => 0.6 + 0.4 * ((r + 0.5) / ROWS);
function spriteFor(u) {
  const p = B.pose[u.uid] && B.pose[u.uid].until > Date.now() ? B.pose[u.uid].pose : null;
  const pose = u.down ? 'down' : (p || 'idle');
  if (u.side === 'enemy') {
    if (u.rival) return ART(u.art + '/front');
    const map = { idle: 'idle', attack: 'attack', sign: 'jutsu', hit: 'hit', down: 'ko' };
    return ART(u.art + '/' + (map[pose] || 'idle'));
  }
  return ART(u.art + '/' + pose);
}
function unitSvg(u, actorUid) {
  const cen = tileCenter(u.pos.c, u.pos.r); const s = scaleAt(u.pos.r);
  const down = u.down;
  const h = (down ? 110 : 260) * s * (u.boss ? 1.12 : 1), w = h * (down ? 1.7 : 0.8);
  const footY = cen.y + cen.h * 0.22;
  const ring = u.uid === actorUid && !B.ended ? `<ellipse class="ring-now" cx="${cen.x}" cy="${footY}" rx="${cen.w * 0.36}" ry="${cen.h * 0.24}"/>` : '';
  const primed = u.st.primed ? `<ellipse class="ring-primed" cx="${cen.x}" cy="${footY}" rx="${cen.w * 0.42}" ry="${cen.h * 0.28}" style="stroke:${ELEMENT_COLOR[u.st.primed.el]}"/>` : '';
  const filt = u.tint ? ` filter="url(#tint${u.tint})"` : '';
  const op = u.side === 'ally' && u.st.hidden ? ' opacity="0.55"' : '';
  const ps = Math.max(s, 0.86); const hpw = 104 * ps, hpPct = clamp(u.hp / u.maxHp, 0, 1);
  const st = Object.keys(STATUS_LABEL).filter((k) => u.st[k] && k !== 'hidden').map((k) => STATUS_LABEL[k]).join(' · ');
  return `<g class="u ${u.side}">
    <ellipse cx="${cen.x}" cy="${footY}" rx="${cen.w * 0.3}" ry="${cen.h * 0.17}" fill="rgba(0,0,0,.4)"/>
    ${primed}${ring}
    <image href="${spriteFor(u)}" x="${cen.x - w / 2}" y="${footY - h + (down ? h * 0.2 : 4 * s)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${filt}${op}/>
    <g transform="translate(${cen.x - hpw / 2},${footY + 8 * s})">
      <rect class="plate" x="-6" y="-2" width="${hpw + 12}" height="${32 * ps + 6}" rx="4"/>
      <text class="uname ${u.side}" x="${hpw / 2}" y="${14 * ps + 1}" font-size="${16 * ps + 2}">${esc(u.side === "enemy" && !u.rival ? u.name.split(" ").slice(-1)[0] : u.name)}${u.down && !B.exam ? ` · bleeding ${u.bleed}` : ''}</text>
      <rect x="0" y="${20 * ps}" width="${hpw}" height="${8 * ps}" rx="2" fill="#1a0f14"/>
      <rect x="0" y="${20 * ps}" width="${hpw * hpPct}" height="${8 * ps}" rx="2" class="${u.side === 'ally' ? 'hpA' : 'hpE'}"/>
    </g>
    ${st ? `<text class="ust" x="${cen.x}" y="${footY + 56 * s}" font-size="${13 * s + 3}">${st}</text>` : ''}
  </g>`;
}
function floatsSvg() {
  const now = Date.now();
  B.floats = B.floats.filter((f) => now - f.t < 1300);
  return B.floats.map((f, i) => {
    const u = unit(f.uid); if (!u) return '';
    const cen = tileCenter(u.pos.c, u.pos.r); const s = scaleAt(u.pos.r);
    return `<text class="float ${f.cls}" x="${cen.x + ((i % 3) - 1) * 30}" y="${cen.y - 190 * s}" style="animation-delay:-${now - f.t}ms" font-size="${(f.cls === 'combo' ? 36 : 32) * s + 6}">${esc(f.text)}</text>`;
  }).join('');
}

function stageSvg() {
  const actor = unit(B.actor);
  const mine = actor && actor.side === 'ally' && !B.busy && !B.ended;
  const moveSet = mine && !B.moved && !B.sel ? new Set(reachable(actor).map((p) => key(p.c, p.r))) : new Set();
  const tgtSet = new Map();
  if (mine && B.sel) for (const o of selTargets(actor)) { const p = o.tile || o.pos; tgtSet.set(key(p.c, p.r), o.tile ? 'area' : o.side === 'ally' ? 'ally' : 'foe'); }
  let tiles = '', tags = '';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const a = proj(c, r), b = proj(c + 1, r), d = proj(c + 1, r + 1), e = proj(c, r + 1);
    const k = key(c, r);
    let cls = 'tile';
    if (moveSet.has(k)) cls += ' mv'; if (tgtSet.has(k)) cls += ' tg tg-' + tgtSet.get(k);
    const clickable = moveSet.has(k) || tgtSet.has(k);
    if (mine && B.sel && B.sel.kind === 'tech' && tgtSet.get(k) === 'foe') { const occ = occupant(c, r); const cb = occ && comboFor(actor, TECH[B.sel.id], occ); if (cb) tags += `<g class="combo-tag"><rect x="${(a.x + b.x) / 2 - 90}" y="${a.y - 4}" width="180" height="34" rx="6"/><text x="${(a.x + b.x) / 2}" y="${a.y + 20}">✦ ${S.combos.includes(cb.key) ? cb.name : 'Combo?'}</text></g>`; }
    tiles += `<polygon class="${cls}" points="${a.x},${a.y} ${b.x},${b.y} ${d.x},${d.y} ${e.x},${e.y}" ${clickable ? `data-act="bTile" data-v="${k}"` : ''}/>`;
  }
  const things = Object.entries(B.terrain).map(([k, kind]) => { const [c, r] = k.split(',').map(Number); return { r, c, kind }; });
  const drawables = [...things.map((t) => ({ r: t.r, z: t.kind === 'water' ? -1 : 0, html: terrainSvg(t) })), ...B.units.filter((u) => !u.dead && (u.side === 'ally' || !u.st.hidden)).map((u) => ({ r: u.pos.r, z: 1, html: unitSvg(u, B.actor) }))];
  drawables.sort((a, b) => (a.z === -1 ? -1 : 0) - (b.z === -1 ? -1 : 0) || a.r - b.r || a.z - b.z);
  const bg = ART('bg/' + (B.map || 'road'));
  return `<svg class="stage-svg" viewBox="0 150 ${VB_W} ${VB_H - 150}" preserveAspectRatio="xMidYMid meet">
    <defs><filter id="tint1"><feColorMatrix type="hueRotate" values="200"/></filter><filter id="tint2"><feColorMatrix type="hueRotate" values="70"/></filter>
    <linearGradient id="vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0816" stop-opacity=".6"/><stop offset=".3" stop-color="#0b0816" stop-opacity="0"/><stop offset="1" stop-color="#0b0816" stop-opacity=".3"/></linearGradient></defs>
    <image href="${bg}" x="0" y="0" width="${VB_W}" height="${VB_H}" preserveAspectRatio="xMidYMid slice"/>
    <rect width="${VB_W}" height="${VB_H}" fill="url(#vig)"/>
    <g class="grid ${B.sel ? 'targeting' : ''}">${tiles}</g>
    ${drawables.map((d) => d.html).join('')}
    ${tags}
    ${floatsSvg()}
  </svg>`;
}
function terrainSvg(t) {
  const cen = tileCenter(t.c, t.r); const s = scaleAt(t.r);
  if (t.kind === 'water') return `<image href="${ART('terrain/water')}" x="${cen.x - cen.w * 0.5}" y="${cen.y - cen.h * 0.5}" width="${cen.w}" height="${cen.h}" preserveAspectRatio="none" opacity=".85"/>`;
  const h = (t.kind === 'tree' ? 250 : 120) * s, w = t.kind === 'tree' ? h * 0.95 : h * 1.5;
  const behind = occupant(t.c, t.r - 1) || (t.kind === 'tree' && occupant(t.c, t.r - 2));
  return `<image href="${ART('terrain/' + t.kind)}" x="${cen.x - w / 2}" y="${cen.y + cen.h * 0.32 - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"${behind ? ' opacity=".5"' : ''}/>`;
}

function techCard(u, id) {
  const t = TECH[id]; const c = cost(u, t);
  const tg = ['enemy', 'ally', 'downAlly', 'area'].includes(t.target) ? targetsFor(u, id) : [1];
  const why = c > u.ch ? 'Not enough chakra' : !tg.length ? (t.target === 'downAlly' ? 'No one downed in reach' : 'Nothing in reach') : '';
  const canCombo = t.element && t.target === 'enemy' && tg.some((f) => f.st && comboFor(u, t, f));
  const reach = techReach(id); const rad = RADIUS[id];
  const rtxt = t.target === 'self' ? 'Self' : t.target === 'allAllies' ? (rad ? `Allies within ${rad}` : 'Whole squad') : t.target === 'allEnemies' ? (rad ? `Foes within ${rad}` : 'All foes') : reach === 1 ? 'Melee' : `Range ${reach}`;
  return `<button class="tcard ${canCombo ? 'can-combo' : ''} ${B.sel && B.sel.id === id ? 'on' : ''}" data-act="bTech" data-v="${id}" ${why ? 'disabled' : ''} title="${esc((t.desc || '') + (why ? ' (' + why + ')' : ''))}">
    <img src="${ART('icons/' + id)}" alt=""><span><b>${t.name}</b><small>${c ? c + ' chakra' : 'Free'} · ${rtxt}${canCombo ? ' · ✦ combo' : ''}</small></span>${t.element ? elemChip(t.element) : ''}</button>`;
}

function renderBattle() {
  if (!B) return;
  const actor = unit(B.actor);
  const order = B.order.slice(Math.max(0, B.idx)).map((id) => unit(id)).filter((u) => u && !u.dead && !u.down).slice(0, 8);
  const orderHtml = order.map((u, i) => {
    const hidden = u.side === 'enemy' && u.st.hidden;
    const src = u.side === 'ally' ? (u.isJonin ? ART('jonin/p_neutral') : ART(u.art + '/p_neutral')) : u.rival ? ART(u.art + '/p_neutral') : ART(u.art + '/idle');
    return `<div class="ord ${u.side} ${u.uid === B.actor && !B.ended ? 'now' : ''}"><div class="oimg ${u.side === 'enemy' && !u.rival ? 'full' : ''}">${hidden ? '?' : `<img src="${src}" alt="">`}</div><span><small>${i === 0 && !B.ended ? 'Now' : i === 1 ? 'Next' : ''}</small>${hidden ? 'Unknown' : esc(u.name)}</span></div>`;
  }).join('');
  let cmd = '';
  if (B.ended) {
    cmd = `<div class="cmd-end"><h2 class="${B.ended === 'victory' ? 'good' : 'bad'}">${B.ended === 'victory' ? 'Victory' : B.ended === 'withdraw' ? 'Withdrawn' : 'Defeat'}</h2><button class="btn gold big" data-act="bDone">Continue</button></div>`;
  } else if (actor && actor.side === 'ally') {
    const p = actor.isJonin ? ART('jonin/p_neutral') : ART(actor.art + '/p_' + (actor.hp < actor.maxHp * 0.35 ? 'injured' : 'focused'));
    const items = Object.keys(ITEMS).filter((k) => S.items[k] > 0 && !(k === 'smoke' && B.exam)).map((k) => `<button class="tcard item ${B.sel && B.sel.id === k ? 'on' : ''}" data-act="bItem" data-v="${k}" title="${esc(ITEMS[k].desc)}"><img src="${ART('icons/' + k)}" alt=""><span><b>${ITEMS[k].name}</b><small>Item ×${S.items[k]}</small></span></button>`).join('');
    const hint = B.busy ? '…' : B.sel ? `Choose a highlighted tile for <b>${B.sel.kind === 'tech' ? TECH[B.sel.id].name : ITEMS[B.sel.id].name}</b>.` : B.moved ? 'Now choose a technique, or hold position.' : `Move first by clicking a teal tile (up to ${actor.move}), or act from here.`;
    cmd = `<div class="actor-card"><div class="aport"><img src="${p}" alt=""></div><div class="ainfo"><h3>${esc(actor.full || actor.name)}</h3>${bar(actor.hp, actor.maxHp, 'hp')}${bar(actor.ch, actor.maxCh, 'ch')}
        <div class="row tight">${B.moved ? '<button class="btn small" data-act="bUndo">Undo move</button>' : ''}${B.sel ? '<button class="btn small" data-act="bCancel">Cancel</button>' : ''}<button class="btn small" data-act="bWait">Hold position</button>${B.exam ? '' : `<button class="btn small" data-act="bWithdraw">Withdraw ${withdrawChance()}%</button>`}</div></div></div>
      <div class="techs-panel"><p class="hint">${hint}</p><div class="tgrid">${actor.techs.map((id) => techCard(actor, id)).join('')}${items}</div></div>`;
  } else {
    cmd = `<div class="cmd-wait"><p>${actor ? (actor.side === 'enemy' && actor.st.hidden ? 'Something moves in the brush…' : esc(actor.name) + ' is acting…') : '…'}</p></div>`;
  }
  $app().innerHTML = `<div class="battle ${B.exam ? 'exam' : ''}">
    <header class="bhead"><div><small>${esc(B.sub || (B.exam ? 'Chunin Exam' : 'Mission'))}</small><h1>${esc(B.title)}</h1></div><div class="bmeta"><span>Round ${B.round}</span></div></header>
    <div class="bmain"><div class="stage">${stageSvg()}</div><aside class="order"><h4>Turn order</h4>${orderHtml}</aside></div>
    <div class="bcmd">${cmd}<div class="blog">${B.log.map((l) => `<p class="${l.cls}">${esc(l.t)}</p>`).join('')}</div></div>
  </div>`;
  if (!window.FAST) { clearTimeout(window.__ft); window.__ft = setTimeout(() => { if (B && !B.busy) renderStageOnly(); }, 1000); }
}
function renderStageOnly() { const s = document.querySelector('.stage'); if (s && B) s.innerHTML = stageSvg(); }
