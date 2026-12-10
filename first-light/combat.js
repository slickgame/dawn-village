'use strict';
// Dawn Village: First Light — turn-based squad combat.
// Rows: front / back. Melee only reaches the enemy front row while it stands.
// Elemental hits Prime a target; a different element from another shinobi completes a Combination Jutsu.

window.B = null;
let uidSeq = 1;

function baseUnit(o) {
  return Object.assign({ uid: 'u' + uidSeq++, st: {}, down: false, dead: false, bleed: 0, rec: { dmg: 0, kos: 0, heal: 0, revives: 0, combos: [] }, secondWind: false }, o);
}
function allyUnit(c, row, hp, ch) {
  const maxHp = maxHpOf(c), maxCh = maxChOf(c);
  return baseUnit({ side: 'ally', charId: c.id, name: c.isJonin ? c.name : c.given, full: c.name, row, maxHp, maxCh, hp: hp != null ? clamp(hp, 1, maxHp) : maxHp, ch: ch != null ? clamp(ch, 0, maxCh) : maxCh, stats: c.stats, techs: c.techs.slice(), element: c.element, ref: c, isJonin: c.isJonin });
}
function enemyUnit(def, scale) {
  const stats = {}; for (const k in def.stats) stats[k] = Math.round(def.stats[k] * (0.85 + 0.15 * scale) + (scale - 1) * 12);
  const element = def.element ? pick(ELEMENTS) : null;
  const techs = def.techs.map((t) => (t === 'ELEM' ? ELEMENT_BASIC[element] : t));
  const hp = Math.round(def.hp * 1.3 * scale);
  return baseUnit({ side: 'enemy', name: def.name, row: def.row, maxHp: hp, hp, maxCh: 99, ch: 99, stats, techs, element, boss: def.boss, st: def.hidden ? { hidden: 99 } : {} });
}
function rivalUnit(r) {
  const lv = S.genin.filter((g) => !g.dead).reduce((a, g) => a + g.level, 0) / Math.max(1, S.genin.filter((g) => !g.dead).length);
  const stats = {}; for (const k in r.stats) stats[k] = r.stats[k] + Math.round((lv - 1) * 2.5);
  const hp = Math.round(r.hp * 1.25 + (lv - 1) * 6);
  return baseUnit({ side: 'enemy', name: r.name, row: r.row, maxHp: hp, hp, maxCh: 80, ch: 80, stats, techs: r.techs, element: r.element, rival: true, st: r.hidden ? { hidden: 99 } : {} });
}

const allies = () => B.units.filter((u) => u.side === 'ally');
const enemies = () => B.units.filter((u) => u.side === 'enemy' && !u.dead);
const standing = (side) => B.units.filter((u) => u.side === side && !u.dead && !u.down);
const unit = (uid) => B.units.find((u) => u.uid === uid);
const foes = (u) => standing(u.side === 'ally' ? 'enemy' : 'ally');
const friends = (u) => standing(u.side);

function blog(t, cls) { if (!B) return; B.log.unshift({ t, cls: cls || '' }); B.log = B.log.slice(0, 60); }

function startBattle(cfg) {
  window.B = { units: [...cfg.allies, ...cfg.enemies], round: 0, order: [], idx: -1, log: [], mods: cfg.mods || {}, exam: !!cfg.exam, title: cfg.title, onEnd: cfg.onEnd, sel: null, busy: false, ended: null };
  const style = S.jonin.style;
  if (B.mods.reveal) for (const e of enemies()) delete e.st.hidden;
  for (const a of allies()) {
    if (hasTrait(a.ref, 'NaturalSensor') && enemies().some((e) => e.st.hidden)) { revealTrait(a.ref, 'NaturalSensor', 'They felt the hidden enemy before anyone saw it.'); for (const e of enemies()) if (e.st.hidden) { delete e.st.hidden; blog(`${a.name} senses ${e.name}!`, 'good'); } }
    if (style === 'Protective' && a.row === 'front' && !a.isJonin) a.st.guard = 1;
  }
  if (B.mods.firstStrike) blog('Your squad has the initiative.', 'good');
  if (B.mods.ambushed) blog('Ambush! The enemy moves first.', 'bad');
  if (enemies().some((e) => e.st.hidden)) blog('You feel chakra being suppressed nearby… something is Hidden.', 'bad');
  blog(`— ${B.title} —`, 'sys');
  nextRound();
}

function nextRound() {
  B.round++;
  // Primed marks expire
  for (const u of B.units) if (u.st.primed && u.st.primed.until < B.round) delete u.st.primed;
  // passive detection
  for (const e of enemies().filter((x) => x.st.hidden)) {
    for (const a of standing('ally')) if (chance(a.stats.Perception / 400)) { delete e.st.hidden; blog(`${a.name} spots ${e.name}!`, 'good'); break; }
  }
  const live = B.units.filter((u) => !u.dead && !u.down);
  const keyed = live.map((u) => {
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
    if (a.down && !a.dead) {
      if (B.exam) continue;
      a.bleed--;
      if (a.bleed <= 0) { a.dead = true; blog(`${a.name} has bled out.`, 'bad'); }
      else blog(`${a.name} is bleeding out — ${a.bleed} round${a.bleed > 1 ? 's' : ''} left.`, 'bad');
    }
  }
}

function checkEnd() {
  if (B.ended) return true;
  if (!enemies().length) { endBattle('victory'); return true; }
  if (!standing('ally').length) { endBattle('defeat'); return true; }
  if (!B.exam && S.jonin && allies().some((u) => u.isJonin && u.dead)) { endBattle('defeat'); return true; }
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
  B.actor = u.uid; B.sel = null;
  // start-of-turn ticks
  const st = u.st;
  if (st.guard) st.guard = 0;
  for (const k of ['armor', 'evasion', 'blind', 'mark', 'defDown']) if (st[k]) st[k]--;
  if (u.side === 'ally' && st.hidden) st.hidden--;
  if (st.burn) {
    const d = Math.max(3, Math.round(u.maxHp * 0.06)); st.burn--;
    blog(`${u.name} burns for ${d}.`, 'bad'); damage(u, d, null);
    if (u.down || u.dead) { renderBattle(); return later(advance); }
  }
  if (st.stun) { st.stun = 0; blog(`${u.name} is stunned and loses the turn.`, 'bad'); renderBattle(); return later(advance); }
  if (u.side === 'enemy') { renderBattle(); return later(() => enemyAct(u)); }
  // hybrid control: personality impulses
  const p = u.ref.personality;
  if (p === 'Reckless' && chance(0.15)) {
    const best = u.techs.map((t) => TECH[t]).filter((t) => t.power && t.target === 'enemy' && cost(u, t) <= u.ch).sort((a, b) => b.power - a.power)[0];
    const tgts = best && validTargets(u, best);
    if (best && tgts.length) { blog(`${u.name} charges in on instinct!`, 'imp'); renderBattle(); return later(() => { execute(u, techId(best), pick(tgts)); }); }
  }
  if (p === 'Cautious' && u.hp < u.maxHp * 0.35 && chance(0.4)) { blog(`${u.name} hesitates and raises a guard.`, 'imp'); renderBattle(); return later(() => execute(u, 'guard', u)); }
  renderBattle();
}
const techId = (t) => Object.keys(TECH).find((k) => TECH[k] === t);
function later(fn, ms) { B.busy = true; setTimeout(() => { if (!B) return; B.busy = false; fn(); }, ms ?? (window.FAST ? 0 : 650)); }

function cost(u, t) { let c = t.cost || 0; if (u.ref && hasTrait(u.ref, 'FineChakra')) c = Math.ceil(c * 0.7); return c; }

function validTargets(u, t) {
  const fs = foes(u);
  if (t.target === 'enemy') {
    let pool = fs.filter((e) => !e.st.hidden || t.ignoresHidden);
    if (t.melee) { const front = pool.filter((e) => e.row === 'front'); const frontAll = fs.filter((e) => e.row === 'front'); if (frontAll.length) pool = front; }
    return pool;
  }
  if (t.target === 'ally') return friends(u);
  if (t.target === 'downAlly') return B.units.filter((x) => x.side === u.side && x.down && !x.dead);
  return [];
}

function areaTargets(u, t) {
  const fs = foes(u);
  if (t.target === 'allEnemies') return fs;
  if (t.target === 'frontEnemies') { const f = fs.filter((e) => e.row === 'front'); return f.length ? f : fs; }
  if (t.target === 'allAllies') return friends(u);
  if (t.target === 'self') return [u];
  return [];
}

function comboFor(actor, t, target) {
  const p = target.st.primed;
  if (!t.element || !p || p.el === t.element || p.by === actor.uid || p.side !== actor.side) return null;
  const key = comboKey(p.el, t.element);
  return COMBOS[key] ? { key, ...COMBOS[key], partner: p.by } : null;
}

// ---------- resolution ----------
function execute(actor, id, target) {
  const t = TECH[id];
  B.sel = null;
  const c = cost(actor, t);
  actor.ch -= c;
  if (c > 0 && actor.ref && hasTrait(actor.ref, 'FineChakra') && t.cost > 0) revealTrait(actor.ref, 'FineChakra', 'Their jutsu cost noticeably less chakra.');
  blog(`${actor.name} uses ${t.name}.`, actor.side === 'ally' ? 'ally' : 'enemy');
  if (t.selfDmg) damage(actor, Math.round(actor.maxHp * t.selfDmg), null, true);
  let targets = ['enemy', 'ally', 'downAlly'].includes(t.target) ? [target] : areaTargets(actor, t);
  if (id === 'guard' || id === 'ironStance') { actor.st.guard = 1; if (S.jonin.style === 'Patient' && actor.side === 'ally' && !actor.isJonin) actor.ch = Math.min(actor.maxCh, actor.ch + 8); }
  for (const tg of targets) {
    if (t.power) attack(actor, t, tg, targets.length > 1);
    if (t.heal) heal(actor, tg, t);
    if (t.target === 'downAlly') revive(actor, tg, 0.3);
    if (t.fx && !t.power) applyFx(actor, t, tg);
  }
  if (actor.st.hidden && t.power && actor.side === 'enemy') { delete actor.st.hidden; blog(`${actor.name} is revealed!`, 'good'); }
  if (actor.st.hidden && t.power && actor.side === 'ally') actor.st.hidden = 0;
  finishTurn();
}

function finishTurn() { renderBattle(); later(advance, window.FAST ? 0 : 450); }

function hitChance(a, t, d, area) {
  let h = 84 + (a.stats.Perception - d.stats.Agility) * 0.35 + (area ? 8 : 0);
  if (a.st.blind) h -= 30;
  if (d.st.evasion) h -= 25;
  if (d.ref && d.ref.personality === 'Cautious') h -= 8;
  if (B.exam && a.ref && hasTrait(a.ref, 'StageFright')) h -= 15;
  return clamp(h, 30, 97);
}

function attack(a, t, d, area) {
  if (d.dead || d.down) return;
  const combo = comboFor(a, t, d);
  if (!combo && !chance(hitChance(a, t, d, area) / 100)) { blog(`…${d.name} evades.`, 'miss'); if (B.exam && a.ref && hasTrait(a.ref, 'StageFright')) revealTrait(a.ref, 'StageFright', 'The crowd is getting to them.'); return; }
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
  if (combo) {
    const bnd = a.side === 'ally' ? bond(a.charId, unit(combo.partner)?.charId) : 30;
    dmg *= combo.mult * (1 + bnd / 250);
  }
  const dealt = damage(d, dmg, a, false, crit);
  if (combo) {
    const partner = unit(combo.partner);
    blog(`✦ ${combo.name}! ${partner ? partner.name + ' & ' : ''}${a.name} combine their jutsu.`, 'combo');
    delete d.st.primed;
    if (combo.fx && !d.dead) for (const k in combo.fx) setStatus(d, k, k === 'burn' ? 3 : combo.fx[k], true, a);
    if (combo.splash) for (const o of foes(a).filter((x) => x !== d)) { damage(o, dealt * combo.splash, a); if (combo.fx && combo.fx.burn) setStatus(o, 'burn', 2, true, a); }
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

function applyFx(a, t, d) {
  const fx = t.fx;
  for (const k in fx) {
    const v = fx[k];
    if (k === 'burn' || k === 'stun' || k === 'slow') { if (chance(v)) setStatus(d, k, k === 'burn' ? 3 : 1, false, a); }
    else if (k === 'genStun') {
      if (d.ref && d.ref.personality === 'Steady') { blog(`${d.name} doesn't flinch at the illusion.`, 'miss'); continue; }
      const res = clamp(0.75 + (a.stats.Control - d.stats.Resolve) / 80, 0.2, 0.9);
      if (chance(res)) setStatus(d, 'stun', 1, false, a); else blog(`${d.name} sees through the illusion.`, 'miss');
    }
    else if (k === 'push') { if (d.row === 'front' && !d.dead) { d.row = 'back'; blog(`${d.name} is blown into the back row!`, 'good'); } }
    else if (k === 'pulse') {
      const hid = foes(a).filter((e) => e.st.hidden); hid.forEach((e) => { delete e.st.hidden; blog(`${e.name} detected!`, 'good'); });
      const weakest = foes(a).sort((x, y) => x.hp - y.hp)[0]; if (weakest) setStatus(weakest, 'mark', 3, false, a);
    }
    else if (k === 'mark') { if (d.st.hidden) { delete d.st.hidden; blog(`${d.name} is revealed!`, 'good'); } setStatus(d, 'mark', v, false, a); }
    else if (k === 'cleanse') { for (const s of ['burn', 'stun', 'slow', 'blind', 'mark', 'defDown']) delete d.st[s]; }
    else setStatus(d, k, v, false, a);
  }
}

const STATUS_LABEL = { guard: 'Guard', armor: 'Armor', evasion: 'Evasion↑', slow: 'Slow', stun: 'Stun', burn: 'Burn', blind: 'Blind', mark: 'Marked', defDown: 'Def↓', hidden: 'Hidden' };
function setStatus(d, k, v, quiet, src) {
  if (d.dead) return;
  if (k === 'stun' && d.ref && hasTrait(d.ref, 'IronNerves')) { revealTrait(d.ref, 'IronNerves', 'They shrugged off a stun like it was nothing.'); blog(`${d.name} can't be stunned.`, 'good'); return; }
  d.st[k] = Math.max(d.st[k] || 0, v);
  blog(`${d.name}: ${STATUS_LABEL[k] || k}.`, 'fx');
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
  if (!selfInflicted) blog(`${crit ? 'Critical! ' : ''}${d.name} takes ${dmg}.`, d.side === 'ally' ? 'hurt' : 'hit');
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
  blog(`${d.name} recovers ${h} HP.`, 'heal');
}

function revive(a, d, frac) {
  if (!d.down || d.dead) return;
  d.down = false; d.bleed = 0; d.hp = Math.max(1, Math.round(d.maxHp * frac));
  blog(`${a.name} pulls ${d.name} back to their feet!`, 'heal');
  if (a.rec && a !== d) { a.rec.revives++; if (a.charId && d.charId) addBond(a.charId, d.charId, 10); }
  // revived units get a turn again next round (they're appended to order only if not already queued)
}

// ---------- enemy AI ----------
function enemyAct(u) {
  if (B.ended) return;
  const opts = u.techs.map((id) => ({ id, t: TECH[id] }));
  let choice = pick(opts);
  if (choice.id === 'warcry' && B.round % 3 !== 0) choice = opts.find((o) => o.id !== 'warcry') || choice;
  if (choice.t.target === 'ally' && choice.t.heal) { const hurt = friends(u).filter((f) => f.hp < f.maxHp * 0.6); if (!hurt.length) choice = opts.find((o) => o.t.power) || choice; }
  const t = choice.t;
  let target = null;
  if (t.target === 'enemy') {
    let pool = validTargets(u, t);
    if (!pool.length) {
      const alt = opts.find((o) => o.t.power && ['allEnemies', 'frontEnemies'].includes(o.t.target));
      if (alt) return execute(u, alt.id, null);
      blog(`${u.name} can't find a target and searches the area.`, 'miss'); return finishTurn();
    }
    const guarded = pool.filter((p) => p.st.guard);
    if (guarded.length && chance(0.55)) target = pick(guarded);
    else if (chance(0.45)) target = pool.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    else target = pick(pool);
  } else if (t.target === 'ally') {
    target = friends(u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  } else if (t.target === 'downAlly') { return finishTurn(); }
  if (u.ch < (t.cost || 0)) { return execute(u, u.techs.includes('kunai') ? 'kunai' : 'strike', validTargets(u, TECH.strike)[0] || validTargets(u, TECH.kunai)[0]); }
  execute(u, choice.id, target);
}

// ---------- player actions ----------
window.BACT = {
  bTech(el) {
    if (B.busy || B.ended) return;
    const u = unit(B.actor); const id = el.dataset.v; const t = TECH[id];
    if (['enemy', 'ally', 'downAlly'].includes(t.target)) { B.sel = { kind: 'tech', id }; renderBattle(); return; }
    execute(u, id, null);
  },
  bItem(el) {
    if (B.busy || B.ended) return;
    const k = el.dataset.v; const u = unit(B.actor);
    if (k === 'smoke') { S.items.smoke--; blog(`${u.name} throws a smoke bomb!`, 'good'); return endBattle('withdraw'); }
    if (k === 'tag') { S.items.tag--; blog(`${u.name} hurls an explosive tag!`, 'ally'); for (const e of areaTargets(u, { target: 'frontEnemies' })) damage(e, 28, u); return finishTurn(); }
    B.sel = { kind: 'item', id: k }; renderBattle();
  },
  bTarget(el) {
    if (B.busy || B.ended || !B.sel) return;
    const u = unit(B.actor); const tg = unit(el.dataset.v);
    if (B.sel.kind === 'tech') return execute(u, B.sel.id, tg);
    const k = B.sel.id; S.items[k]--; B.sel = null;
    if (k === 'pill') { const g = Math.min(25, tg.maxCh - tg.ch); tg.ch += g; blog(`${tg.name} chews a soldier pill (+${g} CH).`, 'heal'); }
    if (k === 'bandage') { if (tg.down) revive(u, tg, 0.2); else { const h = Math.min(30, tg.maxHp - tg.hp); tg.hp += h; u.rec.heal += h; blog(`${u.name} bandages ${tg.name} (+${h} HP).`, 'heal'); } }
    finishTurn();
  },
  bCancel() { B.sel = null; renderBattle(); },
  bMove() { if (B.busy || B.ended) return; const u = unit(B.actor); u.row = u.row === 'front' ? 'back' : 'front'; blog(`${u.name} moves to the ${u.row} row.`, 'ally'); finishTurn(); },
  bWithdraw() {
    if (B.busy || B.ended) return;
    const u = unit(B.actor);
    const avg = (arr) => arr.reduce((s, x) => s + x.stats.Agility, 0) / Math.max(1, arr.length);
    const p = clamp(0.45 + (avg(standing('ally')) - avg(enemies())) / 100, 0.25, 0.85);
    if (chance(p)) { blog(`${u.name} calls the withdrawal. Everyone gets out, carrying the wounded.`, 'good'); return endBattle('withdraw'); }
    blog(`${u.name} calls the withdrawal, but the enemy cuts off the retreat!`, 'bad'); finishTurn();
  },
  bDone() { const cb = B.onEnd; const res = B.ended; cb(res); },
};

function withdrawChance() {
  const avg = (arr) => arr.reduce((s, x) => s + x.stats.Agility, 0) / Math.max(1, arr.length);
  return Math.round(clamp(0.45 + (avg(standing('ally')) - avg(enemies())) / 100, 0.25, 0.85) * 100);
}

// ---------- rendering ----------
function unitCard(u) {
  const st = u.st; const actor = B.actor === u.uid && !B.ended;
  let targetable = false, comboTag = '';
  if (B.sel && !B.busy) {
    const a = unit(B.actor);
    if (B.sel.kind === 'tech') { const t = TECH[B.sel.id]; targetable = validTargets(a, t).includes(u); if (targetable && u.side !== a.side) { const cb = comboFor(a, t, u); if (cb) comboTag = `<div class="combo-tag">✦ ${S.combos.includes(cb.key) ? cb.name : 'Combo?'}</div>`; } }
    else { const k = B.sel.id; targetable = u.side === 'ally' && !u.dead && (k === 'bandage' ? (u.down || u.hp < u.maxHp) : !u.down); }
  }
  if (u.side === 'enemy' && st.hidden) {
    return `<div class="unit hidden-unit"><div class="uname">??? Hidden contact</div><div class="small muted">Suppressed chakra. Area techniques can still hit it.</div></div>`;
  }
  const chips = Object.keys(STATUS_LABEL).filter((k) => st[k]).map((k) => `<span class="st st-${k}">${STATUS_LABEL[k]}${['hidden'].includes(k) ? '' : ''}</span>`).join('');
  const primed = st.primed ? `<span class="st primed" style="--c:${ELEMENT_COLOR[st.primed.el]}">${ELEMENT_GLYPH[st.primed.el]} Primed</span>` : '';
  const icon = u.side === 'ally' ? portrait(u.ref) : `<div class="portrait foe ${u.boss || u.rival ? 'boss' : ''}" style="--c:${u.element ? ELEMENT_COLOR[u.element] : '#6b4a4a'}"><span>${u.name[0]}</span></div>`;
  return `<div class="unit ${u.side} ${actor ? 'acting' : ''} ${u.down ? 'down' : ''} ${u.dead ? 'gone' : ''} ${targetable ? 'targetable' : ''}" ${targetable ? `data-act="bTarget" data-v="${u.uid}"` : ''}>
    ${comboTag}
    <div class="uhead">${icon}<div><div class="uname">${esc(u.name)} ${elemChip(u.element)}</div><div class="small muted">${u.row} row${u.down ? (B.exam ? ' · OUT' : ` · bleeding ${u.bleed}`) : ''}</div></div></div>
    ${bar(u.hp, u.maxHp, 'hp')}${u.side === 'ally' ? bar(u.ch, u.maxCh, 'ch') : ''}
    <div class="chips-row">${primed}${chips}</div>
  </div>`;
}

function renderBattle() {
  if (!B) return;
  const en = B.units.filter((u) => u.side === 'enemy' && !u.dead);
  const al = allies().filter((u) => !u.dead || true);
  const row = (list, r) => `<div class="brow">${list.filter((u) => u.row === r).map(unitCard).join('') || '<div class="empty-row">—</div>'}</div>`;
  const order = B.order.slice(Math.max(0, B.idx)).map((id) => unit(id)).filter((u) => u && !u.dead && !u.down).map((u) => `<span class="tl ${u.side} ${u.uid === B.actor ? 'now' : ''}">${u.side === 'enemy' && u.st.hidden ? '?' : esc(u.side === 'enemy' && !u.rival ? u.name.split(' ').pop() : u.name.split(' ')[0])}</span>`).join('');
  const actor = unit(B.actor);
  let panel = '';
  if (B.ended) {
    panel = `<div class="actions"><h3>${B.ended === 'victory' ? 'Victory' : B.ended === 'withdraw' ? 'Withdrawn' : 'Defeat'}</h3><button class="btn gold big" data-act="bDone">Continue</button></div>`;
  } else if (actor && actor.side === 'ally' && !B.busy) {
    if (B.sel) {
      const lbl = B.sel.kind === 'tech' ? TECH[B.sel.id].name : ITEMS[B.sel.id].name;
      panel = `<div class="actions"><h3>${esc(actor.name)} · ${lbl}</h3><p class="muted">Choose a highlighted target.</p><button class="btn" data-act="bCancel">Back</button></div>`;
    } else {
      const techBtns = actor.techs.map((id) => {
        const t = TECH[id]; const c = cost(actor, t); const tg = ['enemy', 'ally', 'downAlly'].includes(t.target) ? validTargets(actor, t) : [1];
        const why = c > actor.ch ? 'Not enough chakra' : !tg.length ? (t.target === 'downAlly' ? 'No one is down' : t.melee ? 'No reachable target' : 'No visible target') : '';
        const canCombo = t.element && foes(actor).some((f) => comboFor(actor, t, f));
        return `<button class="tech ${canCombo ? 'can-combo' : ''}" data-act="bTech" data-v="${id}" ${why ? 'disabled' : ''} title="${esc((t.desc || '') + (why ? ' — ' + why : ''))}">${elemChip(t.element)}<b>${t.name}</b><small>${c ? c + ' CH' : 'free'}${t.melee ? ' · melee' : ''}${canCombo ? ' · ✦' : ''}</small></button>`;
      }).join('');
      const itemBtns = Object.keys(ITEMS).filter((k) => S.items[k] > 0 && !(k === 'smoke' && B.exam)).map((k) => `<button class="tech item" data-act="bItem" data-v="${k}" title="${esc(ITEMS[k].desc)}"><b>${ITEMS[k].name}</b><small>×${S.items[k]}</small></button>`).join('');
      panel = `<div class="actions"><h3>${esc(actor.name)}'s turn <small>${actor.row} row</small></h3>
        <div class="techgrid">${techBtns}</div>
        ${itemBtns ? `<div class="techgrid items">${itemBtns}</div>` : ''}
        <div class="row"><button class="btn small" data-act="bMove">Move to ${actor.row === 'front' ? 'back' : 'front'} row</button>${B.exam ? '' : `<button class="btn small" data-act="bWithdraw">Withdraw (${withdrawChance()}%)</button>`}</div>
      </div>`;
    }
  } else {
    panel = `<div class="actions"><h3>${actor ? esc(actor.side === 'enemy' && actor.st.hidden ? 'Something moves…' : actor.name + '…') : '…'}</h3></div>`;
  }
  $app().innerHTML = `<div class="battle ${B.exam ? 'exam' : ''}">
    <div class="bhead"><b>${esc(B.title)}</b><span>Round ${B.round}</span></div>
    <div class="timeline">${order}</div>
    <div class="field">
      <div class="side enemy-side">${row(en, 'back')}${row(en, 'front')}</div>
      <div class="divider"></div>
      <div class="side ally-side">${row(al, 'front')}${row(al, 'back')}</div>
    </div>
    <div class="bottom">${panel}<div class="blog">${B.log.map((l) => `<p class="${l.cls}">${esc(l.t)}</p>`).join('')}</div></div>
  </div>`;
}
