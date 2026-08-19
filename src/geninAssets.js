const join = (base, path) => `${base}/${path}`;

// These IDs describe art sources only. They are never character identities.
// Generated names, backgrounds, stats, traits, and affinities remain procedural.
// Nonbinary Genin may use either presentation while Girl/Boy labels must match the
// curated set's presentation. This keeps identity procedural without visibly
// mismatching a gendered prototype character design.
export const GENIN_VISUAL_LIBRARY = {
  kaori: {
    sourceName: 'Kaori',
    label: 'Kaori prototype art set',
    presentation: 'female',
    allowedGenders: ['Girl', 'Nonbinary'],
    base: '/assets/genin/Kaori/Kaori_Renamed_Game_Assets',
    portraits: {
      neutral: 'portraits/kaori_portrait_neutral.png',
      confident: 'portraits/kaori_portrait_confident.png',
      happy: 'portraits/kaori_portrait_happy.png',
      focused: 'portraits/kaori_portrait_default.png',
      angry: 'portraits/kaori_portrait_angry.png',
      injured: 'portraits/kaori_portrait_hurt.png',
      exhausted: 'portraits/kaori_portrait_exhausted.png'
    },
    poses: {
      neutral: 'poses/kaori_fullbody_neutral_front.png',
      combat: 'poses/kaori_combat_idle_front.png',
      ninjutsu: 'poses/kaori_ninjutsu_handsign_front.png',
      ready: 'poses/kaori_crouch_ready_front.png',
      victory: 'poses/kaori_victory_recovery_front.png'
    },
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
    sourceName: 'Minori',
    label: 'Minori prototype art set',
    presentation: 'female',
    allowedGenders: ['Girl', 'Nonbinary'],
    base: '/assets/genin/Minori/Minori_Renamed_Game_Assets',
    portraits: {
      neutral: '28_minori_portrait_neutral.png',
      confident: '29_minori_portrait_confident.png',
      happy: '30_minori_portrait_happy.png',
      focused: '31_minori_portrait_focused.png',
      angry: '32_minori_portrait_angry.png',
      injured: '33_minori_portrait_injured.png',
      exhausted: '34_minori_portrait_exhausted.png'
    },
    poses: {
      neutral: '01_minori_front_relaxed_fullbody.png',
      combat: '02_minori_front_combat_ready_pose.png',
      ninjutsu: '03_minori_front_hand_sign_pose.png',
      ready: '05_minori_landing_crouch_pose.png',
      victory: '18_minori_victory_pose.png'
    },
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
    sourceName: 'Toma',
    label: 'Toma prototype art set',
    presentation: 'male',
    allowedGenders: ['Boy', 'Nonbinary'],
    base: '/assets/genin/Toma/Toma_Renamed',
    portraits: {
      neutral: 'portraits/toma_portrait_neutral.png',
      confident: 'portraits/toma_portrait_confident.png',
      happy: 'portraits/toma_portrait_happy.png',
      focused: 'portraits/toma_portrait_focused_masked.png',
      angry: 'portraits/toma_portrait_angry.png',
      injured: 'portraits/toma_portrait_injured.png'
    },
    poses: {
      neutral: 'poses/toma_pose_relaxed_front.png',
      victory: 'poses/toma_pose_victory_recovery.png'
    },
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

function hashString(value = '') {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function permutations(values) {
  if (values.length <= 1) return [values];
  return values.flatMap((value, index) =>
    permutations([...values.slice(0, index), ...values.slice(index + 1)])
      .map(rest => [value, ...rest])
  );
}

function firstName(student) {
  return String(student?.name || '').trim().split(/\s+/)[0].toLowerCase();
}

function setIsCompatible(student, id) {
  const set = GENIN_VISUAL_LIBRARY[id];
  if (!set) return false;
  // Art-source names are never used as that same art set's in-game identity.
  if (firstName(student) === String(set.sourceName || id).toLowerCase()) return false;
  if (set.allowedGenders?.length && !set.allowedGenders.includes(student?.gender)) return false;
  return true;
}

function assignmentIsValid(squad, ids) {
  if (!ids || ids.length !== squad.length) return false;
  const assigned = ids.filter(Boolean);
  if (new Set(assigned).size !== assigned.length) return false;
  return ids.every((id, index) => !id || setIsCompatible(squad[index], id));
}

function chooseVisualAssignment(run) {
  const squad = run.squad || [];
  const ids = PROTOTYPE_VISUAL_ORDER.slice(0, Math.min(PROTOTYPE_VISUAL_ORDER.length, squad.length));
  const options = permutations(ids);

  // Score every unique-set permutation, blanking incompatible slots. With the current
  // library (2 female / 1 male) some random squads cannot be fully represented without
  // a gender mismatch. In that case we deliberately leave unmatched students on the
  // generic fallback instead of forcing the wrong curated design.
  const scored = options.map(option => {
    const assignment = squad.map((student, index) => {
      const id = option[index];
      return id && setIsCompatible(student, id) ? id : null;
    });
    return { assignment, score: assignment.filter(Boolean).length };
  });

  const bestScore = scored.reduce((best, item) => Math.max(best, item.score), 0);
  const pool = scored.filter(item => item.score === bestScore);
  const key = `${run.seed || 'legacy'}|${squad.map(s => s.id || s.name).join('|')}`;
  return (pool[hashString(key) % Math.max(1, pool.length)]?.assignment || squad.map(() => null));
}

export function ensurePrototypeVisuals(run) {
  if (!run?.squad?.length) return run;

  const existingIds = run.squad.map(student => student.visualProfile?.libraryAssetId || null);
  // A complete, still-compatible assignment remains attached to the same students.
  // Missing or now-incompatible legacy assignments are repaired deterministically.
  const existingComplete = existingIds.every(Boolean) && assignmentIsValid(run.squad, existingIds);
  const ids = existingComplete ? existingIds : chooseVisualAssignment(run);

  return {
    ...run,
    squad: run.squad.map((student, index) => ({
      ...student,
      visualProfile: {
        ...(student.visualProfile || {}),
        libraryAssetId: ids[index] || null,
        designStatus: ids[index] ? 'prototype-library' : 'placeholder'
      }
    }))
  };
}

export function getGeninAsset(student, kind = 'portrait', state = 'neutral') {
  const id = student?.visualProfile?.libraryAssetId;
  const set = id ? GENIN_VISUAL_LIBRARY[id] : null;
  if (!set) return null;

  let path = null;
  if (kind === 'portrait') path = set.portraits?.[state] || set.portraits?.neutral;
  if (kind === 'fullBody') path = set.poses?.[state] || set.poses?.neutral;
  if (kind === 'battle') path = set.battle?.[state] || set.battle?.idle;
  return path ? join(set.base, path) : null;
}

export function getPrototypeVisualLabel(student) {
  const id = student?.visualProfile?.libraryAssetId;
  return id ? GENIN_VISUAL_LIBRARY[id]?.label || id : null;
}
