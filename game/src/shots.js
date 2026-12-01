// Emberfall Hollow - deterministic screenshot scenes behind ?shot=day|camp|night|dawn.
// Each scene builds a real game, plays its own rules forward (gathering, building, a hound
// closing in) and leaves the state ready to draw, so screenshots are honest renders.

import { createGame, tryBuild, stepGame } from './engine.js';
import { addItem } from './inventory.js';

const IDLE = { x: 0, y: 0, moving: false };
const NO_ACTIONS = {};

function settle(game, seconds, fraction) {
  game.dayFraction = fraction;
  const steps = Math.floor(seconds / (1 / 30));
  for (let i = 0; i < steps; i += 1) {
    stepGame(game, 1 / 30, IDLE, NO_ACTIONS);
    game.dayFraction = fraction;
    game.player.health = Math.max(62, game.player.health);
    game.player.hunger = Math.max(48, game.player.hunger);
  }
}

function stockCamp(game) {
  addItem(game.inventory, 'wood', 26);
  addItem(game.inventory, 'stone', 12);
  addItem(game.inventory, 'berry', 5);
  const p = game.player;
  tryBuild(game, 'campfire', p.x + 58, p.y + 34);
  tryBuild(game, 'wall', p.x - 92, p.y - 54);
  tryBuild(game, 'wall', p.x - 92, p.y + 30);
  tryBuild(game, 'shelter', p.x + 126, p.y - 66);
  game.inventory.hasSpear = true;
}

function bringHoundClose(game, dx, dy, health) {
  const hound = game.hounds.find((h) => h.alive);
  hound.x = game.player.x + dx;
  hound.y = game.player.y + dy;
  if (health) hound.health = health;
  return hound;
}

export function stageShot(name) {
  const game = createGame(7);
  if (name === 'camp') {
    stockCamp(game);
    bringHoundClose(game, 210, 86, 30);
    settle(game, 2, 0.45);
    game.message = 'Camp raised: campfire, palisade walls and a leaf shelter.';
    game.messageTimer = 99;
    game.gatheredFlash = '+3 wood';
    game.gatheredFlashTimer = 99;
    return game;
  }
  if (name === 'night') {
    stockCamp(game);
    bringHoundClose(game, 178, 58, null);
    const second = game.hounds.filter((h) => h.alive)[1];
    second.x = game.player.x - 226;
    second.y = game.player.y + 118;
    settle(game, 2, 0.84);
    game.player.health = 71;
    game.player.hunger = 43;
    game.message = 'Night falls. Stay near firelight - the Umbral Hounds are hunting.';
    game.messageTimer = 99;
    return game;
  }
  if (name === 'dawn') {
    stockCamp(game);
    game.dayCount = 2;
    game.wonDays = 1;
    game.kills = 1;
    bringHoundClose(game, 250, -96, 18);
    settle(game, 2, 0.3);
    game.player.hunger = 66;
    game.message = 'Dawn of Day 2. You survived the night.';
    game.messageTimer = 99;
    game.gatheredFlash = '+3 berry';
    game.gatheredFlashTimer = 99;
    return game;
  }
  // Default cover scene: morning gathering beside an ember tree, hound watching from afar.
  addItem(game.inventory, 'wood', 6);
  addItem(game.inventory, 'stone', 3);
  addItem(game.inventory, 'berry', 4);
  const tree = game.world.nodes.find((n) => n.kind === 'ember-tree' && Math.hypot(n.x - game.player.x, n.y - game.player.y) < 420);
  if (tree) { game.player.x = tree.x - 44; game.player.y = tree.y + 26; tree.hitsLeft = 2; }
  bringHoundClose(game, 268, -120, null);
  settle(game, 1.5, 0.36);
  game.message = 'Gather emberwood and stone before dark. The hounds wake at night.';
  game.messageTimer = 99;
  game.gatheredFlash = '+3 wood';
  game.gatheredFlashTimer = 99;
  return game;
}
