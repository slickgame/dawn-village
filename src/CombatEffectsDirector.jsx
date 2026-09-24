import { useEffect } from 'react';

const POLL_MS = 70;
const PROJECTILE_MS = 360;
const IMPACT_MS = 520;
const SELF_FX_MS = 680;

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

function fighterName(fighter) {
  return fighter?.querySelector('h3')?.textContent?.trim() || null;
}

function fighterByName(root, name) {
  if (!name) return null;
  return [...root.querySelectorAll('.m3-fighter')]
    .find(node => fighterName(node) === name) || null;
}

function effectKind(actionName = '') {
  const value = actionName.toLowerCase();
  if (/water|torrent|mist|wave|aqua/.test(value)) return 'water';
  if (/wind|gale|air|gust/.test(value)) return 'wind';
  if (/ember|fire|flame|blaze|burn/.test(value)) return 'fire';
  if (/kunai|shuriken|senbon|needle|throw/.test(value)) return 'weapon';
  if (/clone|substitution|body flicker|smoke/.test(value)) return 'smoke';
  if (/guard|brace|protect|defend/.test(value)) return 'guard';
  if (/punch|kick|strike|sweep|taijutsu/.test(value)) return 'melee';
  if (/chakra|burst|pulse/.test(value)) return 'chakra';
  return 'generic';
}

function ensureLayer(root) {
  const battlefield = root?.querySelector('.m3-battlefield');
  if (!battlefield) return null;
  let layer = battlefield.querySelector('.m4-combat-fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'm4-combat-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    battlefield.appendChild(layer);
  }
  return layer;
}

function anchorFor(fighter, battlefieldRect) {
  const art = fighter?.querySelector('.m3-fighter-art');
  const rect = art?.getBoundingClientRect();
  if (!rect || !battlefieldRect) return null;
  return {
    x: rect.left - battlefieldRect.left + rect.width * 0.5,
    y: rect.top - battlefieldRect.top + rect.height * 0.47
  };
}

function removeLater(node, duration, timers) {
  const timer = window.setTimeout(() => {
    timers.delete(timer);
    node?.remove();
  }, duration);
  timers.add(timer);
}

function spawnImpact(layer, point, kind, timers, delay = 0) {
  if (!layer || !point) return;
  const create = () => {
    const impact = document.createElement('span');
    impact.className = `m4-fx-impact ${kind}`;
    impact.style.left = `${point.x}px`;
    impact.style.top = `${point.y}px`;
    layer.appendChild(impact);
    removeLater(impact, IMPACT_MS, timers);
  };

  if (delay <= 0) create();
  else {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      create();
    }, delay);
    timers.add(timer);
  }
}

function spawnProjectile(layer, from, to, kind, timers) {
  if (!layer || !from || !to) return;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;

  const projectile = document.createElement('span');
  projectile.className = `m4-fx-projectile ${kind}`;
  projectile.style.left = `${from.x}px`;
  projectile.style.top = `${from.y}px`;
  projectile.style.setProperty('--fx-dx', `${dx}px`);
  projectile.style.setProperty('--fx-dy', `${dy}px`);
  projectile.style.setProperty('--fx-angle', `${angle}deg`);
  layer.appendChild(projectile);
  removeLater(projectile, PROJECTILE_MS + 80, timers);
  spawnImpact(layer, to, kind, timers, PROJECTILE_MS - 55);
}

function spawnSelfEffect(layer, point, kind, timers) {
  if (!layer || !point) return;
  const effect = document.createElement('span');
  effect.className = `m4-fx-self ${kind}`;
  effect.style.left = `${point.x}px`;
  effect.style.top = `${point.y}px`;
  layer.appendChild(effect);
  removeLater(effect, SELF_FX_MS, timers);
}

function parseDamageUse(line) {
  const match = line.match(/^(.+?) uses (.+?) on (.+?) for (\d+) damage\.$/i);
  if (!match) return null;
  return {
    attacker: match[1].trim(),
    action: match[2].trim(),
    target: match[3].trim(),
    damage: Number(match[4])
  };
}

function parseCastStart(line) {
  const match = line.match(/^(.+?) uses (.+?), beginning \d+ hand signs/i);
  if (!match) return null;
  return { attacker: match[1].trim(), action: match[2].trim() };
}

function parseUtilityUse(line) {
  const match = line.match(/^(.+?) uses (.+?)(?:,| and |\.)/i);
  if (!match) return null;
  return { attacker: match[1].trim(), action: match[2].trim() };
}

export default function CombatEffectsDirector() {
  useEffect(() => {
    let previousLogs = null;
    let disposed = false;
    const timers = new Set();

    const processLine = (root, line) => {
      const battlefield = root.querySelector('.m3-battlefield');
      const layer = ensureLayer(root);
      if (!battlefield || !layer) return;
      const battlefieldRect = battlefield.getBoundingClientRect();

      const damaging = parseDamageUse(line);
      if (damaging) {
        const attackerNode = fighterByName(root, damaging.attacker);
        const targetNode = fighterByName(root, damaging.target);
        const from = anchorFor(attackerNode, battlefieldRect);
        const to = anchorFor(targetNode, battlefieldRect);
        const kind = effectKind(damaging.action);

        if (!from || !to) return;

        if (kind === 'melee') {
          spawnImpact(layer, to, 'melee', timers, 90);
        } else if (kind === 'smoke' || kind === 'guard') {
          spawnSelfEffect(layer, from, kind, timers);
          spawnImpact(layer, to, 'generic', timers, 170);
        } else {
          spawnProjectile(layer, from, to, kind, timers);
        }
        return;
      }

      const casting = parseCastStart(line);
      if (casting) {
        const actorNode = fighterByName(root, casting.attacker);
        const point = anchorFor(actorNode, battlefieldRect);
        if (point) spawnSelfEffect(layer, point, effectKind(casting.action) === 'generic' ? 'chakra' : effectKind(casting.action), timers);
        return;
      }

      const utility = parseUtilityUse(line);
      if (utility) {
        const kind = effectKind(utility.action);
        if (!['smoke', 'guard', 'chakra'].includes(kind)) return;
        const actorNode = fighterByName(root, utility.attacker);
        const point = anchorFor(actorNode, battlefieldRect);
        if (point) spawnSelfEffect(layer, point, kind, timers);
      }
    };

    const tick = () => {
      if (disposed) return;
      const root = document.querySelector('.m3-backdrop');
      if (!root) return;
      ensureLayer(root);

      const logLines = [...root.querySelectorAll('.m3-log p')].map(node => node.textContent || '');
      if (previousLogs == null) {
        previousLogs = logLines;
        return;
      }

      const added = appendedLogs(previousLogs, logLines);
      previousLogs = logLines;
      added.forEach(line => processLine(root, line));
    };

    tick();
    const interval = window.setInterval(tick, POLL_MS);

    return () => {
      disposed = true;
      window.clearInterval(interval);
      timers.forEach(timer => window.clearTimeout(timer));
      timers.clear();
      document.querySelectorAll('.m4-combat-fx-layer').forEach(node => node.remove());
    };
  }, []);

  return null;
}
