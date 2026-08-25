import React, { useEffect, useMemo, useState } from 'react';
import { getGeninBattleAsset, getGeninPortrait } from './geninAssets.js';
import './battlePreview.css';

const ITEM_OPTIONS = [
  { id: 'medicine', label: 'Field Medicine', detail: 'Restore 30 HP', kind: 'heal', amount: 30 },
  { id: 'chakra', label: 'Chakra Pill', detail: 'Restore 25 Chakra', kind: 'chakra', amount: 25 }
];

function cloneStats(stats) {
  return Object.fromEntries(Object.entries(stats).map(([id, value]) => [id, { ...value }]));
}

function makeAllies(run) {
  return [
    {
      id: 'jonin-player',
      faction: 'ally',
      type: 'jonin',
      name: 'Jonin (You)',
      shortName: 'Jonin',
      rank: 'Jonin',
      student: null
    },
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
    const maxHp = unit.type === 'jonin' ? 150 : 92 + (index * 4);
    const maxChakra = unit.type === 'jonin' ? 115 : 72 + (index * 5);
    return [unit.id, { hp: maxHp, maxHp, chakra: maxChakra, maxChakra, guarded: false }];
  }));
}

function makeEnemyStats(enemies) {
  const hpValues = [78, 92, 82];
  return Object.fromEntries(enemies.map((enemy, index) => [
    enemy.id,
    { hp: hpValues[index], maxHp: hpValues[index], chakra: 0, maxChakra: 0, guarded: false }
  ]));
}

function StatBar({ value, max, kind = 'hp' }) {
  const percentage = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={`combat-stat ${kind}`}>
      <div className="combat-stat-label"><span>{kind === 'hp' ? 'HP' : 'Chakra'}</span><b>{value}/{max}</b></div>
      <div className="combat-stat-track"><span style={{ width: `${percentage}%` }} /></div>
    </div>
  );
}

function visualState(stats, transientState) {
  if (!stats || stats.hp <= 0) return 'ko';
  if (transientState) return transientState;
  if (stats.guarded) return 'guard';
  if (stats.hp / stats.maxHp <= 0.3) return 'exhausted';
  return 'idle';
}

function resolveGeninArt(student, state) {
  const artSetId = student.visualProfile?.artSetId;
  return (
    getGeninBattleAsset(artSetId, 'rear', state) ||
    getGeninBattleAsset(artSetId, 'front', state) ||
    getGeninBattleAsset(artSetId, 'front', 'idle') ||
    getGeninPortrait(artSetId, 'neutral') ||
    null
  );
}

function GeninBattleFigure({ unit, stats, state, active, targetable, previewTarget, onClick }) {
  const art = resolveGeninArt(unit.student, state);
  return (
    <button
      type="button"
      className={`combat-ally genin ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${previewTarget ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0 && !previewTarget}
      aria-label={targetable ? `Target ${unit.name}` : unit.name}
    >
      <div className="combat-character-art">
        {art ? <img src={art} alt="" draggable="false" /> : <div className="combat-no-art">ART PENDING</div>}
      </div>
      <div className="combat-nameplate"><strong>{unit.shortName}</strong><span>{unit.rank}</span></div>
    </button>
  );
}

function JoninBattleFigure({ unit, stats, state, active, targetable, previewTarget, onClick }) {
  return (
    <button
      type="button"
      className={`combat-ally jonin ${state} ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${previewTarget ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0 && !previewTarget}
      aria-label={targetable ? 'Target your Jonin' : 'Your Jonin'}
    >
      <div className="combat-jonin-art">
        <div className="combat-jonin-head"><div className="combat-jonin-band" /></div>
        <div className="combat-jonin-body" />
      </div>
      <div className="combat-nameplate"><strong>{unit.shortName}</strong><span>Squad Leader</span></div>
    </button>
  );
}

function EnemyFigure({ unit, stats, state, active, targetable, previewTarget, onClick }) {
  const hpPercentage = Math.max(0, Math.round((stats.hp / stats.maxHp) * 100));
  return (
    <button
      type="button"
      className={`combat-enemy ${state} ${active ? 'active' : ''} ${targetable ? 'targetable' : ''} ${previewTarget ? 'preview-target' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}
      onClick={onClick}
      disabled={stats.hp <= 0}
      aria-label={targetable ? `Target ${unit.name}` : unit.name}
    >
      <div className="enemy-hp"><span style={{ width: `${hpPercentage}%` }} /></div>
      <div className="enemy-silhouette">
        <div className="enemy-silhouette-head" />
        <div className="enemy-silhouette-body" />
      </div>
      <div className="enemy-label"><strong>{unit.shortName}</strong><span>{stats.hp}/{stats.maxHp} HP</span></div>
    </button>
  );
}

function ActivePortrait({ unit }) {
  if (!unit) return null;
  if (unit.type === 'jonin') {
    return (
      <div className="active-portrait jonin-portrait">
        <div className="portrait-jonin-head"><div /></div>
        <div className="portrait-jonin-body" />
      </div>
    );
  }
  const portrait = getGeninPortrait(unit.student.visualProfile?.artSetId, 'focused');
  return (
    <div className="active-portrait">
      {portrait ? <img src={portrait} alt="" draggable="false" /> : <span>?</span>}
    </div>
  );
}

export default function BattleArtPreview({ run, onBack }) {
  const allies = useMemo(() => makeAllies(run), [run]);
  const enemies = useMemo(() => makeEnemies(), []);
  const initialPartyStats = useMemo(() => makePartyStats(allies), [allies]);
  const initialEnemyStats = useMemo(() => makeEnemyStats(enemies), [enemies]);

  const turnOrder = useMemo(() => [
    allies[0].id,
    allies[1].id,
    enemies[0].id,
    allies[2].id,
    enemies[1].id,
    allies[3].id,
    enemies[2].id
  ], [allies, enemies]);

  const unitById = useMemo(() => Object.fromEntries(
    [...allies, ...enemies].map(unit => [unit.id, unit])
  ), [allies, enemies]);

  const [partyStats, setPartyStats] = useState(() => cloneStats(initialPartyStats));
  const [enemyStats, setEnemyStats] = useState(() => cloneStats(initialEnemyStats));
  const [turnIndex, setTurnIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [selectedCommand, setSelectedCommand] = useState(null);
  const [selectedTechnique, setSelectedTechnique] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [targetId, setTargetId] = useState(null);
  const [poseStates, setPoseStates] = useState({});
  const [actionBusy, setActionBusy] = useState(false);
  const [enemyBusy, setEnemyBusy] = useState(false);
  const [itemsLeft, setItemsLeft] = useState({ medicine: 2, chakra: 2 });
  const [logOpen, setLogOpen] = useState(true);
  const [combatLog, setCombatLog] = useState([
    'Roadside ambush! Three hostile bandits block the route.',
    'Your Jonin moves to the front while the Genin take formation.'
  ]);
  const [outcome, setOutcome] = useState(null);

  const activeUnit = unitById[turnOrder[turnIndex]];
  const activeStats = activeUnit?.faction === 'ally' ? partyStats[activeUnit.id] : enemyStats[activeUnit?.id];
  const isPlayerTurn = activeUnit?.faction === 'ally' && activeStats?.hp > 0 && !outcome;

  const activeTechniques = useMemo(() => {
    if (!activeUnit || activeUnit.faction !== 'ally') return [];
    if (activeUnit.type === 'jonin') {
      return [
        `${run.jonin.affinity} Release: Driving Burst`,
        'Body Flicker Feint'
      ];
    }
    const known = activeUnit.student.visible?.techniques || [];
    return known.length ? known.slice(0, 4) : ['Academy Chakra Technique'];
  }, [activeUnit, run.jonin.affinity]);

  const addLog = message => setCombatLog(current => [...current.slice(-7), message]);

  const clearTargeting = () => {
    setSelectedCommand(null);
    setSelectedTechnique(null);
    setSelectedItem(null);
    setTargetId(null);
  };

  const advanceTurn = () => {
    clearTargeting();
    setTurnIndex(current => {
      const next = (current + 1) % turnOrder.length;
      if (next === 0) setRound(value => value + 1);
      return next;
    });
  };

  useEffect(() => {
    if (outcome) return;
    const allEnemiesDown = enemies.every(enemy => (enemyStats[enemy.id]?.hp || 0) <= 0);
    const allAlliesDown = allies.every(ally => (partyStats[ally.id]?.hp || 0) <= 0);
    if (allEnemiesDown) setOutcome('victory');
    else if (allAlliesDown) setOutcome('defeat');
  }, [allies, enemies, enemyStats, partyStats, outcome]);

  useEffect(() => {
    if (outcome || !activeUnit || (activeStats?.hp || 0) > 0) return;
    const timer = window.setTimeout(() => advanceTurn(), 180);
    return () => window.clearTimeout(timer);
  }, [turnIndex, activeUnit, activeStats, outcome]);

  useEffect(() => {
    if (outcome || actionBusy || enemyBusy || activeUnit?.faction !== 'enemy' || (activeStats?.hp || 0) <= 0) return;

    let recoveryTimer = null;
    setEnemyBusy(true);
    const attackTimer = window.setTimeout(() => {
      const livingAllies = allies.filter(ally => (partyStats[ally.id]?.hp || 0) > 0);
      if (!livingAllies.length) {
        setEnemyBusy(false);
        return;
      }

      const target = livingAllies[(round + turnIndex) % livingAllies.length];
      const targetStats = partyStats[target.id];
      const rawDamage = 13 + ((round + turnIndex) % 6);
      const damage = targetStats.guarded ? Math.max(1, Math.floor(rawDamage * 0.45)) : rawDamage;
      const guardText = targetStats.guarded ? ' through Guard' : '';

      setPoseStates(current => ({ ...current, [activeUnit.id]: 'attack', [target.id]: 'hitLight' }));
      setPartyStats(current => ({
        ...current,
        [target.id]: {
          ...current[target.id],
          hp: Math.max(0, current[target.id].hp - damage),
          guarded: false
        }
      }));
      addLog(`${activeUnit.name} strikes ${target.name} for ${damage} damage${guardText}.`);

      recoveryTimer = window.setTimeout(() => {
        setPoseStates(current => {
          const next = { ...current };
          delete next[activeUnit.id];
          delete next[target.id];
          return next;
        });
        setEnemyBusy(false);
        advanceTurn();
      }, 650);
    }, 650);

    return () => {
      window.clearTimeout(attackTimer);
      if (recoveryTimer) window.clearTimeout(recoveryTimer);
    };
  }, [activeUnit, activeStats, actionBusy, allies, enemyBusy, outcome, partyStats, round, turnIndex]);

  const selectCommand = command => {
    if (!isPlayerTurn || actionBusy || enemyBusy) return;
    setSelectedCommand(command);
    setSelectedTechnique(null);
    setSelectedItem(null);
    setTargetId(null);

    if (command === 'defend') {
      setActionBusy(true);
      setPartyStats(current => ({
        ...current,
        [activeUnit.id]: { ...current[activeUnit.id], guarded: true }
      }));
      setPoseStates(current => ({ ...current, [activeUnit.id]: 'guard' }));
      addLog(`${activeUnit.name} takes a guarded stance.`);
      window.setTimeout(() => {
        setPoseStates(current => {
          const next = { ...current };
          delete next[activeUnit.id];
          return next;
        });
        setActionBusy(false);
        advanceTurn();
      }, 500);
    }
  };

  const executeOffense = enemyId => {
    if (!activeUnit || !isPlayerTurn || actionBusy) return;
    const target = unitById[enemyId];
    const targetStats = enemyStats[enemyId];
    if (!target || !targetStats || targetStats.hp <= 0) return;

    const usingJutsu = selectedCommand === 'jutsu';
    const chakraCost = usingJutsu ? 15 : 0;
    if (usingJutsu && activeStats.chakra < chakraCost) {
      addLog(`${activeUnit.name} does not have enough Chakra for ${selectedTechnique}.`);
      return;
    }

    const damage = usingJutsu ? 32 : 21;
    const attackLabel = usingJutsu ? selectedTechnique : 'a basic attack';
    setActionBusy(true);
    setPoseStates(current => ({
      ...current,
      [activeUnit.id]: usingJutsu ? 'handSign' : 'attack',
      [enemyId]: usingJutsu ? 'hitHeavy' : 'hitLight'
    }));

    setEnemyStats(current => ({
      ...current,
      [enemyId]: { ...current[enemyId], hp: Math.max(0, current[enemyId].hp - damage) }
    }));
    if (chakraCost) {
      setPartyStats(current => ({
        ...current,
        [activeUnit.id]: { ...current[activeUnit.id], chakra: current[activeUnit.id].chakra - chakraCost }
      }));
    }
    addLog(`${activeUnit.name} uses ${attackLabel} on ${target.name} for ${damage} damage.`);

    window.setTimeout(() => {
      setPoseStates(current => {
        const next = { ...current };
        delete next[activeUnit.id];
        delete next[enemyId];
        return next;
      });
      setActionBusy(false);
      advanceTurn();
    }, 700);
  };

  const executeItem = allyId => {
    if (!selectedItem || !activeUnit || !isPlayerTurn || actionBusy) return;
    const item = ITEM_OPTIONS.find(option => option.id === selectedItem);
    const target = unitById[allyId];
    const stats = partyStats[allyId];
    if (!item || !target || !stats || stats.hp <= 0 || itemsLeft[item.id] <= 0) return;

    setActionBusy(true);
    setPartyStats(current => {
      const currentTarget = current[allyId];
      if (item.kind === 'heal') {
        return {
          ...current,
          [allyId]: { ...currentTarget, hp: Math.min(currentTarget.maxHp, currentTarget.hp + item.amount) }
        };
      }
      return {
        ...current,
        [allyId]: { ...currentTarget, chakra: Math.min(currentTarget.maxChakra, currentTarget.chakra + item.amount) }
      };
    });
    setItemsLeft(current => ({ ...current, [item.id]: current[item.id] - 1 }));
    setPoseStates(current => ({ ...current, [allyId]: 'victory' }));
    addLog(`${activeUnit.name} uses ${item.label} on ${target.name}.`);

    window.setTimeout(() => {
      setPoseStates(current => {
        const next = { ...current };
        delete next[allyId];
        return next;
      });
      setActionBusy(false);
      advanceTurn();
    }, 550);
  };

  const handleEnemyClick = enemyId => {
    if (!isPlayerTurn || actionBusy || enemyBusy) return;
    if (selectedCommand !== 'attack' && selectedCommand !== 'jutsu') return;
    if (selectedCommand === 'jutsu' && !selectedTechnique) return;
    if (targetId === enemyId) executeOffense(enemyId);
    else setTargetId(enemyId);
  };

  const handleAllyClick = allyId => {
    if (!isPlayerTurn || actionBusy || enemyBusy || selectedCommand !== 'item' || !selectedItem) return;
    if (targetId === allyId) executeItem(allyId);
    else setTargetId(allyId);
  };

  const resetEncounter = () => {
    setPartyStats(cloneStats(initialPartyStats));
    setEnemyStats(cloneStats(initialEnemyStats));
    setTurnIndex(0);
    setRound(1);
    setPoseStates({});
    setActionBusy(false);
    setEnemyBusy(false);
    setItemsLeft({ medicine: 2, chakra: 2 });
    setCombatLog([
      'Roadside ambush! Three hostile bandits block the route.',
      'Your Jonin moves to the front while the Genin take formation.'
    ]);
    setOutcome(null);
    clearTargeting();
  };

  const targetUnit = targetId ? unitById[targetId] : null;
  const targetStats = targetUnit?.faction === 'ally' ? partyStats[targetId] : enemyStats[targetId];
  const selectedItemData = ITEM_OPTIONS.find(option => option.id === selectedItem);
  const offenseReady = selectedCommand === 'attack' || (selectedCommand === 'jutsu' && selectedTechnique);
  const enemyTargeting = isPlayerTurn && offenseReady && !actionBusy && !enemyBusy;
  const allyTargeting = isPlayerTurn && selectedCommand === 'item' && selectedItem && !actionBusy && !enemyBusy;

  return (
    <main className="shell combat-page">
      <header className="combat-shell-header">
        <button className="ghost" onClick={onBack}>← Squad</button>
        <div className="combat-header-center">
          <span>DAWN VILLAGE</span>
          <b>COMBAT PROTOTYPE · M2A</b>
        </div>
        <button className="combat-reset" onClick={resetEncounter}>Reset Encounter</button>
      </header>

      <section className="combat-mission-header">
        <div>
          <p className="combat-kicker">D-Rank Field Encounter</p>
          <h1>Roadside Interception</h1>
          <p><b>Encounter:</b> Bandit Scouts · <b>Objective:</b> Break the ambush and secure the road.</p>
        </div>
        <div className="round-box"><span>ROUND</span><strong>{round}</strong></div>
      </section>

      <section className="combat-stage-shell">
        <div className="combat-stage">
          <div className="enemy-formation">
            {enemies.map(enemy => {
              const stats = enemyStats[enemy.id];
              const state = visualState(stats, poseStates[enemy.id]);
              return (
                <EnemyFigure
                  key={enemy.id}
                  unit={enemy}
                  stats={stats}
                  state={state}
                  active={activeUnit?.id === enemy.id}
                  targetable={!!enemyTargeting}
                  previewTarget={targetId === enemy.id}
                  onClick={() => handleEnemyClick(enemy.id)}
                />
              );
            })}
          </div>

          <div className="combat-distance-marker"><span>ENGAGEMENT ZONE</span></div>

          <div className="ally-formation">
            <div className="jonin-front-position">
              <JoninBattleFigure
                unit={allies[0]}
                stats={partyStats[allies[0].id]}
                state={visualState(partyStats[allies[0].id], poseStates[allies[0].id])}
                active={activeUnit?.id === allies[0].id}
                targetable={!!allyTargeting}
                previewTarget={targetId === allies[0].id}
                onClick={() => handleAllyClick(allies[0].id)}
              />
            </div>
            <div className="genin-back-line">
              {allies.slice(1).map(unit => (
                <GeninBattleFigure
                  key={unit.id}
                  unit={unit}
                  stats={partyStats[unit.id]}
                  state={visualState(partyStats[unit.id], poseStates[unit.id])}
                  active={activeUnit?.id === unit.id}
                  targetable={!!allyTargeting}
                  previewTarget={targetId === unit.id}
                  onClick={() => handleAllyClick(unit.id)}
                />
              ))}
            </div>
          </div>

          {outcome && (
            <div className={`combat-outcome ${outcome}`}>
              <span>{outcome === 'victory' ? 'ENCOUNTER CLEARED' : 'SQUAD DEFEATED'}</span>
              <strong>{outcome === 'victory' ? 'Road Secured' : 'Mission Failed'}</strong>
              <button onClick={resetEncounter}>Replay Prototype</button>
            </div>
          )}
        </div>

        <div className="turn-order-strip">
          <span className="turn-label">TURN ORDER</span>
          <div className="turn-chips">
            {turnOrder.map((id, index) => {
              const unit = unitById[id];
              const stats = unit.faction === 'ally' ? partyStats[id] : enemyStats[id];
              return (
                <div key={id} className={`turn-chip ${unit.faction} ${index === turnIndex ? 'active' : ''} ${stats.hp <= 0 ? 'ko' : ''}`}>
                  <b>{unit.shortName}</b><span>{unit.faction === 'ally' ? unit.rank : 'Enemy'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="combat-command-deck">
        <div className="active-unit-panel">
          <p className="combat-panel-label">ACTIVE SHINOBI</p>
          <div className="active-unit-top">
            <ActivePortrait unit={activeUnit?.faction === 'ally' ? activeUnit : null} />
            <div>
              <h2>{activeUnit?.faction === 'ally' ? activeUnit.name : 'Enemy Turn'}</h2>
              <p>{activeUnit?.faction === 'ally' ? `${activeUnit.rank} · ${activeUnit.type === 'jonin' ? run.jonin.primary : activeUnit.student.background}` : activeUnit?.name}</p>
            </div>
          </div>
          {activeUnit?.faction === 'ally' && activeStats && (
            <div className="active-bars">
              <StatBar value={activeStats.hp} max={activeStats.maxHp} kind="hp" />
              <StatBar value={activeStats.chakra} max={activeStats.maxChakra} kind="chakra" />
              <div className="status-row">
                <span className={activeStats.guarded ? 'on' : ''}>{activeStats.guarded ? 'Guarded' : 'Ready'}</span>
                {activeStats.hp / activeStats.maxHp <= 0.3 && activeStats.hp > 0 && <span className="warning">Low HP</span>}
              </div>
            </div>
          )}
          {activeUnit?.faction === 'enemy' && <p className="enemy-turn-note">Enemy action is resolving automatically…</p>}
        </div>

        <div className="action-preview-panel">
          <p className="combat-panel-label">ACTION / TARGET PREVIEW</p>
          {!isPlayerTurn && !outcome && <div className="preview-empty"><strong>Hold formation.</strong><span>The enemy has the initiative.</span></div>}
          {isPlayerTurn && !selectedCommand && <div className="preview-empty"><strong>Choose an action.</strong><span>Broad commands open the next decision.</span></div>}

          {isPlayerTurn && selectedCommand === 'attack' && !targetUnit && (
            <div className="preview-empty"><strong>Basic Attack</strong><span>Select an enemy. Tap the same enemy again to execute.</span></div>
          )}

          {isPlayerTurn && selectedCommand === 'jutsu' && !selectedTechnique && (
            <div className="subchoice-grid">
              {activeTechniques.map(technique => (
                <button key={technique} onClick={() => { setSelectedTechnique(technique); setTargetId(null); }}>
                  <strong>{technique}</strong><span>15 Chakra</span>
                </button>
              ))}
            </div>
          )}

          {isPlayerTurn && selectedCommand === 'jutsu' && selectedTechnique && !targetUnit && (
            <div className="preview-empty"><strong>{selectedTechnique}</strong><span>Select an enemy. Tap the same enemy again to execute.</span></div>
          )}

          {isPlayerTurn && selectedCommand === 'item' && !selectedItem && (
            <div className="subchoice-grid items">
              {ITEM_OPTIONS.map(item => (
                <button
                  key={item.id}
                  disabled={itemsLeft[item.id] <= 0}
                  onClick={() => { setSelectedItem(item.id); setTargetId(null); }}
                >
                  <strong>{item.label}</strong><span>{item.detail} · {itemsLeft[item.id]} left</span>
                </button>
              ))}
            </div>
          )}

          {isPlayerTurn && selectedCommand === 'item' && selectedItem && !targetUnit && (
            <div className="preview-empty"><strong>{selectedItemData?.label}</strong><span>Select an ally. Tap that ally again to use the item.</span></div>
          )}

          {targetUnit && (
            <div className="target-preview-card">
              <div><p>Target</p><h3>{targetUnit.name}</h3><span>{targetStats?.hp || 0}/{targetStats?.maxHp || 0} HP</span></div>
              <div className="preview-effect">
                {selectedCommand === 'attack' && <><b>21 damage</b><span>No Chakra cost</span></>}
                {selectedCommand === 'jutsu' && <><b>32 damage</b><span>15 Chakra · {selectedTechnique}</span></>}
                {selectedCommand === 'item' && <><b>{selectedItemData?.detail}</b><span>{selectedItemData?.label}</span></>}
              </div>
              <div className="tap-again">TAP TARGET AGAIN TO EXECUTE</div>
            </div>
          )}

          {outcome && <div className="preview-empty"><strong>{outcome === 'victory' ? 'Victory.' : 'Defeat.'}</strong><span>Reset the encounter to test another sequence.</span></div>}
        </div>

        <div className="command-panel">
          <p className="combat-panel-label">COMMANDS</p>
          <div className="command-buttons">
            <button disabled={!isPlayerTurn || actionBusy || enemyBusy} className={selectedCommand === 'attack' ? 'selected' : ''} onClick={() => selectCommand('attack')}><span>01</span><strong>Attack</strong><em>Basic strike</em></button>
            <button disabled={!isPlayerTurn || actionBusy || enemyBusy} className={selectedCommand === 'jutsu' ? 'selected' : ''} onClick={() => selectCommand('jutsu')}><span>02</span><strong>Jutsu</strong><em>Technique menu</em></button>
            <button disabled={!isPlayerTurn || actionBusy || enemyBusy} className={selectedCommand === 'item' ? 'selected' : ''} onClick={() => selectCommand('item')}><span>03</span><strong>Item</strong><em>Field supplies</em></button>
            <button disabled={!isPlayerTurn || actionBusy || enemyBusy} className={selectedCommand === 'defend' ? 'selected' : ''} onClick={() => selectCommand('defend')}><span>04</span><strong>Defend</strong><em>Reduce next hit</em></button>
          </div>
        </div>
      </section>

      <section className={`combat-log ${logOpen ? 'open' : ''}`}>
        <button className="combat-log-toggle" onClick={() => setLogOpen(value => !value)}>
          <span>COMBAT LOG</span><b>{logOpen ? '▾' : '▸'}</b>
        </button>
        {logOpen && <div className="combat-log-lines">{combatLog.slice().reverse().map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)}</div>}
      </section>

      <p className="combat-prototype-note">M2A prototype: temporary damage values and enemies. The purpose of this pass is the concept-aligned interaction loop, formation, targeting, battle states, and combat UI.</p>
    </main>
  );
}
