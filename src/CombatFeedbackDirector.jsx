import { useEffect } from 'react';

const POLL_MS = 70;
const POPUP_LIFETIME_MS = 900;
const HIT_REACTION_MS = 360;
const HEAL_REACTION_MS = 430;

function fighterName(fighter) {
  return fighter?.querySelector('h3')?.textContent?.trim() || null;
}

function readHp(fighter) {
  if (!fighter) return null;
  if (fighter.classList.contains('ko') || fighter.querySelector('.m3-ko-label')) return 0;
  const text = fighter.querySelector('.m3-meter.hp .m3-meter-label b')?.textContent || '';
  const match = text.match(/([\d.]+)\s*\/\s*([\d.]+)/);
  return match ? Number(match[1]) : null;
}

function spawnPopup(fighter, amount, kind, timers) {
  const art = fighter?.querySelector('.m3-fighter-art');
  if (!art || !Number.isFinite(amount) || amount <= 0) return;

  const popup = document.createElement('span');
  popup.className = `m4-combat-popup ${kind}`;
  popup.textContent = kind === 'heal' ? `+${Math.round(amount)}` : `-${Math.round(amount)}`;
  popup.setAttribute('aria-hidden', 'true');
  art.appendChild(popup);

  const timer = window.setTimeout(() => {
    timers.delete(timer);
    popup.remove();
  }, POPUP_LIFETIME_MS);
  timers.add(timer);
}

function triggerReaction(fighter, className, duration, timers, reactionTimers) {
  if (!fighter) return;

  const previousTimer = reactionTimers.get(fighter);
  if (previousTimer) {
    window.clearTimeout(previousTimer);
    timers.delete(previousTimer);
  }

  fighter.classList.remove('m4-hit-reacting', 'm4-heal-reacting');
  // Force a style flush so repeated hits restart the short CSS animation.
  void fighter.offsetWidth;
  fighter.classList.add(className);

  const timer = window.setTimeout(() => {
    timers.delete(timer);
    reactionTimers.delete(fighter);
    fighter.classList.remove(className);
  }, duration);
  reactionTimers.set(fighter, timer);
  timers.add(timer);
}

export default function CombatFeedbackDirector() {
  useEffect(() => {
    const previousHp = new Map();
    const timers = new Set();
    const reactionTimers = new Map();
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const root = document.querySelector('.m3-backdrop');
      if (!root) return;

      const fighters = [...root.querySelectorAll('.m3-fighter')];
      const visibleKeys = new Set();

      fighters.forEach((fighter, index) => {
        const name = fighterName(fighter);
        if (!name) return;

        const key = `${name}::${index}`;
        visibleKeys.add(key);
        const hp = readHp(fighter);
        if (!Number.isFinite(hp)) return;

        if (!previousHp.has(key)) {
          previousHp.set(key, hp);
          return;
        }

        const before = previousHp.get(key);
        if (hp < before) {
          spawnPopup(fighter, before - hp, 'damage', timers);
          triggerReaction(fighter, 'm4-hit-reacting', HIT_REACTION_MS, timers, reactionTimers);
        } else if (hp > before) {
          spawnPopup(fighter, hp - before, 'heal', timers);
          triggerReaction(fighter, 'm4-heal-reacting', HEAL_REACTION_MS, timers, reactionTimers);
        }
        previousHp.set(key, hp);
      });

      [...previousHp.keys()].forEach(key => {
        if (!visibleKeys.has(key)) previousHp.delete(key);
      });
    };

    tick();
    const interval = window.setInterval(tick, POLL_MS);

    return () => {
      disposed = true;
      window.clearInterval(interval);
      timers.forEach(timer => window.clearTimeout(timer));
      timers.clear();
      reactionTimers.clear();
      document.querySelectorAll('.m4-combat-popup').forEach(node => node.remove());
      document.querySelectorAll('.m4-hit-reacting, .m4-heal-reacting').forEach(node => {
        node.classList.remove('m4-hit-reacting', 'm4-heal-reacting');
      });
    };
  }, []);

  return null;
}
