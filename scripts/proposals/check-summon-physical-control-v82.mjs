// v82 numerical proposal only. Not imported by src/, not an approved runtime profile.
// Run: node scripts/proposals/check-summon-physical-control-v82.mjs
import assert from 'node:assert/strict';

const clamp = (lo, hi, n) => Math.max(lo, Math.min(hi, n));
const round = (n, places = 2) => Math.round((n + Number.EPSILON) * 10 ** places) / 10 ** places;
function finite(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new TypeError('A finite numeric input is required.');
  return n;
}
export function effective(raw) {
  const a = clamp(0, 100, finite(raw));
  return Math.min(a, 60) + .5 * Math.min(Math.max(a - 60, 0), 20) + .25 * Math.min(Math.max(a - 80, 0), 20);
}
export function pressure(a) {
  return .5 * effective(a.strength) + .2 * effective(a.agility) + .3 * effective(a.taijutsu);
}
export function resistance(t) {
  return .6 * effective(t.strength) + .4 * effective(t.agility);
}
export function bindStrength(a) {
  return .7 * effective(a.strength) + .3 * effective(a.taijutsu);
}
const sizes = Object.freeze({ Small: 0, Medium: 1, Large: 2, Giant: 3 });
export function sizeModifier(a, t) {
  if (!Object.hasOwn(sizes, a) || !Object.hasOwn(sizes, t)) throw new TypeError('An explicit recognized size is required.');
  return clamp(-20, 20, 10 * (sizes[a] - sizes[t]));
}
const moves = Object.freeze({ pull: { base: 75 }, snare: { base: 70 }, coil: { base: 80 } });
export function proposedApplication(a, t, move, options = {}) {
  if (!Object.hasOwn(moves, move)) throw new TypeError('Unknown proposed control move.');
  const bonus = move === 'coil' && options.poisoned === true ? 10 : 0;
  // Proposed convention: listed resistance points enter the resistance score,
  // not a direct percentage-point subtraction. Pull traits never affect Bind.
  const namedResistance = move === 'pull' ? finite(t.forcedMovementResistance ?? 0) : finite(t.bindResistance ?? 0);
  if (namedResistance < 0) throw new RangeError('Resistance bonuses cannot be negative.');
  const modifier = finite(options.applicationModifier ?? 0);
  const disguisePenalty = finite(options.disguisePenalty ?? 0);
  if (disguisePenalty < 0) throw new RangeError('A penalty cannot be negative.');
  return clamp(10, 95, moves[move].base + bonus + .25 * (pressure(a) - resistance(t) - namedResistance)
    + sizeModifier(a.size, t.size) + modifier - disguisePenalty);
}

// Source: b493d29... src/summoningCore.js SUM-002/SUM-008, also Drive
// Summoning Rebuild A527:F528. Only the relevant raw-stat subset is transcribed.
const gamae = { name: 'Gamae', strength: 34, agility: 40, taijutsu: 44, size: 'Medium' };
const seki = { name: 'Seki', strength: 40, agility: 42, taijutsu: 44, size: 'Medium' };
const neutral = raw => ({ strength: raw, agility: raw, taijutsu: raw, size: 'Medium' });
const targets = [
  { name: 'Fresh Genin neutral', ...neutral(24) },
  { name: 'Chunin neutral', ...neutral(39) },
  { name: 'Starting Jonin neutral', ...neutral(60) },
  { name: 'Large neutral (raw 39; hypothetical size comparison)', ...neutral(39), size: 'Large' },
  { name: 'Giant neutral (raw 68; hypothetical size comparison)', ...neutral(68), size: 'Giant' },
  { name: 'Mitsu catalogue + Adhesive Body', strength: 12, agility: 14, size: 'Small', forcedMovementResistance: 15 }
];
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
check('Canonical effective-stat boundaries, clamping and nonfinite rejection', () => {
  for (const [raw, e] of [[-1,0],[0,0],[24,24],[39,39],[60,60],[68,64],[80,70],[100,75],[101,75]]) close(effective(raw), e);
  for (const value of [NaN, Infinity, '60', null]) assert.throws(() => effective(value));
});
check('Neutral equal-score, equal-size chances preserve authored bases', () => {
  for (let raw = 0; raw <= 100; raw++) for (const [move, rule] of Object.entries(moves)) close(proposedApplication(neutral(raw), neutral(raw), move), rule.base);
});
check('Catalogue pressures and independent Bind strengths', () => {
  close(pressure(gamae), 38.2); close(pressure(seki), 41.6);
  close(bindStrength(gamae), 37); close(bindStrength(seki), 41.2);
});
check('Fresh Genin worked examples', () => {
  const t = neutral(24);
  close(proposedApplication(gamae,t,'pull'),78.55); close(proposedApplication(gamae,t,'snare'),73.55);
  close(proposedApplication(seki,t,'coil'),84.4); close(proposedApplication(seki,t,'coil',{poisoned:true}),94.4);
});
check('Chunin and Jonin examples', () => {
  close(proposedApplication(gamae,neutral(39),'pull'),74.8);
  close(proposedApplication(seki,neutral(39),'coil'),80.65);
  close(proposedApplication(gamae,neutral(60),'snare'),64.55);
  close(proposedApplication(seki,neutral(60),'coil'),75.4);
});
check('All size pairs use the bounded antisymmetric size modifier', () => {
  for (const a of Object.keys(sizes)) for (const t of Object.keys(sizes)) {
    const m = sizeModifier(a,t); assert.ok(m >= -20 && m <= 20); close(m,-sizeModifier(t,a));
  }
  close(sizeModifier('Medium','Large'),-10); close(sizeModifier('Medium','Giant'),-20);
  close(sizeModifier('Giant','Small'),20); assert.throws(() => sizeModifier('unknown','Medium'));
});
check('Poison adds exactly ten before clamping; does not change other moves', () => {
  close(proposedApplication(seki,neutral(39),'coil',{poisoned:true})-proposedApplication(seki,neutral(39),'coil'),10);
  close(proposedApplication(gamae,neutral(24),'snare',{poisoned:true}),proposedApplication(gamae,neutral(24),'snare'));
  close(proposedApplication(neutral(100),neutral(0),'coil',{poisoned:true}),95);
});
check('Adhesive resistance points enter only the Pull resistance score', () => {
  const t = neutral(39), sticky = {...t,forcedMovementResistance:15};
  close(proposedApplication(gamae,t,'pull')-proposedApplication(gamae,sticky,'pull'),3.75);
  close(proposedApplication(gamae,t,'snare'),proposedApplication(gamae,sticky,'snare'));
});
check('Explicit Bind resistance does not leak into Pull', () => {
  const t = neutral(39), resistant = {...t,bindResistance:20};
  close(proposedApplication(gamae,t,'snare')-proposedApplication(gamae,resistant,'snare'),5);
  close(proposedApplication(gamae,t,'pull'),proposedApplication(gamae,resistant,'pull'));
});
check('Disguise penalty applied once before clamp', () => {
  close(proposedApplication(gamae,neutral(39),'snare',{disguisePenalty:15}),54.8);
});
check('Explicit modifiers clamp but never make the contest guaranteed', () => {
  close(proposedApplication(gamae,neutral(24),'pull',{applicationModifier:1000}),95);
  close(proposedApplication(gamae,neutral(24),'pull',{applicationModifier:-1000}),10);
});
check('Monotonic attacker and defender attributes across raw 0..100', () => {
  for (let raw = 1; raw <= 100; raw++) {
    assert.ok(proposedApplication(neutral(raw),neutral(50),'snare') >= proposedApplication(neutral(raw-1),neutral(50),'snare'));
    assert.ok(proposedApplication(neutral(50),neutral(raw),'snare') <= proposedApplication(neutral(50),neutral(raw-1),'snare'));
  }
});
check('Independent Bind strength unaffected by target, poison, accuracy, or Agility', () => {
  close(bindStrength({...gamae,agility:100,applicationChance:95,poisoned:true}),bindStrength(gamae));
  close(bindStrength(neutral(100)),75); close(bindStrength(neutral(0)),0);
});
check('Owner stats, rank, HP, Chakra and damage bonuses do not enter the proposal', () => {
  const buffed = {...gamae,ownerStrength:100,rank:'S',chakra:999,hp:999,damageMultiplier:10};
  close(proposedApplication(buffed,neutral(39),'pull'),proposedApplication(gamae,neutral(39),'pull'));
});
check('Mitsu concrete example and clone-delivery probability', () => {
  close(proposedApplication(gamae,targets[5],'pull'),87.6);
  close(.5 * proposedApplication(gamae,neutral(39),'snare'),34.9);
});
check('Missing stats, unknown moves, and malformed explicit modifiers reject', () => {
  assert.throws(() => pressure({strength:30,agility:30}));
  assert.throws(() => proposedApplication(gamae,neutral(39),'typo'));
  assert.throws(() => proposedApplication(gamae,neutral(39),'pull',{applicationModifier:NaN}));
});

const examples = targets.map(t => ({ target:t.name,rawStrength:t.strength,rawAgility:t.agility,size:t.size,
  resistance:round(resistance(t)),forcedMovementResistance:t.forcedMovementResistance??0,
  pull:round(proposedApplication(gamae,t,'pull')),snare:round(proposedApplication(gamae,t,'snare')),
  coil:round(proposedApplication(seki,t,'coil')),poisonedCoil:round(proposedApplication(seki,t,'coil',{poisoned:true})) }));
console.log(JSON.stringify({ proposal:'v82-physical-pull-bind',status:'PROPOSED — AWAITING USER APPROVAL',
  basisSha:'b493d29fff9ee286e808f3557a3d351c9245746c',
  validation:{kind:'Local standalone numerical assertions; not engine battles or CI',passed:checks.length,failed:0,checks},
  scores:{gamae:{pressure:round(pressure(gamae)),bindStrength:round(bindStrength(gamae))},seki:{pressure:round(pressure(seki)),bindStrength:round(bindStrength(seki))}},examples,
  notClaimed:['User approval','Production enablement','New engine tests','Balance simulation','Browser or screenshot review'] },null,2));
