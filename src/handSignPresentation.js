/** Forecasts keep ranges; saved receipts always use their exact committed values. */
export function handSignPresentation(record, {result = false, skipped = false} = {}) {
  if (skipped || !record) return {skipped:true, rows:[], relationships:[]};
  const people = (record.participants || [record]).filter(person => person.actorId && Number.isFinite(person.before) && Number.isFinite(person.after));
  const rows = people.map(person => {
    const speedMin = result ? person.after : person.afterMin ?? person.after;
    const fatigueMin = result ? person.fatigue : person.fatigueMin ?? person.fatigue;
    return {
      actorId:person.actorId, name:person.name,
      speed:{before:person.before, min:speedMin, max:person.after, gainMin:speedMin-person.before, gainMax:person.after-person.before},
      fatigue:{before:person.fatigueBefore, min:person.fatigueBefore+fatigueMin, max:person.fatigueBefore+person.fatigue, gainMin:fatigueMin, gainMax:person.fatigue},
      chakra:{before:person.chakraBefore, after:person.chakraBefore-(person.chakra || 0), cost:person.chakra || 0},
    };
  });
  const relationships = result ? (record.relationships || []).map(edge => ({...edge, changes:(edge.changes || []).filter(change => change.after !== change.before)})).filter(edge => edge.changes.length) : [];
  return {skipped:false, rows, relationships};
}
