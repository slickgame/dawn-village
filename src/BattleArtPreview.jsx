import React, { useEffect, useMemo, useState } from 'react';
import { getGeninAssets, getGeninBattleAsset, getGeninPortrait } from './geninAssets.js';
import { getJoninBattleAsset, getJoninExactRearAsset, getJoninPortrait } from './joninAssets.js';
import './battlePreview.css';

const ITEMS = [
  { id: 'medicine', label: 'Field Medicine', detail: 'Restore 30 HP', kind: 'heal', amount: 30 },
  { id: 'chakra', label: 'Chakra Pill', detail: 'Restore 25 Chakra', kind: 'chakra', amount: 25 }
];

const REAR_QA_GENIN = [
  { id: 'jonin', label: 'Player Jonin' },
  { id: 'kaori', label: 'Kaori' },
  { id: 'toma', label: 'Toma' },
  { id: 'minori', label: 'Minori' },
  { id: 'sora', label: 'Sora' },
  { id: 'kohana', label: 'Kohana' },
  { id: 'nobu', label: 'Nobu' },
  { id: 'kiko', label: 'Kiko' },
  { id: 'ren', label: 'Ren' },
  { id: 'sade', label: 'Sade' }
];

const REAR_QA_STATES = [
  { id: 'idle', label: 'Idle' },
  { id: 'attack', label: 'Attack' },
  { id: 'dodge', label: 'Dodge' },
  { id: 'guard', label: 'Guard' },
  { id: 'handSign', label: 'Hand Sign' },
  { id: 'hitLight', label: 'Hit' },
  { id: 'exhausted', label: 'Exhausted' },
  { id: 'knockedDown', label: 'Knocked Down' },
  { id: 'ko', label: 'KO' },
  { id: 'victory', label: 'Victory' }
];

const cloneStats = stats => Object.fromEntries(Object.entries(stats).map(([id, value]) => [id, { ...value }]));

function makeAllies(run) {
  return [
    { id: 'jonin-player', faction: 'ally', type: 'jonin', name: run.jonin.name?.trim() || 'Jonin (You)', shortName: (run.jonin.name?.trim() || 'Jonin').split(/\s+/)[0], rank: 'Jonin' },
    ...run.squad.map(student => ({
      id: student.id,
      faction: 'ally',
      type: 'genin',
      name: student.name,
      shortName: student.name.split(/\s+/)[0],
      rank: 'Genin',
      student
    }))
  ];
}

function makeEnemies() {
  return [
    { id: 'enemy-1', faction: 'enemy', type: 'enemy', name: 'Bandit Scout', shortName: 'Scout A', rank: 'Hostile' },
    { id: 'enemy-2', faction: 'enemy', type: 'enemy', name: 'Bandit Striker', shortName: 'Striker', rank: 'Hostile' },
    { id: 'enemy-3', faction: 'enemy', type: 'enemy', name: 'Bandit Scout', shortName: 'Scout B', rank: 'Hostile' }
  ];
}

function makePartyStats(allies) {
  return Object.fromEntries(allies.map((unit, index) => {
    const maxHp = unit.type === 'jonin' ? 150 : 92 + index * 4;
    const maxChakra = unit.type === 'jonin' ? 115 : 72 + index * 5;
    return [unit.id, { hp: maxHp, maxHp, chakra: maxChakra, maxChakra, guarded: false }];
  }));
}

function makeEnemyStats(enemies) {
  const hp = [78, 92, 82];
  return Object.fromEntries(enemies.map((enemy, index) => [enemy.id, {
    hp: hp[index], maxHp: hp[index], chakra: 0, maxChakra: 0, guarded: false
  }]));
}

function StatBar({ value, max, kind }) {
  const percent = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={`combat-stat ${kind}`}>
      <div className="combat-stat-label"><span>{kind === 'hp' ? 'HP' : 'Chakra'}</span><b>{value}/{max}</b></div>
      <div className="combat-stat-track"><span style={{ width: `${percent}%` }} /></div>
    </div>
  );
}

function visualState(stats, transient) {
  if (!stats || stats.hp <= 0) return 'ko';
  if (transient) return transient;
  if (stats.guarded) return 'guard';
  if (stats.hp / stats.maxHp <= 0.3) return 'exhausted';
  return 'idle';
}

function resolveGeninArt(student, state) {
  const id = student.visualProfile?.artSetId;
  return getGeninBattleAsset(id, 'rear', state)
    || getGeninBattleAsset(id, 'front', state)
    || getGeninBattleAsset(id, 'front', 'idle')
    || getGeninPortrait(id, 'neutral')
    || null;
}

function GeninFigure({ unit, stats, state, active, targetable, selected, onClick }) {
  const art = resolveGeninArt(unit.student, state);
  return (
    <button
      type="button"
      className={`combat-ally genin ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${selected ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0}
    >
      <div className="combat-character-art">{art ? <img src={art} alt="" draggable="false" /> : <div className="combat-no-art">ART PENDING</div>}</div>
      <div className="combat-nameplate"><strong>{unit.shortName}</strong><span>Genin</span></div>
    </button>
  );
}

function JoninFigure({ unit, stats, state, active, targetable, selected, onClick }) {
  const art = getJoninBattleAsset('rear', state);
  return (
    <button
      type="button"
      className={`combat-ally jonin ${state} ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${selected ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0}
    >
      <div className="combat-jonin-art">
        {art ? <img src={art} alt="" draggable="false" /> : <div className="combat-no-art">ART PENDING</div>}
      </div>
      <div className="combat-nameplate"><strong>{unit.shortName}</strong><span>Jonin · Squad Leader</span></div>
    </button>
  );
}

function EnemyFigure({ unit, stats, state, active, targetable, selected, onClick }) {
  const percent = Math.max(0, Math.round((stats.hp / stats.maxHp) * 100));
  return (
    <button
      type="button"
      className={`combat-enemy ${state} ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${selected ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0}
    >
      <div className="enemy-hp"><span style={{ width: `${percent}%` }} /></div>
      <div className="enemy-silhouette"><div className="enemy-silhouette-head" /><div className="enemy-silhouette-body" /></div>
      <div className="enemy-label"><strong>{unit.shortName}</strong><span>{stats.hp}/{stats.maxHp} HP</span></div>
    </button>
  );
}

function RearQaFigure({ artSetId, state }) {
  const character = REAR_QA_GENIN.find(entry => entry.id === artSetId);
  const stateLabel = REAR_QA_STATES.find(entry => entry.id === state)?.label || state;
  const art = artSetId === 'jonin'
    ? getJoninExactRearAsset(state)
    : getGeninAssets(artSetId)?.battle?.rear?.[state] || null;

  return (
    <div className="combat-ally genin rear-qa-figure">
      <div className="combat-character-art">
        {art ? <img src={art} alt="" draggable="false" /> : <div className="combat-no-art">MISSING REAR ART</div>}
      </div>
      <div className="combat-nameplate">
        <strong>{character?.label || artSetId}</strong>
        <span>QA · {stateLabel}</span>
      </div>
    </div>
  );
}

function ActivePortrait({ unit }) {
  if (!unit) return <div className="active-portrait"><span>—</span></div>;
  if (unit.type === 'jonin') {
    const portrait = getJoninPortrait();
    return <div className="active-portrait jonin-portrait">{portrait ? <img src={portrait} alt="" draggable="false" /> : <span>?</span>}</div>;
  }
  const portrait = getGeninPortrait(unit.student.visualProfile?.artSetId, 'focused');
  return <div className="active-portrait">{portrait ? <img src={portrait} alt="" draggable="false" /> : <span>?</span>}</div>;
}

export default function BattleArtPreview({ run, onBack }) {
  const allies = useMemo(() => makeAllies(run), [run]);
  const enemies = useMemo(makeEnemies, []);
  const initialParty = useMemo(() => makePartyStats(allies), [allies]);
  const initialEnemies = useMemo(() => makeEnemyStats(enemies), [enemies]);
  const turnOrder = useMemo(() => [
    allies[0].id, allies[1].id, enemies[0].id, allies[2].id, enemies[1].id, allies[3].id, enemies[2].id
  ], [allies, enemies]);
  const unitById = useMemo(() => Object.fromEntries([...allies, ...enemies].map(unit => [unit.id, unit])), [allies, enemies]);

  const [partyStats, setPartyStats] = useState(() => cloneStats(initialParty));
  const [enemyStats, setEnemyStats] = useState(() => cloneStats(initialEnemies));
  const [turnIndex, setTurnIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [command, setCommand] = useState(null);
  const [technique, setTechnique] = useState(null);
  const [itemId, setItemId] = useState(null);
  const [targetId, setTargetId] = useState(null);
  const [poses, setPoses] = useState({});
  const [busy, setBusy] = useState(false);
  const [itemsLeft, setItemsLeft] = useState({ medicine: 2, chakra: 2 });
  const [logOpen, setLogOpen] = useState(true);
  const [combatLog, setCombatLog] = useState([
    'Roadside ambush! Three hostile bandits block the route.',
    'Your Jonin moves to the front while the Genin take formation.'
  ]);
  const [outcome, setOutcome] = useState(null);
  const [rearQaOpen, setRearQaOpen] = useState(false);
  const [rearQaArtSetId, setRearQaArtSetId] = useState('jonin');
  const [rearQaState, setRearQaState] = useState('idle');

  const active = unitById[turnOrder[turnIndex]];
  const activeStats = active?.faction === 'ally' ? partyStats[active.id] : enemyStats[active?.id];
  const playerTurn = active?.faction === 'ally' && activeStats?.hp > 0 && !outcome;

  const techniques = useMemo(() => {
    if (!active || active.faction !== 'ally') return [];
    if (active.type === 'jonin') return [`${run.jonin.affinity} Release: Driving Burst`, 'Body Flicker Feint'];
    const known = active.student.visible?.techniques || [];
    return known.length ? known.slice(0, 4) : ['Academy Chakra Technique'];
  }, [active, run.jonin.affinity]);

  const log = message => setCombatLog(current => [...current.slice(-7), message]);
  const clearChoice = () => { setCommand(null); setTechnique(null); setItemId(null); setTargetId(null); };
  const clearPose = (...ids) => setPoses(current => {
    const next = { ...current };
    ids.forEach(id => delete next[id]);
    return next;
  });
  const advance = () => {
    clearChoice();
    setTurnIndex(current => {
      const next = (current + 1) % turnOrder.length;
      if (next === 0) setRound(value => value + 1);
      return next;
    });
  };

  useEffect(() => {
    if (outcome) return;
    if (enemies.every(enemy => enemyStats[enemy.id].hp <= 0)) setOutcome('victory');
    else if (allies.every(ally => partyStats[ally.id].hp <= 0)) setOutcome('defeat');
  }, [allies, enemies, enemyStats, partyStats, outcome]);

  useEffect(() => {
    if (outcome || !active || activeStats?.hp > 0 || busy) return;
    const timer = window.setTimeout(advance, 160);
    return () => window.clearTimeout(timer);
  }, [turnIndex, partyStats, enemyStats, outcome, busy]);

  // Deliberately keys enemy automation to turn identity, not partyStats/busy. That
  // prevents the enemy's own state updates from cancelling its resolution timers.
  useEffect(() => {
    if (outcome || active?.faction !== 'enemy' || activeStats?.hp <= 0) return;
    let recovery = null;
    setBusy(true);
    const attack = window.setTimeout(() => {
      const living = allies.filter(ally => partyStats[ally.id].hp > 0);
      if (!living.length) { setBusy(false); return; }
      const target = living[(round + turnIndex) % living.length];
      const targetStats = partyStats[target.id];
      const raw = 13 + ((round + turnIndex) % 6);
      const damage = targetStats.guarded ? Math.max(1, Math.floor(raw * .45)) : raw;
      setPoses(current => ({ ...current, [active.id]: 'attack', [target.id]: 'hitLight' }));
      setPartyStats(current => ({
        ...current,
        [target.id]: { ...current[target.id], hp: Math.max(0, current[target.id].hp - damage), guarded: false }
      }));
      log(`${active.name} strikes ${target.name} for ${damage} damage${targetStats.guarded ? ' through Guard' : ''}.`);
      recovery = window.setTimeout(() => {
        clearPose(active.id, target.id);
        setBusy(false);
        advance();
      }, 650);
    }, 650);
    return () => {
      window.clearTimeout(attack);
      if (recovery) window.clearTimeout(recovery);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnIndex, round, outcome]);

  const chooseCommand = next => {
    if (!playerTurn || busy) return;
    setCommand(next); setTechnique(null); setItemId(null); setTargetId(null);
    if (next !== 'defend') return;
    setBusy(true);
    setPartyStats(current => ({ ...current, [active.id]: { ...current[active.id], guarded: true } }));
    setPoses(current => ({ ...current, [active.id]: 'guard' }));
    log(`${active.name} takes a guarded stance.`);
    window.setTimeout(() => { clearPose(active.id); setBusy(false); advance(); }, 500);
  };

  const executeOffense = enemyId => {
    if (!playerTurn || busy) return;
    const target = unitById[enemyId];
    const targetStats = enemyStats[enemyId];
    if (!target || targetStats.hp <= 0) return;
    const jutsu = command === 'jutsu';
    const cost = jutsu ? 15 : 0;
    if (jutsu && activeStats.chakra < cost) { log(`${active.name} does not have enough Chakra for ${technique}.`); return; }
    const damage = jutsu ? 32 : 21;
    setBusy(true);
    setPoses(current => ({ ...current, [active.id]: jutsu ? 'handSign' : 'attack', [enemyId]: jutsu ? 'hitHeavy' : 'hitLight' }));
    setEnemyStats(current => ({ ...current, [enemyId]: { ...current[enemyId], hp: Math.max(0, current[enemyId].hp - damage) } }));
    if (cost) setPartyStats(current => ({ ...current, [active.id]: { ...current[active.id], chakra: current[active.id].chakra - cost } }));
    log(`${active.name} uses ${jutsu ? technique : 'a basic attack'} on ${target.name} for ${damage} damage.`);
    window.setTimeout(() => { clearPose(active.id, enemyId); setBusy(false); advance(); }, 700);
  };

  const executeItem = allyId => {
    if (!playerTurn || busy) return;
    const item = ITEMS.find(entry => entry.id === itemId);
    const target = unitById[allyId];
    const stats = partyStats[allyId];
    if (!item || !target || !stats || stats.hp <= 0 || itemsLeft[item.id] <= 0) return;
    setBusy(true);
    setPartyStats(current => {
      const value = current[allyId];
      return item.kind === 'heal'
        ? { ...current, [allyId]: { ...value, hp: Math.min(value.maxHp, value.hp + item.amount) } }
        : { ...current, [allyId]: { ...value, chakra: Math.min(value.maxChakra, value.chakra + item.amount) } };
    });
    setItemsLeft(current => ({ ...current, [item.id]: current[item.id] - 1 }));
    setPoses(current => ({ ...current, [allyId]: 'victory' }));
    log(`${active.name} uses ${item.label} on ${target.name}.`);
    window.setTimeout(() => { clearPose(allyId); setBusy(false); advance(); }, 550);
  };

  const clickEnemy = id => {
    if (!playerTurn || busy || !['attack', 'jutsu'].includes(command) || (command === 'jutsu' && !technique)) return;
    if (targetId === id) executeOffense(id); else setTargetId(id);
  };
  const clickAlly = id => {
    if (!playerTurn || busy || command !== 'item' || !itemId) return;
    if (targetId === id) executeItem(id); else setTargetId(id);
  };

  const reset = () => {
    setPartyStats(cloneStats(initialParty)); setEnemyStats(cloneStats(initialEnemies));
    setTurnIndex(0); setRound(1); setPoses({}); setBusy(false); setItemsLeft({ medicine: 2, chakra: 2 });
    setCombatLog(['Roadside ambush! Three hostile bandits block the route.', 'Your Jonin moves to the front while the Genin take formation.']);
    setOutcome(null); clearChoice();
  };

  const target = targetId ? unitById[targetId] : null;
  const targetStats = target?.faction === 'ally' ? partyStats[targetId] : enemyStats[targetId];
  const item = ITEMS.find(entry => entry.id === itemId);
  const canTargetEnemy = playerTurn && !busy && (command === 'attack' || (command === 'jutsu' && technique));
  const canTargetAlly = playerTurn && !busy && command === 'item' && itemId;
  const rearQaAssetPath = rearQaArtSetId === 'jonin' ? getJoninExactRearAsset(rearQaState) : getGeninAssets(rearQaArtSetId)?.battle?.rear?.[rearQaState] || null;

  return (
    <main className="shell combat-page">
      <header className="combat-shell-header">
        <button className="ghost" onClick={onBack}>← Squad</button>
        <div className="combat-header-center"><span>DAWN VILLAGE</span><b>COMBAT PROTOTYPE · M2A</b></div>
        <button className="combat-reset" onClick={reset}>Reset Encounter</button>
      </header>

      <section className="combat-mission-header">
        <div><p className="combat-kicker">D-Rank Field Encounter</p><h1>Roadside Interception</h1><p><b>Encounter:</b> Bandit Scouts · <b>Objective:</b> Break the ambush and secure the road.</p></div>
        <div className="round-box"><span>ROUND</span><strong>{round}</strong></div>
      </section>

      <section className="combat-stage-shell">
        <div className="combat-stage">
          <div className="enemy-formation">
            {enemies.map(enemy => <EnemyFigure key={enemy.id} unit={enemy} stats={enemyStats[enemy.id]} state={visualState(enemyStats[enemy.id], poses[enemy.id])} active={active?.id === enemy.id} targetable={!!canTargetEnemy} selected={targetId === enemy.id} onClick={() => clickEnemy(enemy.id)} />)}
          </div>
          <div className="combat-distance-marker"><span>ENGAGEMENT ZONE</span></div>
          <div className="ally-formation">
            {!rearQaOpen && <div className="jonin-front-position"><JoninFigure unit={allies[0]} stats={partyStats[allies[0].id]} state={visualState(partyStats[allies[0].id], poses[allies[0].id])} active={active?.id === allies[0].id} targetable={!!canTargetAlly} selected={targetId === allies[0].id} onClick={() => clickAlly(allies[0].id)} /></div>}
            <div className={`genin-back-line ${rearQaOpen ? 'rear-qa-active' : ''}`}>
              {rearQaOpen
                ? <RearQaFigure artSetId={rearQaArtSetId} state={rearQaState} />
                : allies.slice(1).map(unit => <GeninFigure key={unit.id} unit={unit} stats={partyStats[unit.id]} state={visualState(partyStats[unit.id], poses[unit.id])} active={active?.id === unit.id} targetable={!!canTargetAlly} selected={targetId === unit.id} onClick={() => clickAlly(unit.id)} />)}
            </div>
          </div>
          {outcome && <div className={`combat-outcome ${outcome}`}><span>{outcome === 'victory' ? 'ENCOUNTER CLEARED' : 'SQUAD DEFEATED'}</span><strong>{outcome === 'victory' ? 'Road Secured' : 'Mission Failed'}</strong><button onClick={reset}>Replay Prototype</button></div>}
        </div>

        <div className="turn-order-strip">
          <span className="turn-label">TURN ORDER</span>
          <div className="turn-chips">{turnOrder.map((id, index) => {
            const unit = unitById[id]; const stats = unit.faction === 'ally' ? partyStats[id] : enemyStats[id];
            return <div key={id} className={`turn-chip ${unit.faction} ${index === turnIndex ? 'active' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}><b>{unit.shortName}</b><span>{unit.faction === 'ally' ? unit.rank : 'Enemy'}</span></div>;
          })}</div>
        </div>
      </section>

      <section className={`rear-qa-panel ${rearQaOpen ? 'open' : ''}`}>
        <div className="rear-qa-header">
          <div>
            <p className="combat-panel-label">DEV · REAR ART QA</p>
            <strong>{rearQaOpen ? 'Inspect one shinobi at battle scale.' : 'Rear-pose inspection controls'}</strong>
            <span>QA mode reads the exact rear mapping with no idle or front fallback.</span>
          </div>
          <button type="button" onClick={() => setRearQaOpen(value => !value)}>
            {rearQaOpen ? 'Return to Combat View' : 'Open Rear Art QA'}
          </button>
        </div>
        {rearQaOpen && (
          <div className="rear-qa-controls">
            <label>
              <span>Character</span>
              <select value={rearQaArtSetId} onChange={event => setRearQaArtSetId(event.target.value)}>
                {REAR_QA_GENIN.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
              </select>
            </label>
            <div className="rear-qa-state-grid">
              {REAR_QA_STATES.map(entry => (
                <button
                  type="button"
                  key={entry.id}
                  className={rearQaState === entry.id ? 'selected' : ''}
                  onClick={() => setRearQaState(entry.id)}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <div className={`rear-qa-path ${rearQaAssetPath ? 'mapped' : 'missing'}`}>
              <span>{rearQaAssetPath ? 'Mapped file' : 'Missing mapping'}</span>
              <code>{rearQaAssetPath || `No exact rear asset registered for ${rearQaState}`}</code>
            </div>
          </div>
        )}
      </section>

      <section className="combat-command-deck">
        <div className="active-unit-panel">
          <p className="combat-panel-label">ACTIVE SHINOBI</p>
          <div className="active-unit-top"><ActivePortrait unit={active?.faction === 'ally' ? active : null} /><div><h2>{active?.faction === 'ally' ? active.name : 'Enemy Turn'}</h2><p>{active?.faction === 'ally' ? `${active.rank} · ${active.type === 'jonin' ? run.jonin.primary : active.student.background}` : active?.name}</p></div></div>
          {active?.faction === 'ally' && activeStats && <div className="active-bars"><StatBar value={activeStats.hp} max={activeStats.maxHp} kind="hp" /><StatBar value={activeStats.chakra} max={activeStats.maxChakra} kind="chakra" /><div className="status-row"><span className={activeStats.guarded ? 'on' : ''}>{activeStats.guarded ? 'Guarded' : 'Ready'}</span>{activeStats.hp / activeStats.maxHp <= .3 && activeStats.hp > 0 && <span className="warning">Low HP</span>}</div></div>}
          {active?.faction === 'enemy' && <p className="enemy-turn-note">Enemy action is resolving automatically…</p>}
        </div>

        <div className="action-preview-panel">
          <p className="combat-panel-label">ACTION / TARGET PREVIEW</p>
          {!playerTurn && !outcome && <div className="preview-empty"><strong>Hold formation.</strong><span>The enemy has the initiative.</span></div>}
          {playerTurn && !command && <div className="preview-empty"><strong>Choose an action.</strong><span>Broad commands open the next decision.</span></div>}
          {playerTurn && command === 'attack' && !target && <div className="preview-empty"><strong>Basic Attack</strong><span>Select an enemy. Tap the same enemy again to execute.</span></div>}
          {playerTurn && command === 'jutsu' && !technique && <div className="subchoice-grid">{techniques.map(name => <button key={name} onClick={() => { setTechnique(name); setTargetId(null); }}><strong>{name}</strong><span>15 Chakra</span></button>)}</div>}
          {playerTurn && command === 'jutsu' && technique && !target && <div className="preview-empty"><strong>{technique}</strong><span>Select an enemy. Tap the same enemy again to execute.</span></div>}
          {playerTurn && command === 'item' && !itemId && <div className="subchoice-grid items">{ITEMS.map(entry => <button key={entry.id} disabled={itemsLeft[entry.id] <= 0} onClick={() => { setItemId(entry.id); setTargetId(null); }}><strong>{entry.label}</strong><span>{entry.detail} · {itemsLeft[entry.id]} left</span></button>)}</div>}
          {playerTurn && command === 'item' && itemId && !target && <div className="preview-empty"><strong>{item?.label}</strong><span>Select an ally. Tap that ally again to use the item.</span></div>}
          {target && <div className="target-preview-card"><div><p>Target</p><h3>{target.name}</h3><span>{targetStats?.hp || 0}/{targetStats?.maxHp || 0} HP</span></div><div className="preview-effect">{command === 'attack' && <><b>21 damage</b><span>No Chakra cost</span></>}{command === 'jutsu' && <><b>32 damage</b><span>15 Chakra · {technique}</span></>}{command === 'item' && <><b>{item?.detail}</b><span>{item?.label}</span></>}</div><div className="tap-again">TAP TARGET AGAIN TO EXECUTE</div></div>}
          {outcome && <div className="preview-empty"><strong>{outcome === 'victory' ? 'Victory.' : 'Defeat.'}</strong><span>Reset the encounter to test another sequence.</span></div>}
        </div>

        <div className="command-panel">
          <p className="combat-panel-label">COMMANDS</p>
          <div className="command-buttons">
            <button disabled={!playerTurn || busy} className={command === 'attack' ? 'selected' : ''} onClick={() => chooseCommand('attack')}><span>01</span><strong>Attack</strong><em>Basic strike</em></button>
            <button disabled={!playerTurn || busy} className={command === 'jutsu' ? 'selected' : ''} onClick={() => chooseCommand('jutsu')}><span>02</span><strong>Jutsu</strong><em>Technique menu</em></button>
            <button disabled={!playerTurn || busy} className={command === 'item' ? 'selected' : ''} onClick={() => chooseCommand('item')}><span>03</span><strong>Item</strong><em>Field supplies</em></button>
            <button disabled={!playerTurn || busy} className={command === 'defend' ? 'selected' : ''} onClick={() => chooseCommand('defend')}><span>04</span><strong>Defend</strong><em>Reduce next hit</em></button>
          </div>
        </div>
      </section>

      <section className={`combat-log ${logOpen ? 'open' : ''}`}>
        <button className="combat-log-toggle" onClick={() => setLogOpen(value => !value)}><span>COMBAT LOG</span><b>{logOpen ? '▾' : '▸'}</b></button>
        {logOpen && <div className="combat-log-lines">{combatLog.slice().reverse().map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}</div>}
      </section>
      <p className="combat-prototype-note">M2A prototype: temporary damage values and enemies. This pass tests the concept-aligned formation, double-tap targeting, turn flow, battle states, and command UI.</p>
    </main>
  );
}
