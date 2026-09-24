import assert from 'node:assert/strict';
import { applyPlaytestCombatFixes, createCombat } from '../src/combatFixes.js';

const run = {
  day: 1,
  squadNumber: 28,
  jonin: {
    priorities: {
      Vitality: 'Standard',
      Strength: 'Weak',
      Agility: 'Exceptional',
      Chakra: 'Strong',
      Control: 'Exceptional',
      Perception: 'Strong',
      Resolve: 'Standard'
    },
    primary: 'Ninjutsu',
    secondary: 'Taijutsu',
    specialty: 'Sensory Arts',
    affinity: 'Wind'
  },
  squad: []
};

const battle = createCombat(run);
const jonin = battle.combatants.find(actor => actor.id === 'player-jonin');
assert.ok(jonin, 'Player Jonin should exist in combat.');

assert.equal(jonin.maxHp, 235, 'Default early-game Jonin should receive the 12% HP buffer.');
assert.equal(jonin.maxChakra, 153, 'Default early-game Jonin should receive the 15% Chakra buffer.');
assert.equal(jonin.hp, jonin.maxHp, 'Fresh Jonin should begin at full HP.');
assert.equal(jonin.chakra, jonin.maxChakra, 'Fresh Jonin should begin at full Chakra.');

const windCutter = jonin.actions.find(action => action.label === 'Wind Cutter');
const chakraBurst = jonin.actions.find(action => action.label === 'Chakra Burst');
const straightPunch = jonin.actions.find(action => action.label === 'Straight Punch');
assert.ok(windCutter && chakraBurst && straightPunch, 'Expected starting Jonin combat techniques are missing.');
assert.equal(windCutter.joninBasePowerBonus, 2, 'Wind Cutter should receive the professional offensive floor bonus.');
assert.equal(chakraBurst.joninBasePowerBonus, 2, 'Chakra Burst should receive the professional offensive floor bonus.');
assert.equal(straightPunch.joninBasePowerBonus, 2, 'Straight Punch should receive the professional offensive floor bonus.');

const balancedAgain = applyPlaytestCombatFixes(battle);
const joninAgain = balancedAgain.combatants.find(actor => actor.id === 'player-jonin');
assert.equal(joninAgain.maxHp, jonin.maxHp, 'Jonin HP balancing must be idempotent.');
assert.equal(joninAgain.maxChakra, jonin.maxChakra, 'Jonin Chakra balancing must be idempotent.');
assert.equal(joninAgain.actions.find(action => action.label === 'Wind Cutter').basePower, windCutter.basePower, 'Jonin action balancing must not stack on repeated combat passes.');

console.log('Jonin early-game balance regression test passed.');
console.log(`Default Jonin: ${jonin.maxHp} HP · ${jonin.maxChakra} Chakra`);
console.log(`Professional offense: +${windCutter.joninBasePowerBonus} base power on offensive Fight techniques`);
