/**
 * View-only mission route topology. A stage groups mutually exclusive nodes.
 * Each node names its actual onward edges in `next`; a graph never commits a
 * choice, guesses a result, or advances the saved mission by itself.
 */
export const PATH_STATES = Object.freeze({
  current: 'You are here',
  reached: 'Completed',
  available: 'Available',
  blocked: 'Locked',
  ahead: 'Ahead',
});

const CACHE_CHOICE = 'v16-cache-collect';
const titleOf = choice => choice?.label || choice?.title || choice?.name;

function forecastFromScenario(node) {
  const scenario = node.scenario;
  if (!scenario?.id || !scenario.utility?.length) return [];
  return [
    { id: scenario.id + '-baseline', label: scenario.baseline?.label },
    ...scenario.utility.map((choice, index) => ({
      id: scenario.id+'-'+choice.tag+'-'+index,
      label: choice.label,
    })),
  ];
}

function routeChoices(choices = []) {
  const seen = new Set();
  return choices.filter(choice => {
    if (!choice?.id || choice.id === CACHE_CHOICE || !titleOf(choice) || seen.has(choice.id)) return false;
    seen.add(choice.id);
    return true;
  });
}

/**
 * Map the native field state without changing it. Live branches come only from
 * registered choices for the current stop. Future alternatives are scenario
 * forecasts marked Ahead and cannot be selected. A deterministic stop stays
 * a single waypoint. The optional branchForecast(node, mission) adapts a
 * future contract-specific choice list, such as the chart/debrief decision.
 *
 * currentOnly keeps the current stop and its immediate continuation for the
 * actionable route fork's detail panel. Each live graph node has choiceId
 * which is the original registered id, not a graph-specific id.
 */
export function fieldPathStages({ mission, choices, branchForecast, currentOnly = false } = {}) {
  const field = mission?.fieldState;
  const nodes = field?.nodes || [];
  const current = field?.currentNodeIndex ?? 0;
  const stages = [];
  const declared = (node) => routeChoices(branchForecast?.(node, mission) ?? forecastFromScenario(node));
  const stopId = node => 'stop:'+node.id;
  const reportId = 'stop:report';
  let needsReport = false;

  nodes.forEach((node, index) => {
    if (currentOnly && (index < current || index > current + 1)) return;
    const isCurrent = index === current && !node.resolved;
    const continuation = nodes[index + 1];
    const next = continuation ? stopId(continuation) : reportId;
    const destinationShown = !currentOnly || index === current;
    const forecast = declared(node);
    const live = isCurrent ? routeChoices(choices ?? []) : [];
    const saved = node.resolved && node.outcome?.choiceId ? node.outcome : null;
    const objective = node.type === 'objective' && mission.objectiveState?.resolved
      ? mission.objectiveState : null;
    const chosenId = objective?.choiceId || saved?.choiceId;
    const chosenLabel = objective?.choiceLabel || titleOf(saved);
    const showRecorded = !!saved && !!chosenLabel &&
      (forecast.length > 1 || (objective?.choiceId && objective.choiceId !== saved.choiceId) ||
        (node.scenario?.id && chosenId !== node.scenario.id+'-baseline'));
    const options = !destinationShown ? [] : isCurrent
      ? live.length > 1 ? live : []
      : node.resolved
        ? showRecorded ? [{ id: chosenId, label: chosenLabel }] : []
        : forecast.length > 1 ? forecast : [];
    const path = options.map(choice => ({
      id: stopId(node)+':'+choice.id,
      choiceId: choice.id,
      label: titleOf(choice),
      state: isCurrent ? choice.available ? 'available' : 'blocked' : node.resolved ? 'reached' : 'ahead',
      hint: isCurrent && !choice.available ? choice.unavailableReason : undefined,
      selectable: isCurrent,
      next: [next],
    }));

    stages.push({
      id: stopId(node),
      label: '',
      nodes: [{
        id: stopId(node),
        label: node.label,
        state: isCurrent ? 'current' : node.resolved ? 'reached' : 'ahead',
        selectable: false,
        next: path.length ? path.map(choice => choice.id) : continuation && destinationShown ? [next] : [],
      }],
    });
    if (path.length) {
      stages.push({ id: stopId(node)+':choices', label: isCurrent ? 'Approaches' : node.resolved ? 'Path taken' : 'Possible approaches', nodes: path });
      if (!continuation) needsReport = true;
    }
  });
  if (needsReport) stages.push({
    id: reportId, label: '', nodes: [{id: reportId, label: 'Mission report', state: field.routeComplete ? 'current' : 'ahead', selectable: false, next: []}],
  });
  return stages;
}
