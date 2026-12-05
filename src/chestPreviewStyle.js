// Preview variations never affect chest discovery or the campaign layout.
export const chestPreviewStyles = {
  dossier:{name:'Shrine Dossier',letter:'A'},
  cabinet:{name:'Supply Cabinet',letter:'B'},
  ledger:{name:'Trail Ledger',letter:'C'},
};

export const chestPreviewStyle = value => value === 'dispatch' || Object.hasOwn(chestPreviewStyles, value) ? value : null;
