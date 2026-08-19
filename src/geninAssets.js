const join = (base, path) => `${base}/${path}`;

export const GENIN_VISUAL_LIBRARY = {
  kaori: {
    label: 'Kaori prototype set',
    base: '/assets/genin/Kaori/Kaori_Renamed_Game_Assets',
    portrait: 'portraits/kaori_portrait_neutral.png',
    fullBody: 'poses/kaori_fullbody_neutral_front.png',
    battle: {
      idle: 'battle/kaori_battle_side_idle.png',
      ninjutsu: 'battle/kaori_battle_side_ninjutsu_handsign.png',
      taijutsu: 'battle/kaori_battle_side_taijutsu_attack.png',
      ranged: 'battle/kaori_battle_side_ranged_throw.png',
      hitLight: 'battle/kaori_battle_side_hit_light.png',
      hitHeavy: 'battle/kaori_battle_side_hit_heavy.png',
      dodge: 'battle/kaori_battle_side_dodge.png',
      exhausted: 'battle/kaori_battle_side_exhausted.png',
      knockedDown: 'battle/kaori_battle_side_knocked_down.png',
      ko: 'battle/kaori_battle_side_ko_final.png'
    }
  },
  minori: {
    label: 'Minori prototype set',
    base: '/assets/genin/Minori/Minori_Renamed_Game_Assets',
    portrait: '28_minori_portrait_neutral.png',
    fullBody: '01_minori_front_relaxed_fullbody.png',
    battle: {
      idle: '07_minori_side_combat_idle_pose.png',
      ninjutsu: '08_minori_side_hand_sign_pose.png',
      taijutsu: '09_minori_side_palm_strike_pose.png',
      hitLight: '12_minori_hit_reaction_standing.png',
      hitHeavy: '21_minori_hit_reaction_heavy_clean.png',
      dodge: '14_minori_dodge_midair_pose.png',
      exhausted: '25_minori_exhausted_standing_clean.png',
      knockedDown: '26_minori_knocked_down_kneel_clean.png',
      ko: '27_minori_ko_prone_clean.png'
    }
  },
  toma: {
    label: 'Toma prototype set',
    base: '/assets/genin/Toma/Toma_Renamed',
    portrait: 'portraits/toma_portrait_neutral.png',
    fullBody: 'poses/toma_pose_relaxed_front.png',
    battle: {
      idle: 'battle/toma_battle_idle.png',
      ninjutsu: 'battle/toma_battle_ninjutsu_handsign.png',
      taijutsu: 'battle/toma_battle_taijutsu_attack.png',
      ranged: 'battle/toma_battle_ranged_throw.png',
      hitLight: 'battle/toma_battle_hit_light.png',
      hitHeavy: 'battle/toma_battle_hit_heavy.png',
      dodge: 'battle/toma_battle_dodge.png',
      exhausted: 'battle/toma_battle_exhausted.png',
      knockedDown: 'battle/toma_battle_knocked_down.png',
      ko: 'battle/toma_battle_ko_final.png'
    }
  }
};

export const PROTOTYPE_VISUAL_ORDER = ['kaori', 'minori', 'toma'];

export function ensurePrototypeVisuals(run) {
  if (!run?.squad) return run;
  return {
    ...run,
    squad: run.squad.map((student, index) => {
      const existing = student.visualProfile?.libraryAssetId;
      const libraryAssetId = existing || PROTOTYPE_VISUAL_ORDER[index % PROTOTYPE_VISUAL_ORDER.length];
      return {
        ...student,
        visualProfile: {
          ...(student.visualProfile || {}),
          libraryAssetId,
          designStatus: existing ? (student.visualProfile?.designStatus || 'prototype-library') : 'prototype-library'
        }
      };
    })
  };
}

export function getGeninAsset(student, kind = 'portrait', state = 'idle') {
  const id = student?.visualProfile?.libraryAssetId;
  const set = id ? GENIN_VISUAL_LIBRARY[id] : null;
  if (!set) return null;
  if (kind === 'portrait') return join(set.base, set.portrait);
  if (kind === 'fullBody') return join(set.base, set.fullBody);
  if (kind === 'battle') {
    const path = set.battle?.[state] || set.battle?.idle;
    return path ? join(set.base, path) : null;
  }
  return null;
}

export function getPrototypeVisualLabel(student) {
  const id = student?.visualProfile?.libraryAssetId;
  return id ? GENIN_VISUAL_LIBRARY[id]?.label || id : null;
}
