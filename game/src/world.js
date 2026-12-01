// Emberfall Hollow - world generation: the hollow itself, its resource nodes and its clearings.
// Pure data in, pure data out: this file never touches the canvas or the keyboard.

import { WORLD } from './config.js';
import { createRandom, randomRange } from './random.js';

export const NODE_TREE = 'ember-tree';
export const NODE_ROCK = 'glow-rock';
export const NODE_BUSH = 'glowberry-bush';
export const NODE_LOG = 'fallen-log';

export const NODE_INFO = {
  [NODE_TREE]: { label: 'Ember Tree', gives: 'wood', amount: 3, hits: 3, color: '#2e6b3e' },
  [NODE_ROCK]: { label: 'Glow Rock', gives: 'stone', amount: 2, hits: 3, color: '#8d97a5' },
  [NODE_BUSH]: { label: 'Glowberry Bush', gives: 'berry', amount: 3, hits: 2, color: '#7a3f8c' },
  [NODE_LOG]: { label: 'Fallen Log', gives: 'wood', amount: 2, hits: 1, color: '#7a5a34' },
};

function scatterNodes(next, kind, count, nodes, minGap) {
  let placed = 0;
  let guard = 0;
  while (placed < count && guard < count * 60) {
    guard += 1;
    const x = randomRange(next, 90, WORLD.width - 90);
    const y = randomRange(next, 90, WORLD.height - 90);
    if (Math.hypot(x - WORLD.width / 2, y - WORLD.height / 2) < 150) continue;
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < minGap)) continue;
    nodes.push({ id: nodes.length, kind, x, y, hitsLeft: NODE_INFO[kind].hits, sway: next() * 6.28 });
    placed += 1;
  }
}

export function generateWorld(seed) {
  const next = createRandom(seed);
  const nodes = [];
  scatterNodes(next, NODE_TREE, 46, nodes, 74);
  scatterNodes(next, NODE_ROCK, 24, nodes, 90);
  scatterNodes(next, NODE_BUSH, 22, nodes, 90);
  scatterNodes(next, NODE_LOG, 12, nodes, 110);

  const clearings = [];
  for (let i = 0; i < 7; i += 1) {
    clearings.push({
      x: randomRange(next, 160, WORLD.width - 160),
      y: randomRange(next, 160, WORLD.height - 160),
      r: randomRange(next, 70, 130),
    });
  }

  const decorations = [];
  for (let i = 0; i < 260; i += 1) {
    decorations.push({
      x: next() * WORLD.width,
      y: next() * WORLD.height,
      kind: next() < 0.55 ? 'grass' : next() < 0.7 ? 'flower' : 'pebble',
      sway: next() * 6.28,
      size: randomRange(next, 4, 10),
    });
  }

  return {
    seed,
    nodes,
    clearings,
    decorations,
    spawn: { x: WORLD.width / 2, y: WORLD.height / 2 },
  };
}

export function nearestNode(world, x, y, range) {
  let best = null;
  let bestDist = range;
  for (const node of world.nodes) {
    if (node.hitsLeft <= 0) continue;
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestDist) { best = node; bestDist = d; }
  }
  return best;
}

export function isNightFraction(fraction) {
  return fraction >= 0.72 || fraction < 0.04;
}

export function daylightAmount(fraction) {
  // Smooth daylight curve: 1 at midday, 0 deep in the night.
  const angle = (fraction - 0.25) * Math.PI * 2;
  return Math.max(0, Math.min(1, 0.5 + Math.sin(angle) * 0.85));
}
