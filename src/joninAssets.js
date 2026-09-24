import portraitNeutral from '../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png';
import fullBodyReference from '../Jonin/Player_Jonin_Game_Ready_Assets/reference/jonin_fullbody_reference.png';

import rearIdle from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_idle.png';
import rearAttack from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_attack.png';
import rearDodge from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_dodge.png';
import rearGuard from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_guard.png';
import rearHandSign from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_hand_sign.png';
import rearHit from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_hit.png';
import rearExhausted from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_exhausted.png';
import rearKnockedDown from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_knocked_down.png';
import rearKo from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_ko_final.png';
import rearVictory from '../Jonin/Player_Jonin_Game_Ready_Assets/battle_rear/jonin_battle_rear_victory.png';

export const JONIN_ASSETS = {
  portraits: {
    neutral: portraitNeutral
  },
  reference: {
    fullBody: fullBodyReference
  },
  battle: {
    rear: {
      idle: rearIdle,
      attack: rearAttack,
      dodge: rearDodge,
      guard: rearGuard,
      handSign: rearHandSign,
      hitLight: rearHit,
      hitHeavy: null,
      exhausted: rearExhausted,
      knockedDown: rearKnockedDown,
      ko: rearKo,
      victory: rearVictory
    }
  }
};

export function getJoninBattleAsset(perspective = 'rear', state = 'idle') {
  const battle = JONIN_ASSETS.battle?.[perspective];
  return battle?.[state] || (state === 'hitHeavy' ? battle?.hitLight : null) || battle?.idle || null;
}

export function getJoninExactRearAsset(state = 'idle') {
  return JONIN_ASSETS.battle?.rear?.[state] || null;
}

export function getJoninPortrait() {
  return JONIN_ASSETS.portraits.neutral || null;
}

export function getJoninReference() {
  return JONIN_ASSETS.reference.fullBody || null;
}
