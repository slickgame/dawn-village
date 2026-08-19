import React, { useMemo, useState } from 'react';
import { getGeninAsset } from './geninAssets.js';
import { getAvailableActions, getCurrentActor, playerAct, restartCombat } from './combat.js';

function Crest({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 48" aria-label="Dawn Village crest">
      <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
        <line x1="10" y1="34" x2="54" y2="34" />
        <line x1="32" y1="22" x2="32" y2="10" />
        <line x1="21" y1="24" x2="15" y2="15" />
        <line x1="43" y1="24" x2="49" y2="15" />
      </g>
    </svg>
  );
}

function BattleArt({ actor }) {
  const [failed, setFailed] = useState(false);
  if (actor.kind === 'jonin') {
    return <div className="m3-jonin-art"><div className="m3-jonin-head"><span><Crest size={18}/></span></div><div className="m3-jonin-body"/></div>;
  }
  if (actor.kind === 'enemy') {
    return <div className={`m3-enemy-art role-${actor.role.toLowerCase()}`}><div className="m3-enemy-head"/><div className="m3-enemy-mask"/><div className="m3-enemy-body"/></div>;
  }

  const art = getGeninAsset(actor.sourceStudent, 'battle', actor.pose || 'idle') || getGeninAsset(actor.sourceStudent, 'battle', 'idle');
  if (art && !failed) return <img className="m3-character-img" src={art} alt={actor.name} onError={() => setFailed(true)} />;

  const portrait = getGeninAsset(actor.sourceStudent, 'portrait', 'neutral');
  if (portrait && !failed) return <img className="m3-character-img fallback" src={portrait} alt={actor.name} onError={() => setFailed(true)} />;

  return <div className="m3-placeholder-art"><span>{actor.name.slice(0, 1)}</span></div>;
}

function Meter({ label, value, max, kind }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return <div className={`m3-meter ${kind}`}><div className="m3-meter-label"><span>{label}</span><b>{Math.round(value)} / {Math.round(max)}</b></div><div className="m3-meter-track"><span style={{ width: `${pct}%` }}/></div></div>;
}

function FighterCard({ actor, current, selected, targetable, onTarget }) {
  const ko = actor.hp <= 0;
  return (
    <button
      type="button"
      className={`m3-fighter ${actor.side} ${current ? 'current' : ''} ${selected ? 'selected-target' : ''} ${targetable ? 'targetable' : ''} ${ko ? 'ko' : ''}`}
      onClick={() => targetable && onTarget?.(actor.id)}
      disabled={!targetable}
    >
      <div className="m3-fighter-art"><BattleArt actor={actor}/>{current && <span className="m3-turn-tag">TURN</span>}{selected && <span className="m3-target-tag">TARGET</span>}</div>
      <div className="m3-fighter-copy"><p className="m3-role">{actor.role}</p><h3>{actor.name}</h3>{ko ? <p className="m3-ko-label">Knocked Out</p> : <><Meter label="HP" value={actor.hp} max={actor.maxHp} kind="hp"/><Meter label="Chakra" value={actor.chakra} max={actor.maxChakra} kind="chakra"/><div className="m3-status-row">{actor.guarding && <span>Guarding</span>}{actor.weakened > 0 && <span>Disrupted</span>}</div></>}</div>
    </button>
  );
}

export default function CombatSandbox({ run, onClose }) {
  const [battle, setBattle] = useState(() => run ? restartCombat(run) : null);
  const [selectedTarget, setSelectedTarget] = useState(null);

  const current = battle ? getCurrentActor(battle) : null;
  const allies = battle?.combatants.filter(c => c.side === 'ally') || [];
  const enemies = battle?.combatants.filter(c => c.side === 'enemy') || [];
  const liveEnemies = enemies.filter(e => e.hp > 0);
  const effectiveTarget = liveEnemies.some(e => e.id === selectedTarget) ? selectedTarget : liveEnemies[0]?.id || null;
  const actions = useMemo(() => getAvailableActions(current), [current]);
  const selectedEnemy = enemies.find(e => e.id === effectiveTarget);

  const act = actionId => {
    if (!battle || !current || current.side !== 'ally' || battle.winner) return;
    setBattle(prev => playerAct(prev, actionId, effectiveTarget));
  };

  const replay = () => {
    if (!run) return;
    setSelectedTarget(null);
    setBattle(restartCombat(run));
  };

  if (!run || !battle) {
    return <div className="m3-backdrop"><section className="m3-shell m3-empty"><button className="m3-close" onClick={onClose}>×</button><p className="m3-eyebrow">M3 Combat Sandbox</p><h1>No active squad found.</h1><p>Create or continue a Dawn Village assignment first, then open the combat sandbox again.</p><button className="primary big" onClick={onClose}>Return</button></section></div>;
  }

  return (
    <div className="m3-backdrop">
      <main className="m3-shell">
        <header className="m3-header">
          <div className="m3-brand"><Crest size={38}/><div><p className="m3-eyebrow">M3 · Combat Sandbox</p><h1>Roadside Interception</h1><p>D-rank field test · 4 vs 3 · Round {battle.round}</p></div></div>
          <div className="m3-header-actions"><span className="m3-sandbox-note">NON-PERSISTENT TEST</span><button className="m3-close" onClick={onClose}>×</button></div>
        </header>

        <section className="m3-playtest-banner"><b>Playtest target:</b> Does choosing actions and targets feel readable? Do the Genin feel distinct in combat? Personality can occasionally override a command, but this sandbox cannot kill or permanently injure anyone.</section>

        <div className="m3-combat-layout">
          <section className="m3-battlefield">
            <div className="m3-side-label"><span>Opposition</span><small>Click a living enemy to change target</small></div>
            <div className="m3-fighter-row enemies">
              {enemies.map(actor => <FighterCard key={actor.id} actor={actor} current={current?.id === actor.id} selected={effectiveTarget === actor.id && actor.hp > 0} targetable={!battle.winner && current?.side === 'ally' && actor.hp > 0} onTarget={setSelectedTarget}/>) }
            </div>

            <div className="m3-field-divider"><span>ROAD</span></div>

            <div className="m3-side-label"><span>Squad {run.squadNumber}</span><small>Jonin + three Genin</small></div>
            <div className="m3-fighter-row allies">
              {allies.map(actor => <FighterCard key={actor.id} actor={actor} current={current?.id === actor.id} selected={false} targetable={false}/>) }
            </div>
          </section>

          <aside className="m3-log-panel">
            <div className="m3-log-title"><p className="m3-eyebrow">Battle Log</p><span>Round {battle.round}</span></div>
            <div className="m3-log">{battle.log.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</div>
          </aside>
        </div>

        {!battle.winner && current?.side === 'ally' && <section className="m3-command-panel">
          <div className="m3-command-copy"><p className="m3-eyebrow">Your Command</p><h2>{current.name}</h2><p>{current.kind === 'jonin' ? `${run.jonin.primary} specialist · ${run.jonin.affinity} affinity` : `${current.coreTrait} personality · ${current.role}`}</p><span>Target: <b>{selectedEnemy?.name || 'None'}</b></span></div>
          <div className="m3-actions">{actions.map(action => <button key={action.id} disabled={action.disabled} onClick={() => act(action.id)}><div><b>{action.label}</b>{action.cost > 0 && <span>{action.cost} chakra</span>}</div><small>{action.description}</small></button>)}</div>
        </section>}

        {battle.winner && <section className={`m3-outcome ${battle.winner === 'ally' ? 'victory' : 'defeat'}`}><p className="m3-eyebrow">Combat Test Complete</p><h2>{battle.winner === 'ally' ? 'Squad Victory' : 'Squad Defeated'}</h2><p>{battle.winner === 'ally' ? 'The roadside group is neutralized. No injuries or results are written back to the run yet.' : 'The squad is overwhelmed. Because this is the M3 sandbox, the loss has no permanent consequences.'}</p><div><button className="secondary big" onClick={replay}>Replay Encounter</button><button className="primary big" onClick={onClose}>Return to Game</button></div></section>}
      </main>
    </div>
  );
}
