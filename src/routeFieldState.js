// Shared access without copying a herb mission into the cat save slot.
export const routeFieldKey=run=>run.missions?.activeMission?.herb?'herb':'cat';
export const routeFieldState=run=>run.missions?.activeMission?.[routeFieldKey(run)];
export const routeLog=(run,state,text)=>state.log.push(routeFieldKey(run)==='herb'?text:{text,routeStage:state.routeMap?.visited.length});
