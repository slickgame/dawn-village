// The abandoned roadblock is shared by the Lantern Road mission and its
// field practice encounter. Coordinates are zero-based (row, column).
export const hoshinoFieldObjectives = [
  { id: 'patrol-dispatch', kind: 'mission-item', pending: 'Recover dispatch', complete: 'Dispatch recovered' },
  { id: 'stranded-courier', kind: 'civilian', pending: 'Evacuate courier', complete: 'Courier evacuated' }
];

export const hoshinoField = {
  chartedTerrain: {
    '6,0': 'tree', '7,1': 'open', '7,2': 'open', '7,3': 'fire', '8,3': 'rock'
  },
  chartedObjects: {
    '8,1': { id: 'lost-purse', kind: 'gold', amount: 25 },
    '8,0': { id: 'roadside-lockbox', kind: 'chest', tier: 'Bronze', amount: 40 },
    '7,0': { id: 'courier-key', kind: 'key', tier: 'Bronze' },
    '6,2': { id: 'patrol-dispatch', kind: 'mission-item', label: 'Missing patrol dispatch', discovery: 'route' },
    '6,3': { id: 'stranded-courier', kind: 'civilian', label: 'Stranded courier', discovery: 'witness' },
    '7,2': { id: 'abandoned-tool-pouch', kind: 'tool-pouch' },
    '9,1': { id: 'road-medic-kit', kind: 'first-aid' }
  }
};
