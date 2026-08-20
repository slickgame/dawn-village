import * as base from './missionPersistence.js';

export const initializeMissionResources = base.initializeMissionResources;
export const applyMissionResourcesToBattle = base.applyMissionResourcesToBattle;
export const updateMissionResourcesFromCombatReport = base.updateMissionResourcesFromCombatReport;
export const missionResourceRows = base.missionResourceRows;
export const acknowledgeMissionReport = base.acknowledgeMissionReport;

const RANKS = ['D', 'C', 'B', 'A', 'S'];

function round25(value) { return Math.max(0, Math.round(Number(value || 0) / 25) * 25); }

function ordinaryVictories(mission) {
  return (mission?.ordinaryEncounterHistory || []).filter(entry => entry.result === 'victory').length;
}

function rankGap(posted, actual) {
  const a = RANKS.indexOf(posted);
  const b = RANKS.indexOf(actual);
  if (a < 0 || b < 0) return 0;
  return Math.max(0, b - a);
}

function optionalObjectiveResult(objective, report, mission) {
  if (!objective) return false;
  if (objective.condition === 'intel') return Number(report.intel || 0) >= Number(objective.threshold || 0);
  if (objective.condition === 'safe-squad') {
    const genin = (report.resources || []).filter(row => row.id !== 'player-jonin');
    return genin.length > 0 && genin.every(row => Number(row.hpPercent || 0) > 0);
  }
  if (objective.condition === 'utility') return Number(report.contributions?.length || 0) >= Number(objective.threshold || 0);
  if (objective.condition === 'efficient') return Number(mission?.fieldState?.timeSpent || 0) <= Number(objective.threshold || 4);
  return false;
}

function buildRewardLedger(report, mission) {
  const plan = mission?.rewardPlan || {};
  const baseContract = Number(plan.baseContract ?? mission?.reward ?? report?.reward?.base ?? 0);
  const outcome = report.outcome;
  const objectiveRows = (plan.optionalObjectives || mission?.optionalObjectives || []).map(objective => ({
    id: objective.id,
    label: objective.label,
    achieved: optionalObjectiveResult(objective, report, mission),
    bonus: Number(objective.bonus || 0)
  }));
  const optionalBonus = outcome === 'Success'
    ? objectiveRows.filter(row => row.achieved).reduce((sum, row) => sum + row.bonus, 0)
    : 0;
  const ordinaryCount = ordinaryVictories(mission);
  const ordinaryBonus = outcome === 'Success'
    ? ordinaryCount * Number(plan.ordinaryEncounterBonus || (mission?.rank === 'C' ? 150 : 75))
    : 0;

  const dangerVictory = mission?.encounterState?.result === 'victory' || mission?.encounterState?.status === 'cleared';
  const actualRank = mission?.hidden?.escalation?.trueThreatRank || mission?.rank;
  const gap = rankGap(mission?.rank, actualRank);
  const dangerRate = gap >= 3 ? 1.4 : gap === 2 ? 0.9 : gap === 1 ? 0.5 : 0.3;
  const dangerBonus = outcome === 'Success' && dangerVictory ? round25(baseContract * dangerRate) : 0;

  const responsibleWithdrawal = outcome === 'Retreated' && !!mission?.hidden?.escalation?.active;
  const withdrawalCompensation = responsibleWithdrawal
    ? round25(Math.max(150, baseContract * (Number(report.intel || 0) >= 4 ? 0.3 : 0.2)))
    : 0;

  const primaryPay = outcome === 'Success' ? baseContract : 0;
  const total = round25(primaryPay + optionalBonus + ordinaryBonus + dangerBonus + withdrawalCompensation);

  return {
    baseContract: primaryPay,
    postedContract: baseContract,
    optionalObjectives: objectiveRows,
    optionalBonus,
    ordinaryEncounters: ordinaryCount,
    ordinaryBonus,
    dangerBonus,
    withdrawalCompensation,
    total
  };
}

function enhanceReport(report, mission) {
  if (!report || !mission) return report;
  if (report.reward?.ledger?.version === 1) return report;
  const ledger = buildRewardLedger(report, mission);
  return {
    ...report,
    scenarioIds: [...(mission.hidden?.routeScenarioIds || mission.route?.scenarioIds || [])],
    ordinaryEncounters: [...(mission.ordinaryEncounterHistory || [])],
    optionalObjectives: ledger.optionalObjectives,
    reward: {
      ...(report.reward || {}),
      base: ledger.baseContract,
      dangerBonus: ledger.dangerBonus,
      optionalBonus: ledger.optionalBonus,
      ordinaryBonus: ledger.ordinaryBonus,
      withdrawalCompensation: ledger.withdrawalCompensation,
      total: ledger.total,
      ledger: { ...ledger, version: 1 }
    }
  };
}

export function buildMissionReport(run) {
  const mission = run?.missions?.activeMission;
  if (!mission) return run?.lastMissionReport || base.buildMissionReport(run);
  return enhanceReport(base.buildMissionReport(run), mission);
}

export function finalizeMission(runInput) {
  const mission = runInput?.missions?.activeMission;
  if (!mission) return base.finalizeMission(runInput);
  const enhanced = buildMissionReport(runInput);
  if (!enhanced || enhanced.outcome === 'Incomplete') return { run: runInput, ok: false, reason: 'The mission has not reached a terminal outcome.' };

  const result = base.finalizeMission(runInput);
  if (!result.ok) return result;
  const baseTotal = Number(result.report?.reward?.total || 0);
  const desiredTotal = Number(enhanced.reward?.total || 0);
  const delta = desiredTotal - baseTotal;
  const finalizedReport = { ...enhanced, finalized: true };
  const history = (result.run.missions?.history || []).map(entry => entry.id === finalizedReport.id ? finalizedReport : entry);
  const run = {
    ...result.run,
    ryo: Number(result.run.ryo || 0) + delta,
    missions: { ...result.run.missions, history },
    lastMissionReport: finalizedReport
  };
  return { ...result, run, report: finalizedReport };
}
