import { useEffect } from 'react';
import { getEnemyAsset } from './enemyAssets.js';

const LOW_HP_RATIO = 0.35;
const ATTACK_POSE_MS = 560;
const HIT_POSE_MS = 620;
const JUTSU_POSE_MS = 900;
const LOG_STEP_MS = 190;

function appendedLogs(beforeLog = [], afterLog = []) {
  const max = Math.min(beforeLog.length, afterLog.length);
  for (let retained = max; retained >= 0; retained -= 1) {
    const oldTail = beforeLog.slice(beforeLog.length - retained);
    const newHead = afterLog.slice(0, retained);
    if (oldTail.length === newHead.length && oldTail.every((line, index) => line === newHead[index])) {
      return afterLog.slice(retained);
    }
  }
  return afterLog;
}

function enemyFighters(root) {
  return [...root.querySelectorAll('.m3-fighter.enemy')].filter(el=>!el.dataset.creature);
}

function fighterName(fighter) {
  return fighter?.querySelector('h3')?.textContent?.trim() || '';
}

function fighterRole(fighter) {
  return fighter?.querySelector('.m3-role')?.textContent?.trim() || '';
}

function hpValues(fighter) {
  const text = fighter?.querySelector('.m3-meter.hp .m3-meter-label b')?.textContent || '';
  const match = text.match(/([\d.]+)\s*\/\s*([\d.]+)/);
  if (!match) return { hp: 1, maxHp: 1, ratio: 1 };
  const hp = Number(match[1]);
  const maxHp = Math.max(1, Number(match[2]));
  return { hp, maxHp, ratio: hp / maxHp };
}

function damageForLine(line, name) {
  if (!line || !name || !/damage/i.test(line)) return null;
  if (line.startsWith(`${name} uses `)) return null;
  const namesTarget = line.includes(` on ${name} for `)
    || line.includes(` to ${name} for `)
    || line.includes(`${name} for `)
    || line.startsWith(`${name} takes `);
  if (!namesTarget) return null;
  const match = line.match(/(?:for|takes)\s+(\d+)\s+damage/i);
  return match ? Number(match[1]) : 1;
}

function actionPoseForLine(line) {
  if (/beginning\s+\d+\s+hand sign|jutsu|release|chakra burst|projected strike|false sound/i.test(line)) return 'jutsu';
  if (/\bguard\b|braces|guarded stance/i.test(line)) return 'guard';
  return 'attack';
}

function ensureEnemyImage(fighter) {
  const artWrap = fighter?.querySelector('.m3-fighter-art');
  const silhouette = fighter?.querySelector('.m3-enemy-art');
  if (!artWrap || !silhouette) return null;

  let image = artWrap.querySelector('.m4-enemy-character-img');
  if (!image) {
    image = document.createElement('img');
    image.className = 'm3-character-img m4-enemy-character-img';
    image.alt = fighterName(fighter);
    image.style.display = 'none';
    artWrap.insertBefore(image, silhouette);

    image.addEventListener('load', () => {
      image.style.display = '';
      silhouette.style.display = 'none';
    });
    image.addEventListener('error', () => {
      image.style.display = 'none';
      silhouette.style.display = '';
    });
  }

  return { image, silhouette };
}

function basePoseFor(root, fighter) {
  if (!fighter) return 'idle';
  if (fighter.classList.contains('ko') || fighter.querySelector('.m3-ko-label')) return 'ko';
  if (root.querySelector('.m3-outcome.defeat')) return 'victory';
  if (fighter.classList.contains('casting')) return 'jutsu';
  if ((fighter.querySelector('.m3-status-row')?.textContent || '').includes('Guarding')) return 'guard';
  if (hpValues(fighter).ratio <= LOW_HP_RATIO) return 'exhausted';
  return 'idle';
}

export default function EnemyVisualDirector() {
  useEffect(() => {
    const transients = new Map();
    const scheduled = new Set();
    let previousLogs = null;
    let disposed = false;

    const schedule = (delay, fn) => {
      const id = window.setTimeout(() => {
        scheduled.delete(id);
        if (!disposed) fn();
      }, Math.max(0, delay));
      scheduled.add(id);
    };

    const rootNode = () => document.querySelector('.m3-backdrop');

    const applyPose = (root, fighter) => {
      const name = fighterName(fighter);
      const role = fighterRole(fighter);
      const art = ensureEnemyImage(fighter);
      if (!name || !role || !art) return;

      const now = Date.now();
      const transient = transients.get(name);
      if (transient && transient.until <= now) transients.delete(name);

      const desired = transients.get(name)?.pose || basePoseFor(root, fighter);
      const src = getEnemyAsset({ name, role }, desired) || getEnemyAsset({ name, role }, 'idle');
      if (!src) {
        art.image.style.display = 'none';
        art.silhouette.style.display = '';
        return;
      }

      if (art.image.getAttribute('src') !== src) art.image.setAttribute('src', src);
      fighter.dataset.enemyVisualPose = desired;
    };

    const setTransient = (name, pose, duration) => {
      transients.set(name, { pose, until: Date.now() + duration });
      const root = rootNode();
      const fighter = root && enemyFighters(root).find(node => fighterName(node) === name);
      if (root && fighter) applyPose(root, fighter);
    };

    const processLine = (root, line, index) => {
      const fighters = enemyFighters(root);
      const names = fighters.map(fighterName).filter(Boolean);
      const baseDelay = index * LOG_STEP_MS;
      const attacker = names.find(name => line.startsWith(`${name} uses `));

      if (attacker) {
        const pose = actionPoseForLine(line);
        schedule(baseDelay, () => setTransient(attacker, pose, pose === 'jutsu' ? JUTSU_POSE_MS : ATTACK_POSE_MS));
      }

      fighters.forEach(fighter => {
        const name = fighterName(fighter);
        const damage = damageForLine(line, name);
        if (damage != null) {
          const { maxHp } = hpValues(fighter);
          const pose = damage / Math.max(1, maxHp) >= 0.18 ? 'heavyHit' : 'lightHit';
          schedule(baseDelay + 150, () => setTransient(name, pose, HIT_POSE_MS));
        }

        if (line.includes(`${name} is knocked out`)) {
          schedule(baseDelay + 170, () => transients.delete(name));
        }
      });
    };

    const tick = () => {
      const root = rootNode();
      if (!root) return;

      const logs = [...root.querySelectorAll('.m3-log p')].map(node => node.textContent || '');
      if (previousLogs == null) {
        previousLogs = logs;
      } else {
        const added = appendedLogs(previousLogs, logs);
        previousLogs = logs;
        added.forEach((line, index) => processLine(root, line, index));
      }

      enemyFighters(root).forEach(fighter => applyPose(root, fighter));
    };

    tick();
    const interval = window.setInterval(tick, 80);

    return () => {
      disposed = true;
      window.clearInterval(interval);
      scheduled.forEach(id => window.clearTimeout(id));
      scheduled.clear();
      transients.clear();
    };
  }, []);

  return null;
}

