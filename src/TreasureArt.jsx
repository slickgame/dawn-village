import React from 'react';
import './treasure-art.css';
// Explicit paths keep the original-art integrity check aware of all six assets.
const artwork = {
 Bronze:{chest:'/images/treasure/bronze-chest.webp',key:'/images/treasure/bronze-key.webp'},
 Silver:{chest:'/images/treasure/silver-chest.webp',key:'/images/treasure/silver-key.webp'},
 Gold:{chest:'/images/treasure/gold-chest.webp',key:'/images/treasure/gold-key.webp'}
};
export const treasureArtSrc = (tier, kind) => artwork[tier]?.[kind];
export default function TreasureArt({tier,kind='key',compact=false,decorative=false}) {
 const src=treasureArtSrc(tier,kind);
 return src?<img className={`treasure-art${compact?' treasure-art-compact':''}`} src={src} alt={decorative?'':`${tier} ${kind}`} width="640" height="640"/>:null;
}
