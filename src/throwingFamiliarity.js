export const THROWING_TOOLS = Object.freeze(['Kunai', 'Senbon', 'Shuriken']);
export const THROWING_FAMILIARITY_CAP = 150;

const JONIN_ID = 'player-jonin';

function fieldScore(value, fallback) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return fallback;
  return Math.min(THROWING_FAMILIARITY_CAP, Math.max(0, Number(value)));
}

function startingJoninThrowingScore(jonin, tool) {
  return fieldScore(jonin.toolFamiliarity?.[tool], jonin.specialty === 'Ninja Tools' ? 85 : 55);
}

function joninThrowingScore(jonin, tool) {
  return fieldScore(jonin.throwingFamiliarity?.[tool], startingJoninThrowingScore(jonin, tool));
}

export function ensureJoninThrowingFamiliarity(jonin) {
  if (!jonin) return jonin;
  const scores = THROWING_TOOLS.map(tool => [tool, joninThrowingScore(jonin, tool)]);
  return { ...jonin, throwingFamiliarity: Object.fromEntries(scores) };
}

export function throwingFamiliarityFor(run, id, tool) {
  if (!THROWING_TOOLS.includes(tool)) return 0;
  if (id === JONIN_ID) return run?.jonin ? joninThrowingScore(run.jonin, tool) : 0;
  const member = run?.squad?.find(student => student.id === id);
  return fieldScore(member?.hidden?.toolFamiliarity?.[tool], 0);
}

export function setThrowingFamiliarity(run, id, tool, value) {
  if (!THROWING_TOOLS.includes(tool) || !Number.isFinite(value)) return undefined;
  const score = fieldScore(value, 0);
  if (id === JONIN_ID) {
    if (!run?.jonin) return undefined;
    run.jonin.throwingFamiliarity = ensureJoninThrowingFamiliarity(run.jonin).throwingFamiliarity;
    run.jonin.throwingFamiliarity[tool] = score;
    return score;
  }
  const member = run?.squad?.find(student => student.id === id);
  if (!member) return undefined;
  // Deployed actors can retain a shared source-student snapshot until the next save.
  // Update the campaign member without mutating that snapshot in memory.
  member.hidden = { ...member.hidden, toolFamiliarity: { ...member.hidden?.toolFamiliarity, [tool]: score } };
  return score;
}

export function combatFamiliarityForThrowingTool(tool, score) {
  return THROWING_TOOLS.includes(tool) ? Math.min(100, Math.max(0, Number(score) || 0)) : score;
}

export function projectJoninThrowingCombatFamiliarity(jonin, tool, base) {
  if (!jonin || !THROWING_TOOLS.includes(tool)) return base;
  const baseline = combatFamiliarityForThrowingTool(tool, base);
  const starting = startingJoninThrowingScore(jonin, tool);
  // Earned field familiarity fills the remaining combat headroom across the wider field scale.
  const progress = Math.max(0, joninThrowingScore(jonin, tool) - starting);
  const fieldHeadroom = Math.max(1, THROWING_FAMILIARITY_CAP - starting);
  return baseline + (100 - baseline) * progress / fieldHeadroom;
}
