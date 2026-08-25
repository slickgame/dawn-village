import { useEffect } from 'react';
import { getGeninAsset } from './geninAssets.js';

const LOW_HP_RATIO = 0.35;
const ATTACK_POSE_MS = 560;
const HIT_POSE_MS = 620;
const HAND_SIGN_POSE_MS = 900;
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

function fighterForName(root, name) {
  return [...root.querySelectorAll('.m3-fighter.ally')]
    .find(node => node.querySelector('h3')?.textContent?.trim() === name) || null;
}

function hpRatio(fighter) {
  const text = fighter?.querySelector('.m3-meter.hp .m3-meter-label b')?.textContent || '';
  const match = text.match(/([\d.]+)\s*\/\s*([\d.]+)/);
  if (!match) return 1;
  const hp = Number(match[1]);
  const maxHp = Math.max(1, Number(match[2]));
  return hp / maxHp;
}

function isDamageLineFor(line, name) {
  if (!line || !name || !/damage/i.test(line)) return false;
  if (line.startsWith(`${name} uses `)) return false;
  return line.includes(` on ${name} for `)
    || line.includes(` to ${name} for `)
    || line.includes(`${name} for `)
    || line.startsWith(`${name} takes `);
}

function attackPoseForLine(line) {
  if (/beginning\s+\d+\s+hand sign/i.test(line)) return 'handSign';
  if (/\bguard\b|braces|guarded stance/i.test(line)) return 'guard';
  return 'attack';
}

export default function CombatVisualDirector({ run }) {
  useEffect(() => {
    const squad = (run?.squad || []).filter(student => student?.name);
    if (!squad.length) return undefined;

    const studentsByName = new Map(squad.map(student => [student.name, student]));
    const names = [...studentsByName.keys()];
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

    const basePoseFor = (root, fighter) => {
      if (!fighter) return 'idle';
      if (fighter.classList.contains('ko') || fighter.querySelector('.m3-ko-label')) return 'ko';
      if (root.querySelector('.m3-outcome.victory')) return 'victory';
      if (fighter.classList.contains('casting')) return 'handSign';
      if (hpRatio(fighter) <= LOW_HP_RATIO) return 'exhausted';
      return 'idle';
    };

    const applyPose = (root, name) => {
      const student = studentsByName.get(name);
      const fighter = fighterForName(root, name);
      const image = fighter?.querySelector('.m3-character-img');
      if (!student || !fighter || !image) return;

      const now = Date.now();
      const transient = transients.get(name);
      if (transient && transient.until <= now) transients.delete(name);

      const activeTransient = transients.get(name);
      const winnerPose = root.querySelector('.m3-outcome.victory') && !fighter.classList.contains('ko');
      const desired = activeTransient?.pose
        || (winnerPose ? 'victory' : basePoseFor(root, fighter));
      const src = getGeninAsset(student, 'battle', desired)
        || getGeninAsset(student, 'battle', 'idle');

      if (src && image.getAttribute('src') !== src) image.setAttribute('src', src);
      fighter.dataset.visualPose = desired;
    };

    const setTransient = (name, pose, duration) => {
      transients.set(name, { pose, until: Date.now() + duration });
      const root = rootNode();
      if (root) applyPose(root, name);
    };

    const syncAll = root => {
      names.forEach(name => applyPose(root, name));
    };

    const processLine = (line, index) => {
      const baseDelay = index * LOG_STEP_MS;
      const attacker = names.find(name => line.startsWith(`${name} uses `));
      if (attacker) {
        const pose = attackPoseForLine(line);
        const duration = pose === 'handSign' ? HAND_SIGN_POSE_MS : ATTACK_POSE_MS;
        schedule(baseDelay, () => setTransient(attacker, pose, duration));
      }

      names.forEach(name => {
        if (isDamageLineFor(line, name)) {
          schedule(baseDelay + 150, () => setTransient(name, 'hitLight', HIT_POSE_MS));
        }
        if (line.includes(`${name} is knocked out`)) {
          schedule(baseDelay + 170, () => {
            transients.delete(name);
            const root = rootNode();
            if (root) applyPose(root, name);
          });
        }
      });
    };

    const tick = () => {
      const root = rootNode();
      if (!root) return;
      const logLines = [...root.querySelectorAll('.m3-log p')].map(node => node.textContent || '');

      if (previousLogs == null) {
        // Do not replay historical combat when the director first mounts.
        previousLogs = logLines;
      } else {
        const added = appendedLogs(previousLogs, logLines);
        previousLogs = logLines;
        added.forEach(processLine);
      }

      syncAll(root);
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
  }, [run]);

  return null;
}
