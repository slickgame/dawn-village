const files = import.meta.glob('./assets/training/icons/*.png', {
  eager: true,
  query: '?url',
  import: 'default'
});

function iconFile(name) {
  return files[`./assets/training/icons/${name}.png`] || null;
}

export const TRAINING_ICONS = {
  vitality: iconFile('training_icon_vitality'),
  strength: iconFile('training_icon_strength'),
  agility: iconFile('training_icon_agility'),
  chakra: iconFile('training_icon_chakra'),
  control: iconFile('training_icon_chakra_control'),
  perception: iconFile('training_icon_perception'),
  resolve: iconFile('training_icon_resolve'),
  handSigns: iconFile('training_icon_hand_signs'),
  teamwork: iconFile('training_icon_teamwork'),
  fatigue: iconFile('training_icon_fatigue'),

  ninjutsu: iconFile('training_icon_ninjutsu'),
  taijutsu: iconFile('training_icon_taijutsu'),
  genjutsu: iconFile('training_icon_genjutsu'),
  weaponArts: iconFile('training_icon_weapon_arts'),
  restRecovery: iconFile('training_icon_rest_recovery'),
  jutsuMastery: iconFile('training_icon_jutsu_mastery'),
  joninSupervision: iconFile('training_icon_jonin_supervision'),
  externalTrainer: iconFile('training_icon_external_trainer'),
  timeDay: iconFile('training_icon_time_day'),
  injury: iconFile('training_icon_injury')
};

const ACTIVITY_ICONS = {
  vitality: 'vitality',
  strength: 'strength',
  agility: 'agility',
  chakra: 'chakra',
  control: 'control',
  perception: 'perception',
  resolve: 'resolve',
  handSigns: 'handSigns',
  guard: 'vitality',
  evasion: 'agility',
  ninjutsu: 'ninjutsu',
  taijutsu: 'taijutsu',
  genjutsu: 'genjutsu',
  weapons: 'weaponArts',
  jutsuMastery: 'jutsuMastery',
  affinity: 'chakra',
  rest: 'restRecovery'
};

const METHOD_ICONS = {
  solo: 'resolve',
  jonin: 'joninSupervision',
  trainer: 'externalTrainer'
};

export function getTrainingActivityIcon(activityId) {
  const key = ACTIVITY_ICONS[activityId];
  return key ? TRAINING_ICONS[key] : null;
}

export function getTrainingMethodIcon(methodId) {
  const key = METHOD_ICONS[methodId];
  return key ? TRAINING_ICONS[key] : null;
}

export function getSquadTrainingIcon() {
  return TRAINING_ICONS.teamwork;
}
