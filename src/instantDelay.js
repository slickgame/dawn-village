// Combat Calibration row 22: 35 external Delay points between recipient turns.
export const EXTERNAL_DELAY_CAP=35;
export function applyInstantDelay(gauge,target,requested,speed){
 if(!gauge||!Number.isFinite(gauge.readyAt?.[target.id])||!(speed>0))return 0;
 const turn=Number(target.conditionTurn||0),old=target.externalDelay;
 const used=old?.turn===turn?Math.max(0,Number(old.points||0)):0;
 const points=Math.max(0,Math.min(Number(requested)||0,EXTERNAL_DELAY_CAP-used));
 if(!points)return 0;
 gauge.readyAt[target.id]+=points/speed;
 target.externalDelay={turn,points:used+points};
 return points;
}
