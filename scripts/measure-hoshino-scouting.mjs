import assert from 'node:assert/strict';
import { getActionPreview, getAvailableActions, getChartedMovePreview, getCurrentActor, playerAct, playerMoveOnChart } from '../src/combat.js';
import { chartedDistance, chartedPosition, chartedTileLabel, chartedVisible } from '../src/chartedBattlefield.js';
import { rngFromSeed } from '../src/generator.js';
import { HOSHINO_SCOUTING_LEADER as leaderId, HOSHINO_SCOUTING_SCAN as scanId, makeHoshinoScoutingPractice } from '../src/hoshinoScoutingPractice.js';

const count = Number(process.argv[2] || 48);
assert.ok(Number.isInteger(count) && count > 0 && count <= 400, 'Pass a sample size of 1–400 pairs.');
const policies = { advance: {row:5,col:1}, hold: {row:7,col:1} };
const maxTurns = 12;
const scoutRole = 'Scout';
const turnCount = (battle, id) => battle.gauge.turns?.[id] || 0;

// This is a one-encounter opening comparison, not a campaign balance simulation.
// A turn is one manually controlled allied action window, including its move.
// Turn 0 is pre-action intel. Contact is squad-visible/selectable; a legal
// attack separately needs a clear direct damage preview at a visible fighter.
// The first committed attempt ignores whether damage was dealt and is checked
// against the cast/log so a Genin personality override is not counted as a shot.

function anyContact(battle, filter = () => true) {
  return battle.combatants.filter(unit => unit.side === 'enemy' && unit.hp > 0 && unit.targetable !== false
    && filter(unit) && chartedVisible(battle, 'ally', unit));
}

function availableShot(battle, actor, filter) {
  const options = getAvailableActions(actor, battle).filter(row => !row.disabled && row.targetType === 'enemy'
    && row.basePower > 0 && !row.chartedArea);
  for (const target of anyContact(battle, filter)) {
    const shots = options.flatMap(action => {
      const preview = getActionPreview(battle, actor.id, action.id, target.id);
      return preview && !preview.cover && preview.hitChance > 0 && preview.maxDamage > 0 ? [{ action, target, preview }] : [];
    });
    if (shots.length) return shots.sort((a,b) => (a.preview.castProjection?.delaySteps || 0) - (b.preview.castProjection?.delaySteps || 0)
      || a.action.cost - b.action.cost || b.preview.maxDamage - a.preview.maxDamage || a.action.id.localeCompare(b.action.id))[0];
  }
  return null;
}

function moveToward(battle, actor, firstTile, turn) {
  const from = chartedPosition(battle, actor.id);
  if (!from) return null;
  // Identical opening tile for both arms; after it, prefer a safe central road approach.
  const candidates = turn === 1 && actor.id === leaderId ? [firstTile] : [
    {row:from.row-3,col:1}, {row:from.row-2,col:1}, {row:from.row-1,col:1},
    {row:from.row-2,col:from.col}, {row:from.row-1,col:from.col},
    {row:from.row-1,col:2}, {row:from.row-1,col:0}
  ];
  return candidates.find(point => point.row >= 0 && chartedDistance(from,point)>0 && (() => {
    const plan = getChartedMovePreview(battle,actor.id,point);
    return plan.legal && !plan.hazard && !plan.stopped;
  })()) || null;
}

function evaluate(profile, withSensory, policy, sample) {
  const original = Math.random;
  Math.random = rngFromSeed(`hoshino-opening-v1:${sample}`);
  try {
    const {route,battle:opening} = makeHoshinoScoutingPractice({profile,withSensory});
    let battle = structuredClone(opening);
    const initial = structuredClone({field: battle.chartedBattlefield, gauge: battle.gauge,
      resources: battle.combatants.map(unit => [unit.id, unit.hp, unit.chakra, unit.supplies, unit.stats, unit.affinity]),
      route});
    assert.equal(getCurrentActor(battle)?.id,leaderId);
    assert.equal(getAvailableActions(getCurrentActor(battle),battle).some(row=>row.id===scanId&&!row.disabled),withSensory);
    const scout = battle.combatants.find(unit => unit.role === scoutRole && unit.side === 'enemy');
    const first = { contact: null, scout: null, opportunity: null, scoutOpportunity: null, attack: null };
    const trace = [];
    const scan = { used: false, chakraSpent: 0, scoutConfirmed: false, beforeScoutTurn: false };
    let scoutContactBeforeScoutTurn = false;
    let firstScoutAttackBeforeScoutTurn = false;

    function observe(turn, phase, actor = null) {
      const contacts = anyContact(battle);
      const scoutSeen = contacts.find(unit => unit.id === scout.id);
      if (first.contact === null && contacts.length) first.contact = turn;
      if (first.scout === null && scoutSeen) {
        first.scout = turn;
        scoutContactBeforeScoutTurn = turnCount(battle,scout.id) === 0;
        trace.push({ turn, phase, scout: chartedTileLabel(chartedPosition(battle,scout.id)), beforeScoutTurn:scoutContactBeforeScoutTurn });
      }
      if (actor) {
        const shot = availableShot(battle,actor);
        if (first.opportunity === null && shot) first.opportunity = turn;
        if (first.scoutOpportunity === null && availableShot(battle,actor,unit=>unit.id===scout.id)) {
          first.scoutOpportunity = turn;
          firstScoutAttackBeforeScoutTurn = turnCount(battle,scout.id)===0;
        }
        return shot;
      }
      return null;
    }

    observe(0,'opening');
    for (let turn=1; turn<=maxTurns && !battle.winner; turn++) {
      const actor = getCurrentActor(battle);
      assert.equal(actor?.side,'ally','each iteration is one manually controlled squad turn');
      let shot = observe(turn,'start',actor);
      let move = null;
      if (!shot || turn === 1) {
        const point = moveToward(battle,actor,policies[policy],turn);
        if (point) {
          const result = playerMoveOnChart(battle,point,{actorId:actor.id});
          assert.equal(result.ok,true,result.reason);
          battle = result.state;
          move = chartedTileLabel(chartedPosition(battle,actor.id));
          if (getCurrentActor(battle)?.id !== actor.id) continue;
          shot = observe(turn,'move',getCurrentActor(battle));
        }
      }

      // A legal initiative shot outranks Scan. If there is no direct shot at the
      // first decision, matched arms commit exactly one Scan vs Guard decision.
      const canScan = withSensory && turn === 1 && actor.id === leaderId && !shot;
      const action = shot?.action || (canScan ? getAvailableActions(getCurrentActor(battle),battle).find(row=>row.id===scanId&&!row.disabled) : null);
      const targetId = shot?.target.id ?? null;
      const chosen = action?.id || 'guard';
      assert.ok(chosen !== scanId || canScan);
      const prior = battle;
      const beforeScoutTurn = turnCount(prior,scout.id) === 0;
      const beforeActor = prior.combatants.find(unit=>unit.id===actor.id);
      battle = playerAct(prior,chosen,targetId);
      assert.notEqual(battle,prior,`Command ${chosen} should be accepted on turn ${turn}`);
      const afterActor = battle.combatants.find(unit=>unit.id===actor.id);
      assert.ok(turnCount(battle,actor.id) > turnCount(prior,actor.id),`Expected ${actor.name} to spend a main action`);
      const logChanges = battle.log.filter(line=>!prior.log.includes(line));
      const committed = shot && (afterActor.casting?.actionId === chosen
        || logChanges.some(line=>line.includes(actor.name) && line.includes(shot.action.label)));
      if (first.attack === null && committed) {
        first.attack = turn;
        trace.push({ turn, phase:'attack', actor:actor.name, action:shot.action.label, target:shot.target.name, move });
      }

      if (chosen === scanId) {
        scan.used = true;
        scan.chakraSpent = beforeActor.chakra - afterActor.chakra;
        scan.scoutConfirmed = !!afterActor.canonicalPulseReport?.contacts.some(contact=>contact.id===scout.id&&contact.tier==='Confirmed');
        scan.beforeScoutTurn = scan.scoutConfirmed && beforeScoutTurn;
        if (scan.scoutConfirmed && first.scout === null) {
          first.scout = turn;
          scoutContactBeforeScoutTurn = beforeScoutTurn;
          first.contact ??= turn;
          trace.push({ turn, phase:'scan', scout: afterActor.canonicalPulseReport.contacts.find(row=>row.id===scout.id).tile,
            beforeScoutTurn:scoutContactBeforeScoutTurn });
        }
      }
      trace.push({ turn, actor:actor.name, move, action:chosen, target:shot?.target.name ?? null, scoutTurns:turnCount(battle,scout.id) });
      // playerAct executes enemy responses before the next manual turn. If a
      // non-Scan reveal happened there, attribute it to the next allied window.
      observe(turn+1,'after enemy response');
      if (Object.values(first).every(value=>value !== null)) break;
    }
    return { initial, first, scan, scoutContactBeforeScoutTurn, firstScoutAttackBeforeScoutTurn, trace };
  } finally { Math.random = original; }
}

const counts = (rows, select) => Object.fromEntries(Object.entries(rows.reduce((all,row)=>{
  const outcome=select(row) ?? `>${maxTurns}`;
  all[outcome]=(all[outcome] || 0)+1;
  return all;
},{})).sort());
const summarize = rows => ({
  anyContact: counts(rows,row=>row.first.contact), concealedScoutContact:counts(rows,row=>row.first.scout),
  firstLegalAttack:counts(rows,row=>row.first.opportunity), firstLegalScoutAttack:counts(rows,row=>row.first.scoutOpportunity),
  firstAttackCommitted:counts(rows,row=>row.first.attack),
  scoutSeenBeforeOwnTurn:rows.filter(row=>row.scoutContactBeforeScoutTurn).length,
  scoutAttackPossibleBeforeOwnTurn:rows.filter(row=>row.firstScoutAttackBeforeScoutTurn).length,
  scanUses:rows.filter(row=>row.scan.used).length, scanConfirmations:rows.filter(row=>row.scan.scoutConfirmed).length,
  scanConfirmedBeforeScoutTurn:rows.filter(row=>row.scan.beforeScoutTurn).length,
  scanChakraSpent:counts(rows.filter(row=>row.scan.used),row=>row.scan.chakraSpent)
});

const results = {};
for (const profile of ['scan-only','specialty']) for (const policy of Object.keys(policies)) {
  const no = [], yes = [];
  for(let sample=0;sample<count;sample++) {
    const baseline=evaluate(profile,false,policy,sample);
    const treatment=evaluate(profile,true,policy,sample);
    assert.deepEqual(baseline.initial,treatment.initial,'paired checkpoint changed outside sensory access');
    no.push(baseline); yes.push(treatment);
  }
  results[`${profile}/${policy}`] = { without:summarize(no), with:summarize(yes),
    example:{ without:no[0].trace.slice(0,8), with:yes[0].trace.slice(0,8) } };
}
console.log(JSON.stringify({pairsPerPolicyAndProfile:count, horizonFriendlyTurns:maxTurns, results},null,2));
