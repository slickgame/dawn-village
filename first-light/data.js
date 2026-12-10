'use strict';
// Dawn Village: First Light — static game data.

const STATS = ['Vitality', 'Strength', 'Agility', 'Chakra', 'Control', 'Perception', 'Resolve'];
const STAT_SHORT = { Vitality: 'VIT', Strength: 'STR', Agility: 'AGI', Chakra: 'CHK', Control: 'CTL', Perception: 'PER', Resolve: 'RES' };

const ELEMENTS = ['Fire', 'Water', 'Wind', 'Earth', 'Lightning'];
const ELEMENT_COLOR = { Fire: '#e0603a', Water: '#3d8fd6', Wind: '#6cc19a', Earth: '#b08a4f', Lightning: '#e6c84a' };
const ELEMENT_GLYPH = { Fire: '火', Water: '水', Wind: '風', Earth: '土', Lightning: '雷' };

const SEASON_WEEKS = 10; // week 10 is the Chunin Exam

// ---------- Techniques ----------
// target: enemy | allEnemies | frontEnemies | ally | downAlly | self | allAllies
// melee: can only reach the enemy front row while it stands.
const TECH = {
  strike:     { name: 'Strike', school: 'Basic', cost: 0, power: 10, stat: 'Strength', target: 'enemy', melee: true, desc: 'A trained close-quarters blow.' },
  kunai:      { name: 'Kunai Throw', school: 'Tools', cost: 0, power: 7, stat: 'Agility', target: 'enemy', desc: 'Reaches any row.' },
  guard:      { name: 'Guard', school: 'Basic', cost: 0, target: 'self', desc: 'Take half damage until your next turn. Enemies are drawn to you.', fx: { guard: 1 } },

  // Taijutsu
  driving:    { name: 'Driving Strike', school: 'Taijutsu', cost: 6, power: 18, stat: 'Strength', target: 'enemy', melee: true, desc: 'A committed, heavy blow.' },
  sweep:      { name: 'Sweeping Kick', school: 'Taijutsu', cost: 8, power: 9, stat: 'Strength', target: 'frontEnemies', melee: true, desc: 'Hits the whole enemy front row. May Slow.', fx: { slow: 0.4 } },
  dawnbreak:  { name: 'Dawnbreak Flurry', school: 'Taijutsu', cost: 12, power: 27, stat: 'Agility', target: 'enemy', melee: true, desc: 'A blinding chain of strikes.' },
  ironStance: { name: 'Iron Stance', school: 'Taijutsu', cost: 5, target: 'self', desc: 'Guard and gain Armor for 2 turns.', fx: { guard: 1, armor: 2 } },

  // Genjutsu
  falseSound: { name: 'False Sound', school: 'Genjutsu', cost: 7, target: 'enemy', stat: 'Control', desc: 'Target loses its next turn unless it resists with Resolve.', fx: { genStun: 1 } },
  phantom:    { name: 'Phantom Double', school: 'Genjutsu', cost: 6, target: 'self', desc: 'Evasion Up for 2 turns.', fx: { evasion: 2 } },
  dreadVeil:  { name: 'Dread Veil', school: 'Genjutsu', cost: 12, target: 'allEnemies', stat: 'Control', desc: 'All enemies are Blinded for 2 turns (−30% accuracy).', fx: { blind: 2 } },

  // Fire
  ember:      { name: 'Ember Volley', school: 'Ninjutsu', element: 'Fire', cost: 7, power: 14, stat: 'Control', target: 'enemy', desc: 'Fire. May Burn.', fx: { burn: 0.35 } },
  flameArc:   { name: 'Flame Arc', school: 'Ninjutsu', element: 'Fire', cost: 14, power: 9, stat: 'Control', target: 'allEnemies', desc: 'Fire. Hits all enemies, even hidden ones.' },
  // Water
  waterLash:  { name: 'Water Lash', school: 'Ninjutsu', element: 'Water', cost: 7, power: 13, stat: 'Control', target: 'enemy', desc: 'Water. May Slow.', fx: { slow: 0.4 } },
  mistVeil:   { name: 'Mist Veil', school: 'Ninjutsu', element: 'Water', cost: 12, target: 'allAllies', desc: 'Water. The squad becomes Hidden for 1 turn.', fx: { hidden: 1 } },
  // Wind
  galeBlade:  { name: 'Gale Blade', school: 'Ninjutsu', element: 'Wind', cost: 7, power: 15, stat: 'Control', target: 'enemy', desc: 'Wind. High critical chance.', crit: 20 },
  galeShove:  { name: 'Gale Shove', school: 'Ninjutsu', element: 'Wind', cost: 6, power: 7, stat: 'Control', target: 'enemy', desc: 'Wind. Pushes a front-row enemy to the back row.', fx: { push: 1 } },
  // Earth
  stoneSkin:  { name: 'Stone Skin', school: 'Ninjutsu', element: 'Earth', cost: 8, target: 'ally', desc: 'Earth. Ally gains Armor for 3 turns (−35% damage).', fx: { armor: 3 } },
  rockfall:   { name: 'Rockfall', school: 'Ninjutsu', element: 'Earth', cost: 10, power: 19, stat: 'Control', target: 'enemy', desc: 'Earth. Heavy single-target damage.' },
  // Lightning
  spark:      { name: 'Spark Needle', school: 'Ninjutsu', element: 'Lightning', cost: 7, power: 13, stat: 'Control', target: 'enemy', desc: 'Lightning. May Stun.', fx: { stun: 0.25 } },
  chainBolt:  { name: 'Chain Bolt', school: 'Ninjutsu', element: 'Lightning', cost: 14, power: 9, stat: 'Control', target: 'allEnemies', desc: 'Lightning. Hits all enemies, even hidden ones.' },

  // Specialties
  mend:       { name: 'Mending Palm', school: 'Medical', cost: 9, heal: 22, stat: 'Control', target: 'ally', desc: 'Restore HP to a standing ally.' },
  stabilize:  { name: 'Stabilize', school: 'Medical', cost: 6, target: 'downAlly', desc: 'Revive a downed ally at 30% HP and stop their bleed-out.' },
  pulse:      { name: 'Chakra Pulse', school: 'Sensory', cost: 5, target: 'self', desc: 'Detect every Hidden enemy and Mark the weakest (+25% damage taken).', fx: { pulse: 1 } },
  weakRead:   { name: 'Weakness Read', school: 'Sensory', cost: 6, target: 'enemy', desc: 'Mark an enemy for 3 turns (+25% damage taken). Reveals it if Hidden.', fx: { mark: 3 }, ignoresHidden: true },
  wireSnare:  { name: 'Wire Snare', school: 'Tools', cost: 4, power: 5, stat: 'Agility', target: 'enemy', desc: 'Damage and a guaranteed Slow.', fx: { slow: 1 } },
  tagVolley:  { name: 'Tag Volley', school: 'Tools', cost: 10, power: 11, stat: 'Agility', target: 'allEnemies', desc: 'Paper-bomb kunai across the field.' },

  // Bloodline awakenings (from the planning docs' founding clans)
  firstlight: { name: 'Firstlight Eye', school: 'Bloodline', cost: 8, target: 'self', desc: 'Akarai. See chakra flare before it moves: Evasion Up 2 turns, detect all Hidden enemies.', fx: { evasion: 2, pulse: 1 } },
  emberheart: { name: 'Emberheart Vent', school: 'Bloodline', element: 'Fire', cost: 10, power: 30, stat: 'Strength', target: 'enemy', melee: true, desc: 'Hibane. Vent stored heat. Costs 10% of your own HP.', selfDmg: 0.1 },
  resonance:  { name: 'Resonance Quake', school: 'Bloodline', element: 'Earth', cost: 12, power: 12, stat: 'Control', target: 'frontEnemies', desc: 'Isonari. Shake the ground: front-row enemies may be Stunned.', fx: { stun: 0.45 } },
  veilblood:  { name: 'Veilblood Haze', school: 'Bloodline', cost: 10, target: 'allAllies', desc: 'Kasumori. Squad becomes Hidden and gains Evasion Up.', fx: { hidden: 1, evasion: 2 } },
  pulseweave: { name: 'Pulseweave Tether', school: 'Bloodline', cost: 9, heal: 18, stat: 'Control', target: 'allAllies', desc: 'Senkai. Filaments stitch the squad: heal all standing allies.' },
  imprint:    { name: 'Imprint Sense', school: 'Bloodline', cost: 6, target: 'allEnemies', desc: 'Kisara. Read the residue: Mark all enemies for 2 turns.', fx: { mark: 2 }, ignoresHidden: true },

  // Enemy-only
  club:       { name: 'Heavy Club', school: 'Basic', cost: 0, power: 15, stat: 'Strength', target: 'enemy', melee: true },
  arrow:      { name: 'Arrow', school: 'Tools', cost: 0, power: 9, stat: 'Agility', target: 'enemy' },
  volley:     { name: 'Arrow Rain', school: 'Tools', cost: 0, power: 6, stat: 'Agility', target: 'allEnemies' },
  needle:     { name: 'Poison Needle', school: 'Tools', cost: 0, power: 7, stat: 'Agility', target: 'enemy', fx: { burn: 0.6 } },
  gore:       { name: 'Gore', school: 'Basic', cost: 0, power: 16, stat: 'Strength', target: 'enemy', melee: true },
  trample:    { name: 'Trample', school: 'Basic', cost: 0, power: 10, stat: 'Strength', target: 'frontEnemies', melee: true },
  warcry:     { name: 'War Cry', school: 'Basic', cost: 0, target: 'allAllies', fx: { cleanse: 1, armor: 2 } },
};

// Which techniques a character can grow into.
const SCHOOL_POOL = {
  Taijutsu: ['driving', 'sweep', 'ironStance', 'dawnbreak'],
  Genjutsu: ['falseSound', 'phantom', 'dreadVeil'],
  Fire: ['ember', 'flameArc'],
  Water: ['waterLash', 'mistVeil'],
  Wind: ['galeBlade', 'galeShove'],
  Earth: ['rockfall', 'stoneSkin'],
  Lightning: ['spark', 'chainBolt'],
  Medical: ['mend', 'stabilize'],
  Sensory: ['pulse', 'weakRead'],
  Tools: ['wireSnare', 'tagVolley'],
};

// ---------- Combination Jutsu (Follow-Up model: element A primes, element B completes) ----------
const COMBOS = {
  'Fire+Wind':       { name: 'Wildfire Gale', mult: 1.6, splash: 0.4, fx: { burn: 1 }, desc: 'Wind feeds the flame: big damage, fire spreads to every enemy.' },
  'Lightning+Water': { name: 'Storm Current', mult: 1.4, splash: 0.3, fx: { stun: 1 }, desc: 'Current runs through the soaked target: guaranteed Stun, arcs to all.' },
  'Earth+Water':     { name: 'Mudslide Bind', mult: 1.4, fx: { slow: 1, defDown: 3 }, desc: 'Mud locks the legs: Slow and Defense Down.' },
  'Earth+Fire':      { name: 'Molten Shards', mult: 1.7, fx: { defDown: 3 }, desc: 'Superheated stone shatters armor.' },
  'Lightning+Wind':  { name: 'Thunder Gale', mult: 1.8, crit: true, desc: 'A storm-front strike that always crits.' },
  'Fire+Water':      { name: 'Scalding Veil', mult: 1.2, splash: 0.25, fx: { blind: 2 }, desc: 'Steam scalds and blinds the whole field.' },
  'Earth+Lightning': { name: 'Grounded Spike', mult: 1.5, fx: { stun: 1 }, desc: 'Charge grounded through stone: guaranteed Stun.' },
  'Water+Wind':      { name: 'Hail Squall', mult: 1.3, splash: 0.5, desc: 'Freezing shards sweep every enemy.' },
  'Earth+Wind':      { name: 'Dust Devil', mult: 1.3, fx: { blind: 3, slow: 1 }, desc: 'Grit and gale: Blind and Slow.' },
  'Fire+Lightning':  { name: 'Plasma Lance', mult: 2.0, desc: 'Raw, devastating single-target damage.' },
};
const comboKey = (a, b) => [a, b].sort().join('+');

// ---------- Characters ----------
const GIVEN = ['Aoi', 'Haru', 'Ren', 'Sora', 'Kei', 'Mio', 'Taro', 'Yuki', 'Nao', 'Ichika', 'Riku', 'Hotaru', 'Shun', 'Kaede', 'Jun', 'Asa', 'Toma', 'Rui', 'Natsu', 'Emi', 'Kou', 'Saki', 'Daigo', 'Fumi', 'Gin', 'Hibiki', 'Iori', 'Koto', 'Michi', 'Noa'];
const FAMILY = ['Tsuge', 'Morioka', 'Hanabusa', 'Kuze', 'Ogiwara', 'Sakuma', 'Teshima', 'Yatsu', 'Wakaba', 'Nogi', 'Ebara', 'Kasai', 'Shirane', 'Midori', 'Fujima', 'Amane'];
const CLANS = {
  Akarai: { tech: 'firstlight', bias: 'Perception', blurb: 'Akarai blood: a dormant Firstlight Eye may wake.' },
  Hibane: { tech: 'emberheart', bias: 'Vitality', blurb: 'Hibane blood: Emberheart heat runs in the family.', element: 'Fire' },
  Isonari: { tech: 'resonance', bias: 'Control', blurb: 'Isonari blood: they say the ground hums for them.', element: 'Earth' },
  Kasumori: { tech: 'veilblood', bias: 'Agility', blurb: 'Kasumori blood: Veilblood haze, if it ever wakes.' },
  Senkai: { tech: 'pulseweave', bias: 'Control', blurb: 'Senkai blood: Pulseweave filaments, maybe.' },
  Kisara: { tech: 'imprint', bias: 'Perception', blurb: 'Kisara blood: Imprint Sense could surface.' },
};

const PERSONALITIES = {
  Reckless: { note: 'Charges in before the plan is finished. Hits harder; sometimes acts on impulse.', effect: '+10% damage. 15% chance to charge in with their strongest attack.' },
  Steady:   { note: 'Calm under pressure, rarely rattled.', effect: 'Immune to genjutsu stun.' },
  Loyal:    { note: 'Fiercely protective of their teammates.', effect: '+30% damage against the enemy that downed a friend.' },
  Proud:    { note: 'Wants to prove they belong. Shines when things are going well.', effect: '+15% damage while above 70% HP.' },
  Gentle:   { note: 'Notices when others are hurting.', effect: 'Healing +30%. Bonds grow faster.' },
  Cautious: { note: 'Looks twice before every step.', effect: 'May Guard on instinct when badly hurt. +10% evasion.' },
};

// Hidden traits. Each is revealed the first time it matters in play.
const TRAITS = {
  NaturalSensor: { name: 'Natural Sensor', good: true, desc: 'Automatically detects Hidden enemies at the start of battle.' },
  FineChakra:    { name: 'Fine Chakra', good: true, desc: 'Techniques cost 30% less chakra.' },
  IronNerves:    { name: 'Iron Nerves', good: true, desc: 'Cannot be stunned.' },
  LateBloomer:   { name: 'Late Bloomer', good: true, desc: 'From level 3, stat growth is doubled.' },
  SecondWind:    { name: 'Second Wind', good: true, desc: 'Once per battle, survives a lethal blow with 1 HP.' },
  WeaponProdigy: { name: 'Weapon Prodigy', good: true, desc: 'Kunai and Tools techniques deal +60% damage.' },
  QuickStudy:    { name: 'Quick Study', good: true, desc: '+50% experience.' },
  GlassBones:    { name: 'Glass Bones', good: false, desc: 'Takes 20% more damage.' },
  StageFright:   { name: 'Stage Fright', good: false, desc: '−15% accuracy in the Chunin Exam unless overcome by reaching level 4.' },
  SlowStarter:   { name: 'Slow Starter', good: false, desc: 'Acts last in the first round of every battle.' },
};

// ---------- Enemies ----------
const ENEMIES = {
  thug:    { name: 'Bandit Thug', hp: 44, row: 'front', stats: { Strength: 40, Agility: 30, Control: 20, Perception: 30, Resolve: 28 }, techs: ['strike', 'strike', 'club'] },
  archer:  { name: 'Bandit Archer', hp: 32, row: 'back', stats: { Strength: 24, Agility: 42, Control: 20, Perception: 44, Resolve: 28 }, techs: ['arrow', 'arrow', 'volley'] },
  scout:   { name: 'Rogue Scout', hp: 30, row: 'back', hidden: true, stats: { Strength: 28, Agility: 50, Control: 30, Perception: 46, Resolve: 34 }, techs: ['kunai', 'needle'] },
  boar:    { name: 'Tusked Boar', hp: 58, row: 'front', stats: { Strength: 46, Agility: 34, Control: 5, Perception: 30, Resolve: 40 }, techs: ['gore', 'trample'] },
  nin:     { name: 'Missing-nin', hp: 62, row: 'front', element: true, stats: { Strength: 42, Agility: 46, Control: 48, Perception: 42, Resolve: 46 }, techs: ['strike', 'kunai', 'ELEM'] },
  captain: { name: 'Bandit Captain', hp: 120, row: 'front', boss: true, stats: { Strength: 54, Agility: 40, Control: 30, Perception: 40, Resolve: 50 }, techs: ['club', 'club', 'strike', 'warcry'] },
  smuggler:{ name: 'Ford Smuggler', hp: 40, row: 'front', stats: { Strength: 36, Agility: 40, Control: 28, Perception: 36, Resolve: 30 }, techs: ['strike', 'needle', 'kunai'] },
  hound:   { name: 'Tracking Hound', hp: 34, row: 'front', stats: { Strength: 34, Agility: 52, Control: 5, Perception: 60, Resolve: 30 }, techs: ['gore', 'strike'] },
};

// Rival genin for the Chunin Exam (from the neighbouring village of Ashfall).
const RIVALS_R1 = [
  { name: 'Kurogane Seto', element: 'Earth', row: 'front', hp: 80, stats: { Strength: 52, Agility: 40, Control: 44, Perception: 38, Resolve: 50 }, techs: ['strike', 'driving', 'rockfall', 'ironStance'] },
  { name: 'Hiyori Seto', element: 'Wind', row: 'back', hp: 64, stats: { Strength: 30, Agility: 54, Control: 52, Perception: 46, Resolve: 40 }, techs: ['kunai', 'galeBlade', 'galeShove'] },
  { name: 'Mabuchi Ryo', element: 'Lightning', row: 'back', hp: 60, stats: { Strength: 34, Agility: 50, Control: 50, Perception: 52, Resolve: 42 }, techs: ['kunai', 'spark', 'chainBolt', 'falseSound'] },
];
const RIVALS_R2 = [
  { name: 'Ayame of the Tide', element: 'Water', row: 'front', hp: 96, stats: { Strength: 50, Agility: 56, Control: 58, Perception: 50, Resolve: 56 }, techs: ['strike', 'waterLash', 'dawnbreak', 'mend'] },
  { name: 'Tatsuo Brand', element: 'Fire', row: 'front', hp: 104, stats: { Strength: 60, Agility: 44, Control: 54, Perception: 44, Resolve: 52 }, techs: ['driving', 'ember', 'flameArc', 'strike'] },
  { name: 'Silent Nene', element: 'Wind', row: 'back', hp: 70, hidden: true, stats: { Strength: 36, Agility: 62, Control: 60, Perception: 60, Resolve: 54 }, techs: ['kunai', 'galeBlade', 'dreadVeil', 'needle'] },
];

// ---------- Field events (who handles it matters) ----------
const EVENTS = {
  axle: { title: 'The Axle Snaps', text: 'Halfway down the terrace road the client\'s cart lurches. One wheel is off, the oxen are spooked, and something big is crashing through the brush.',
    options: [
      { label: 'Lift the cart and fix the wheel', stat: 'Strength', dc: 42, ok: { text: 'The wheel goes back on. The grateful merchant adds a tip.', ryo: 60 }, bad: { text: 'The cart slips and pins a leg for a moment.', hurt: 12 } },
      { label: 'Track what spooked the oxen', stat: 'Perception', dc: 48, ok: { text: 'Fresh tusk marks. You know exactly where it will come from.', firstStrike: true }, bad: { text: 'The trail goes cold. Whatever it is, it knows where you are.', ambushed: true } },
    ] },
  fork: { title: 'A Fork in Lantern Road', text: 'The road splits. The east path is quick but runs through a narrow cut; the west path is long and open.',
    options: [
      { label: 'Scout the narrow cut first', stat: 'Perception', dc: 50, ok: { text: 'Two archers are crouched on the ridge. Not anymore: you have them spotted.', firstStrike: true, reveal: true }, bad: { text: 'Nothing obvious. Then the first arrow lands.', ambushed: true } },
      { label: 'Race through before anyone notices', stat: 'Agility', dc: 52, ok: { text: 'You are through and set before they are.', firstStrike: true }, bad: { text: 'Someone trips a wire. Everyone is scattered.', hurt: 8, ambushed: true } },
      { label: 'Take the long road', stat: null, ok: { text: 'Safe, slow, and an unremarkable fight at the end of it.' } },
    ] },
  wounded: { title: 'A Wounded Traveler', text: 'A courier lies by the roadside, bleeding from an arrow wound. Stopping costs time and the client is impatient.',
    options: [
      { label: 'Treat the wound', stat: 'Control', dc: 45, ok: { text: 'Clean work. Word of it reaches the Mission House.', rep: 3 }, bad: { text: 'You stop the bleeding, barely. The client grumbles.', ryo: -40 } },
      { label: 'Ask who did this', stat: 'Resolve', dc: 40, ok: { text: 'Through gritted teeth the courier describes the ambushers. You know their positions.', reveal: true }, bad: { text: 'They are too shaken to talk.' } },
      { label: 'Keep moving', stat: null, ok: { text: 'The client is pleased. Someone on the squad is not.', ryo: 30, bond: -4 } },
    ] },
  ford: { title: 'Senkai Ford at Night', text: 'Lantern light on the far bank. Smugglers unloading crates under a Senkai trade mark... or a forged one.',
    options: [
      { label: 'Cast a quiet genjutsu on the lookout', stat: 'Control', dc: 52, ok: { text: 'The lookout dozes off mid-sentence. One fewer to fight.', removeOne: true }, bad: { text: 'The lookout shakes it off and shouts.', ambushed: true } },
      { label: 'Wade across under cover of the current', stat: 'Agility', dc: 48, ok: { text: 'You come up behind them.', firstStrike: true }, bad: { text: 'The current drags someone into the rocks.', hurt: 10 } },
      { label: 'Read the trade mark before acting', stat: 'Perception', dc: 46, ok: { text: 'Forged. These are not Senkai couriers, so no political mess later.', rep: 2, firstStrike: true }, bad: { text: 'You cannot tell. You go in anyway.' } },
    ] },
  gate: { title: 'The Stronghold Gate', text: 'A palisade of sharpened logs, two sleepy guards, and a captain somewhere inside.',
    options: [
      { label: 'Scale the wall', stat: 'Agility', dc: 55, ok: { text: 'Over and in. The gate guards never see you.', removeOne: true }, bad: { text: 'A log rolls. Alarm bells.', ambushed: true } },
      { label: 'Break the gate open', stat: 'Strength', dc: 55, ok: { text: 'The bar snaps; the guards scatter before they can form up.', firstStrike: true }, bad: { text: 'It holds. Splinters everywhere.', hurt: 10 } },
      { label: 'Wait for the shift change', stat: 'Resolve', dc: 45, ok: { text: 'Patience. The new guards are half asleep.', removeOne: true }, bad: { text: 'Hours of waiting wear on everyone.', chakra: 15 } },
    ] },
  mist: { title: 'Fog on the Marsh', text: 'Thick fog rolls in. Somewhere ahead, someone is suppressing their chakra.',
    options: [
      { label: 'Feel for chakra in the fog', stat: 'Perception', dc: 56, ok: { text: 'There. And there. You know where they are hiding.', reveal: true }, bad: { text: 'The fog swallows everything.', ambushed: true } },
      { label: 'Steel the squad and push on', stat: 'Resolve', dc: 48, ok: { text: 'Nobody flinches. You arrive focused.', chakra: -10 }, bad: { text: 'Every shadow looks like a blade. Nerves fray.', chakra: 10 } },
    ] },
  hounds: { title: 'Baying in the Hills', text: 'Hounds have picked up your scent. Their handlers will not be far behind.',
    options: [
      { label: 'Mask your trail in the stream', stat: 'Control', dc: 50, ok: { text: 'The hounds lose the scent; you choose the ground.', firstStrike: true }, bad: { text: 'The hounds are on you before you are ready.', ambushed: true } },
      { label: 'Turn and stand your ground', stat: 'Strength', dc: 44, ok: { text: 'You set up on a rise. The hounds come to you.', firstStrike: true }, bad: { text: 'They hit the flank hard.', hurt: 10 } },
    ] },
};

// ---------- Missions ----------
const MISSIONS = [
  { id: 'cart', rank: 'D', name: 'Overturned Supply Cart', client: 'Ritsu, Stitch & Steel', text: 'Escort a supply cart down the terrace road to Tsukino Market.', event: 'axle', battles: [['boar']], ryo: 120, rep: 3 },
  { id: 'boars', rank: 'D', name: 'Boars in the Rice Terraces', client: 'Terrace Farmers', text: 'A pair of tusked boars is tearing up the new planting.', battles: [['boar', 'boar']], ryo: 130, rep: 3 },
  { id: 'lantern', rank: 'D', name: 'Lantern Road Patrol', client: 'Mission House', text: 'Walk the Lantern Road and deal with the bandits harassing travelers.', event: 'fork', battles: [['thug', 'archer']], ryo: 140, rep: 4 },
  { id: 'courier', rank: 'D', name: 'Courier\'s Route', client: 'Folded Reed Copyists', text: 'Carry public maps to the border post and back.', event: 'wounded', battles: [['thug', 'thug']], ryo: 130, rep: 3 },
  { id: 'ford', rank: 'C', name: 'Smugglers at Senkai Ford', client: 'Village Council', text: 'Break up a smuggling run at the ford before it becomes a political problem.', event: 'ford', battles: [['smuggler', 'smuggler', 'scout']], ryo: 250, rep: 6, minRep: 8 },
  { id: 'sighting', rank: 'C', name: 'Missing-nin Sighting', client: 'Mission House', text: 'A rogue shinobi has been seen near the eastern wells. Confirm and drive them off.', event: 'mist', battles: [['nin', 'scout']], ryo: 270, rep: 7, minRep: 8 },
  { id: 'hunters', rank: 'C', name: 'Hunted in the Hills', client: 'A frightened merchant', text: 'Escort a merchant who is being hunted by hired trackers.', event: 'hounds', battles: [['hound', 'hound', 'archer']], ryo: 230, rep: 6, minRep: 8 },
  { id: 'stronghold', rank: 'B', name: 'The Palisade Stronghold', client: 'Village Council', text: 'Clear a fortified bandit camp. Two engagements; no rest between them.', event: 'gate', battles: [['thug', 'thug', 'archer'], ['captain', 'archer', 'scout']], ryo: 460, rep: 12, minRep: 20 },
  { id: 'twinNin', rank: 'B', name: 'Hunters in the Mist', client: 'Kasumori Clan (quietly)', text: 'Two missing-nin are hunting a Kasumori courier. Get there first.', event: 'mist', battles: [['scout', 'scout', 'hound'], ['nin', 'nin']], ryo: 490, rep: 12, minRep: 20 },
];

const RANK_SCALE = { D: 1, C: 1.3, B: 1.6 };

const ITEMS = {
  pill:   { name: 'Soldier Pill', price: 60, desc: 'Restore 25 chakra.' },
  bandage:{ name: 'Field Bandage', price: 50, desc: 'Restore 30 HP, or revive a downed ally at 20% HP.' },
  smoke:  { name: 'Smoke Bomb', price: 80, desc: 'Guarantees a safe withdrawal from battle.' },
  tag:    { name: 'Explosive Tag', price: 90, desc: '28 damage to every enemy in the front row.' },
};

const MENTOR_STYLES = {
  Protective: 'Downed students bleed out one round slower. Squad starts each battle with Guard on the front row.',
  Demanding: 'Students gain +30% experience, but hospital stays last a week longer.',
  Patient: 'Students restore 8 chakra whenever they Guard. Bonds grow faster.',
};
