// Emberfall Hollow - inventory, crafting and building rules.
// Holds what Wren carries, what each recipe costs, and whether a build spot is legal.

import { COSTS } from './config.js';

export const ITEM_LABELS = {
  wood: 'Emberwood',
  stone: 'Stone',
  berry: 'Glowberries',
  roast: 'Roast Berries',
};

export function createInventory() {
  return { wood: 0, stone: 0, berry: 0, roast: 0, hasSpear: false };
}

export function addItem(inventory, item, amount) {
  inventory[item] = (inventory[item] || 0) + amount;
}

export function canAfford(inventory, cost) {
  return Object.entries(cost).every(([item, n]) => (inventory[item] || 0) >= n);
}

export function payCost(inventory, cost) {
  if (!canAfford(inventory, cost)) return false;
  for (const [item, n] of Object.entries(cost)) inventory[item] -= n;
  return true;
}

export const BUILD_KINDS = {
  campfire: { label: 'Campfire', key: '1', cost: COSTS.campfire, hint: 'Warmth, light, scares hounds, cooks berries' },
  wall: { label: 'Palisade Wall', key: '2', cost: COSTS.wall, hint: 'Blocks Umbral Hounds' },
  shelter: { label: 'Leaf Shelter', key: '3', cost: COSTS.shelter, hint: 'Rest here to recover health' },
};

export const CRAFT_KINDS = {
  spear: { label: 'Stone Spear', key: 'C', cost: COSTS.spear, hint: 'Much stronger attacks' },
  roast: { label: 'Roast Berries', key: 'R', cost: COSTS.roast, hint: 'Needs a campfire nearby; fills hunger' },
};

export function costText(cost) {
  return Object.entries(cost).map(([item, n]) => `${n} ${ITEM_LABELS[item] || item}`).join(' + ');
}

export function isSpotFree(buildings, x, y, gap) {
  return !buildings.some((b) => Math.hypot(b.x - x, b.y - y) < gap);
}
