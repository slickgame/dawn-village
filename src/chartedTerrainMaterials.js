import { REED_BRIDGE_MANTLET_TERRAIN, chartedTile } from './chartedBattlefield.js';

// Material is independent of movement and does not itself grant targetability.
const materialByTerrain = Object.freeze({
  open: 'soil', snare: 'soil', fire: 'soil', mist: 'soil',
  cover: 'stone', rock: 'stone', 'raised-ground': 'stone', 'earth-wall': 'stone',
  bridge: 'timber', tree: 'timber', [REED_BRIDGE_MANTLET_TERRAIN]: 'timber',
  water: 'water', 'deep-water': 'water',
});
const labels = Object.freeze({ soil: 'Soil', stone: 'Stone', timber: 'Timber', water: 'Water' });

export function chartedTerrainMaterial(battle, point) {
  const terrain = chartedTile(battle, point);
  return Object.hasOwn(materialByTerrain, terrain) ? materialByTerrain[terrain] : null;
}

export function chartedTerrainMaterialLabel(material) {
  return Object.hasOwn(labels, material) ? labels[material] : null;
}
