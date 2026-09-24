// Provisional D-rank calibration. Weights total 100; all quantities are pack slots.
export const D_ROUTE_WEIGHTS={hands:8,element:12,rest:12,supplies:8,spar:8,teach:8,relationship:8,key:8,chest:6,throwing:8,control:10,aid:4};
export const TREASURE_TIER_WEIGHTS={Bronze:80,Silver:18,Gold:2};
export const CHEST_TABLES={
 Bronze:[{weight:30,items:{'first-aid-kit':1}},{weight:30,items:{'chakra-ration':1}},{weight:20,items:{'smoke-bomb':1}},{weight:10,items:{'stabilizing-salve':1}},{weight:10,items:{'explosive-tag':1}}],
 Silver:[{weight:30,items:{'field-medicine':1}},{weight:30,items:{'concentrated-ration':1}},{weight:20,items:{'first-aid-kit':1,'chakra-ration':1}},{weight:10,items:{'smoke-bomb':2}},{weight:10,items:{'explosive-tag':2}}],
 Gold:[{weight:40,items:{'field-medicine':1,'concentrated-ration':1}},{weight:25,items:{'field-medicine':2}},{weight:25,items:{'concentrated-ration':2}},{weight:10,items:{'field-medicine':1,'concentrated-ration':1,'smoke-bomb':1}}]
};
export function weightedChoice(rows,roll){let n=roll*rows.reduce((a,r)=>a+r.weight,0);for(const r of rows){n-=r.weight;if(n<0)return r;}return rows.at(-1);}
export const weightedKey=(weights,roll)=>weightedChoice(Object.entries(weights).map(([key,weight])=>({key,weight})),roll).key;
