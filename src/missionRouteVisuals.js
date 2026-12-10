// Presentation derived from the saved chart. No stop is opened or resolved here.
export const ROUTE_VISUALS = Object.freeze({
  available: {label: 'Available', symbol: '＋'},
  current: {label: 'Here', symbol: '◆'},
  taken: {label: 'Taken', symbol: '✓'},
  skipped: {label: 'Not taken', symbol: '×'},
  locked: {label: 'Locked', symbol: '–'},
  upcoming: {label: 'Later', symbol: '○'},
});

const inactive = (state) => state === 'locked' || state === 'skipped';
const traveled = (state) => state === 'taken' || state === 'current';

/**
 * Differentiate a stop the player passed up from one they cannot enter.
 * Beyond the current row, only branches that still join a live route count
 * as upcoming. If we have no live frontier (e.g. a departure checkpoint),
 * later rows are merely a preview and we don't infer they are cut off.
 */
export function getRouteVisuals(stages, currentStage) {
  const nodes = new Map();
  const states = new Map();
  const cutOff = new Set();
  const frontier = [];
  for (const [index, row] of stages.entries()) {
    const rowNumber = Number(row.stage ?? row.id) || index + 1;
    const closedRow = rowNumber < currentStage || row.nodes.some(node =>
      node.state === 'current' || node.state === 'reached');
    for (const node of row.nodes) {
      nodes.set(node.id, {...node, rowNumber});
      const passed = closedRow || ['skipped','notTaken','not-taken'].includes(node.state) ||
        /(?:^|·)\s*not taken\s*$/i.test(node.statusLabel || '');
      const state = node.state === 'current' ? 'current'
        : node.state === 'reached' ? 'taken'
        : node.state === 'available' ? 'available'
        : passed ? 'skipped'
        : node.state === 'blocked' || node.state === 'locked' ? 'locked'
        : 'upcoming';
      states.set(node.id, state);
      if (rowNumber === currentStage && (state === 'available' || state === 'current')) frontier.push(node.id);
    }
  }

  if (frontier.length) {
    const viable = new Set(frontier);
    for (let i = 0; i < frontier.length; i++) {
      const node = nodes.get(frontier[i]);
      for (const id of node?.next || []) {
        const target = nodes.get(id);
        if (!target || target.rowNumber <= node.rowNumber || inactive(states.get(id)) || viable.has(id)) continue;
        viable.add(id);
        frontier.push(id);
      }
    }
    for (const [id, node] of nodes) {
      if (node.rowNumber <= currentStage || viable.has(id) || states.get(id) !== 'upcoming') continue;
      states.set(id, 'locked');
      cutOff.add(id);
    }
  }

  return {states, cutOff};
}

export function canPreviewRouteExits(visuals, id) {
  const state = visuals.states.get(id);
  return state === 'available' || state === 'upcoming' || state === 'current';
}

export function getVisualExitIds(visuals, node) {
  if (!node || !canPreviewRouteExits(visuals, node.id)) return [];
  return [...new Set(node.next || [])].filter(id => {
    const state = visuals.states.get(id);
    return state && !inactive(state);
  });
}

export function getVisualEdgeState(visuals, from, to, selectedId, exitIds) {
  const source = visuals.states.get(from);
  const target = visuals.states.get(to);
  if (inactive(source) || inactive(target)) return 'closed';
  if (traveled(source) && traveled(target)) return 'reached';
  if (from === selectedId && exitIds?.has(to)) return 'exit';
  if (traveled(source) && target === 'available') return 'available';
  return 'future';
}
