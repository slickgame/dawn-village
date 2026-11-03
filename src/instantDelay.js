// Combat Calibration row 22: 35 external Delay points between recipient turns.
export const EXTERNAL_DELAY_CAP=35;
export function applyInstantDelay(gauge,target,requested,speed){
 if(!gauge||!Number.isFinite(gauge.readyAt?.[target.id])||!(speed>0))return 0;
 const turn=Number(target.conditionTurn||0),old=target.externalDelay;
 const used=old?.turn===turn?Math.max(0,Number(old.points||0)):0;
 const advanced=target.externalAdvance?.turn===turn?Number(target.externalAdvance.points||0):0;
 const points=Math.max(0,Math.min(Number(requested)||0,EXTERNAL_DELAY_CAP-used-advanced));
 if(!points)return 0;
 gauge.readyAt[target.id]+=points/speed;
 target.externalDelay={turn,points:used+points};
 return points;
}
// Scaling Rules row67: working shared35 external instant points between turns.
export function applyInstantAdvance(gauge,target,requested,speed,clock=Number(gauge?.clock||0)){
 if(!gauge||!Number.isFinite(gauge.readyAt?.[target.id])||!(speed>0))return 0;
 const turn=Number(target.conditionTurn||0),used=target.externalAdvance?.turn===turn?Number(target.externalAdvance.points||0):0,delayed=target.externalDelay?.turn===turn?Number(target.externalDelay.points||0):0;
 const points=Math.max(0,Math.min(Number(requested)||0,EXTERNAL_DELAY_CAP-used-delayed,Math.max(0,gauge.readyAt[target.id]-clock)*speed));
 if(!points)return 0;
 gauge.readyAt[target.id]=Math.max(clock,gauge.readyAt[target.id]-points/speed);target.externalAdvance={turn,points:used+points};return points;
}

