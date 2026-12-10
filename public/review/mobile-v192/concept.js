'use strict';

const byId = id => document.getElementById(id);
const targets = [...document.querySelectorAll('[data-target]')];
const moves = [...document.querySelectorAll('[data-move]')];
const confirm = byId('confirm-action');
const order = byId('order-sheet');
const orderList = byId('order-list');
const movesSheet = byId('moves-sheet');
const readiness = byId('action-status');
const standbyOrder = [...orderList.children];
const battle = document.querySelector('.battle-screen');
const debrief = document.querySelector('.debrief-screen');

const enemies = {
  trail: { name: 'Trail Runner', maximum: 132, estimate: '24–30 damage', accuracy: '96% hit', sampleDamage: 27 },
  hired: { name: 'Hired Shinobi', maximum: 138, estimate: '26–33 damage', accuracy: '98% hit', sampleDamage: 30 }
};

let selectedMove = 'punch';
let chosenTarget = null;
let phase = 'choosing';
let resolution = 0;
let reportFiled = false;

function renderTimeline(done) {
  byId('now-name').textContent = done ? 'False Sound' : 'Sena Noren';
  byId('now-kind').textContent = done ? 'Now · Cast' : 'Now';
  byId('next-name').textContent = done ? 'Jalen Aven' : 'False Sound';
  byId('next-kind').textContent = done ? 'Next' : 'Next · Cast';
  byId('now-portrait').hidden = done;
  byId('now-cast').hidden = !done;
  byId('next-cast').hidden = done;
  byId('next-portrait').hidden = !done;

  const shown = done ? standbyOrder.slice(1) : standbyOrder;
  orderList.replaceChildren(...shown);
  shown.forEach((entry, index) => {
    entry.firstElementChild.textContent = ['Now', 'Next'][index] || String(index + 1).padStart(2, '0');
  });
}

function renderBattle() {
  const self = selectedMove === 'guard';
  const enemy = enemies[chosenTarget];
  const busy = phase !== 'choosing';
  byId('action-name').textContent = self ? 'Guard' : 'Straight Punch';
  byId('action-category').textContent = self ? 'Tactics' : 'Taijutsu';
  byId('target-label').textContent = self ? 'Self' : 'Target';
  byId('target-name').textContent = self ? 'Sena Noren' : enemy?.name || 'Choose an enemy';
  byId('combat-estimate').textContent = self ? 'Reduce incoming damage'
    : enemy ? `0 Chakra · ${enemy.estimate} · ${enemy.accuracy}` : '0 Chakra';
  byId('choose-guard').setAttribute('aria-pressed', String(self));
  byId('choose-guard').disabled = busy;
  byId('open-moves').disabled = busy;
  confirm.disabled = busy || (!self && !enemy);
  confirm.textContent = phase === 'resolving' ? 'Resolving…'
    : phase === 'confirmed' ? 'Confirmed' : 'Confirm Action';
  for (const button of targets) {
    button.disabled = busy || self;
    button.setAttribute('aria-pressed', String(!self && button.dataset.target === chosenTarget));
  }
  for (const button of moves) {
    button.setAttribute('aria-pressed', String(button.dataset.move === selectedMove));
  }
}

function displayHp(key, hp) {
  const { maximum } = enemies[key];
  const meter = document.querySelector(`[data-hp="${key}"]`);
  const bar = document.querySelector(`[data-bar="${key}"]`);
  meter.textContent = `${hp} / ${maximum} HP`;
  meter.setAttribute('aria-label', `${hp} out of ${maximum} HP`);
  bar.style.width = `${100 * hp / maximum}%`;
}

function selectMove(move) {
  if (phase !== 'choosing') return;
  if (move !== selectedMove) chosenTarget = null;
  selectedMove = move;
  readiness.textContent = move === 'guard' ? 'Guard will brace Sena against incoming damage.' : '';
  renderBattle();
}

for (const button of targets) {
  button.addEventListener('click', () => {
    if (phase !== 'choosing') return;
    chosenTarget = button.dataset.target;
    readiness.textContent = 'Target selected. Confirm to act.';
    renderBattle();
  });
}
for (const button of moves) {
  button.addEventListener('click', () => {
    selectMove(button.dataset.move);
    movesSheet.close();
  });
}
byId('choose-guard').addEventListener('click', () => selectMove('guard'));
byId('open-moves').addEventListener('click', () => movesSheet.showModal());
byId('open-order').addEventListener('click', () => order.showModal());

confirm.addEventListener('click', () => {
  if (confirm.disabled) return;
  phase = 'resolving';
  readiness.textContent = '';
  renderBattle();
  resolution = setTimeout(() => {
    if (selectedMove === 'guard') {
      readiness.textContent = 'Sena Noren prepares Guard.';
    } else {
      const enemy = enemies[chosenTarget];
      displayHp(chosenTarget, enemy.maximum - enemy.sampleDamage);
      readiness.textContent = `Sena hits ${enemy.name} for ${enemy.sampleDamage} HP.`;
    }
    phase = 'confirmed';
    renderTimeline(true);
    renderBattle();
  }, 300);
});

byId('reset-battle').addEventListener('click', () => {
  clearTimeout(resolution);
  selectedMove = 'punch';
  chosenTarget = null;
  phase = 'choosing';
  readiness.textContent = '';
  for (const [key, enemy] of Object.entries(enemies)) displayHp(key, enemy.maximum);
  renderTimeline(false);
  renderBattle();
});

const screenButtons = [...document.querySelectorAll('[data-screen]')];
for (const button of screenButtons) {
  button.addEventListener('click', () => {
    const showDebrief = button.dataset.screen === 'debrief';
    battle.hidden = showDebrief;
    debrief.hidden = !showDebrief;
    for (const option of screenButtons) option.setAttribute('aria-pressed', String(option === button));
  });
}

const file = byId('file-report');
file.addEventListener('click', () => {
  if (reportFiled) return;
  reportFiled = true;
  byId('report-heading').textContent = 'Success';
  byId('report-subtitle').textContent = '350 ryō · Reputation +2';
  document.querySelector('.filed-details').hidden = false;
  byId('filed-status').textContent = 'Sample report filed.';
  file.hidden = true;
  byId('report-heading').setAttribute('tabindex', '-1');
  byId('report-heading').focus({ preventScroll: true });
});
