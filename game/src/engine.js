// Emberfall Hollow - the game engine: state, the day-night clock, needs, gathering,
// combat and building. Rendering lives in render.js; this file only moves the world forward.

import { DAY, ENEMY, NEEDS, PLAYER, WORLD } from './config.js';
import { generateWorld, nearestNode, NODE_INFO, isNightFraction } from './world.js';
import { createInventory, addItem, payCost, BUILD_KINDS, CRAFT_KINDS, isSpotFree } from './inventory.js';
import { spawnHounds, stepHound, hurtHound } from './enemies.js';

export function createGame(seed) {
  const world = generateWorld(seed);
  const houndSpots = [
    { x: 260, y: 240 }, { x: WORLD.width - 280, y: 300 },
    { x: 320, y: WORLD.height - 260 }, { x: WORLD.width - 300, y: WORLD.height - 300 },
    { x: WORLD.width / 2, y: 180 },
  ];
  return {
    world,
    time: 0,
    dayFraction: DAY.startFraction,
    dayCount: 1,
    player: {
      x: world.spawn.x, y: world.spawn.y,
      health: NEEDS.maxHealth, hunger: NEEDS.maxHunger,
      facing: 1, walkCycle: 0, attackTimer: 0, gatherTimer: 0, gatherNode: null, hurtFlash: 0,
    },
    inventory: createInventory(),
    buildings: [],
    hounds: spawnHounds(houndSpots),
    buildMode: null,
    message: 'Gather emberwood and stone before dark. The hounds wake at night.',
    messageTimer: 6,
    gatheredFlash: null,
    gatheredFlashTimer: 0,
    over: false,
    wonDays: 0,
    kills: 0,
  };
}

export function isNight(game) {
  return isNightFraction(game.dayFraction);
}

export function nearFire(game, x, y) {
  return game.buildings.some((b) => b.kind === 'campfire' && Math.hypot(b.x - x, b.y - y) < NEEDS.fireWarmRadius);
}

function say(game, text, seconds = 3.2) {
  game.message = text;
  game.messageTimer = seconds;
}

export function tryGather(game) {
  const node = nearestNode(game.world, game.player.x, game.player.y, PLAYER.gatherRange);
  if (!node) { say(game, 'Nothing to gather here. Look for trees, rocks and berry bushes.'); return; }
  game.player.gatherNode = node;
  game.player.gatherTimer = PLAYER.gatherSeconds;
}

function finishGather(game) {
  const node = game.player.gatherNode;
  if (!node || node.hitsLeft <= 0) return;
  const info = NODE_INFO[node.kind];
  node.hitsLeft -= 1;
  addItem(game.inventory, info.gives, info.amount);
  game.gatheredFlash = `+${info.amount} ${info.gives}`;
  game.gatheredFlashTimer = 1.4;
  say(game, `Gathered ${info.label}: +${info.amount} ${info.gives}.`, 2);
  game.player.gatherNode = null;
}

export function tryBuild(game, kind, x, y) {
  const spec = BUILD_KINDS[kind];
  if (!spec) return false;
  if (!isSpotFree(game.buildings, x, y, 44)) { say(game, 'Too close to another building.'); return false; }
  if (!payCost(game.inventory, spec.cost)) { say(game, `Not enough for a ${spec.label}.`); return false; }
  game.buildings.push({ kind, x, y, health: kind === 'wall' ? 60 : 999 });
  say(game, `Built: ${spec.label}.`);
  return true;
}

export function tryCraft(game, kind) {
  const spec = CRAFT_KINDS[kind];
  if (!spec) return;
  if (kind === 'spear' && game.inventory.hasSpear) { say(game, 'You already carry a Stone Spear.'); return; }
  if (kind === 'roast' && !nearFire(game, game.player.x, game.player.y)) { say(game, 'Roasting needs a campfire nearby.'); return; }
  if (!payCost(game.inventory, spec.cost)) { say(game, `Not enough to make ${spec.label}.`); return; }
  if (kind === 'spear') game.inventory.hasSpear = true;
  if (kind === 'roast') addItem(game.inventory, 'roast', 1);
  say(game, `Crafted: ${spec.label}.`);
}

export function eatFood(game) {
  if (game.inventory.roast > 0) {
    game.inventory.roast -= 1;
    game.player.hunger = Math.min(NEEDS.maxHunger, game.player.hunger + NEEDS.roastHunger);
    say(game, 'Ate Roast Berries. Warm and filling.');
  } else if (game.inventory.berry > 0) {
    game.inventory.berry -= 1;
    game.player.hunger = Math.min(NEEDS.maxHunger, game.player.hunger + NEEDS.berryHunger);
    game.player.health = Math.min(NEEDS.maxHealth, game.player.health + NEEDS.berryHealth);
    say(game, 'Ate Glowberries. Sweet, with a faint warm glow.');
  } else {
    say(game, 'No food. Gather Glowberries from purple bushes (E).');
  }
}

export function playerAttack(game, aimX, aimY) {
  if (game.player.attackTimer > 0) return;
  game.player.attackTimer = PLAYER.attackCooldown;
  const damage = game.inventory.hasSpear ? PLAYER.spearDamage : PLAYER.baseDamage;
  for (const hound of game.hounds) {
    if (!hound.alive) continue;
    const d = Math.hypot(hound.x - game.player.x, hound.y - game.player.y);
    const aimDist = Math.hypot(hound.x - aimX, hound.y - aimY);
    if (d < PLAYER.attackRange + ENEMY.radius && aimDist < 90) {
      if (hurtHound(hound, damage)) {
        game.kills += 1;
        addItem(game.inventory, 'berry', 1);
        say(game, 'Hound down! It dropped a Glowberry.');
      } else {
        say(game, `Hit an Umbral Hound (${Math.max(0, Math.round(hound.health))} HP left).`, 1.4);
      }
    }
  }
}

export function stepGame(game, dt, move, actions) {
  if (game.over) return;
  game.time += dt;
  game.messageTimer = Math.max(0, game.messageTimer - dt);
  game.gatheredFlashTimer = Math.max(0, game.gatheredFlashTimer - dt);

  const prevFraction = game.dayFraction;
  game.dayFraction = (game.dayFraction + dt / DAY.lengthSeconds) % 1;
  if (game.dayFraction < prevFraction) {
    game.dayCount += 1;
    game.wonDays += 1;
    // Each dawn the hollow grows bolder: one fallen hound returns, hungrier.
    const fallen = game.hounds.find((h) => !h.alive);
    if (fallen) {
      fallen.alive = true;
      fallen.health = fallen.maxHealth + 8;
      fallen.maxHealth += 8;
      fallen.x = game.player.x + 420;
      fallen.y = game.player.y - 300;
    }
    say(game, `Dawn of Day ${game.dayCount}. You survived the night.`, 4);
  }
  const wasNight = isNightFraction(prevFraction);
  if (!wasNight && isNight(game)) say(game, 'Night falls. Stay near firelight - the Umbral Hounds are hunting.', 4.5);

  // Movement
  if (move.moving && game.player.gatherTimer <= 0) {
    game.player.x = Math.max(24, Math.min(WORLD.width - 24, game.player.x + move.x * PLAYER.speed * dt));
    game.player.y = Math.max(24, Math.min(WORLD.height - 24, game.player.y + move.y * PLAYER.speed * dt));
    game.player.facing = move.x !== 0 ? Math.sign(move.x) : game.player.facing;
    game.player.walkCycle += dt * 9;
  }

  // Needs: hunger always drains; starving and freezing bite.
  game.player.hunger = Math.max(0, game.player.hunger - NEEDS.hungerPerSecond * dt);
  if (game.player.hunger <= 0) game.player.health -= NEEDS.starveDamagePerSecond * dt;
  if (isNight(game) && !nearFire(game, game.player.x, game.player.y)) {
    const inShelter = game.buildings.some((b) => b.kind === 'shelter' && Math.hypot(b.x - game.player.x, b.y - game.player.y) < 70);
    if (!inShelter) game.player.health -= NEEDS.nightColdPerSecond * dt;
  }
  const resting = game.buildings.some((b) => b.kind === 'shelter' && Math.hypot(b.x - game.player.x, b.y - game.player.y) < 70);
  if (resting && !isNight(game)) game.player.health = Math.min(NEEDS.maxHealth, game.player.health + 5 * dt);

  game.player.hurtFlash = Math.max(0, game.player.hurtFlash - dt);
  game.player.attackTimer = Math.max(0, game.player.attackTimer - dt);

  // Gathering progress
  if (game.player.gatherTimer > 0) {
    game.player.gatherTimer -= dt;
    if (game.player.gatherTimer <= 0) finishGather(game);
  }
  if (actions.gather) tryGather(game);
  if (actions.eat) eatFood(game);
  if (actions.craft) tryCraft(game, actions.craft);
  if (actions.buildAt) tryBuild(game, actions.buildAt.kind, actions.buildAt.x, actions.buildAt.y);
  if (actions.attackAt) playerAttack(game, actions.attackAt.x, actions.attackAt.y);

  // Hounds
  const fires = game.buildings.filter((b) => b.kind === 'campfire');
  const walls = game.buildings.filter((b) => b.kind === 'wall');
  for (const hound of game.hounds) {
    const hit = stepHound(hound, dt, game.player, isNight(game), fires, walls);
    if (hit) {
      game.player.health -= hit.damage;
      game.player.hurtFlash = 0.25;
      say(game, 'An Umbral Hound bites you! Fight (click) or run to firelight.', 2);
    }
  }

  if (game.player.health <= 0) {
    game.player.health = 0;
    game.over = true;
  }
}
