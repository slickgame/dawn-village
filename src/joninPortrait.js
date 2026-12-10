// Shared by the combat HUD and field inspection. Vite emits the portrait as a
// build asset; native module readers can resolve the same source without a PNG loader.
export const joninPortrait = new URL('../Jonin/Player_Jonin_Game_Ready_Assets/portraits/jonin_portrait_neutral.png', import.meta.url).href;
