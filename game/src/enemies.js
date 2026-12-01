// Emberfall Hollow - the Umbral Hounds: the threat that owns the night.
// Hounds doze far away by day, wake at dusk, fear campfire light and are blocked by walls.

import { ENEMY } from './config.js';

export function createHound(x, y, id) {
  return {
    id, x, y,
    health: ENEMY.health,
    maxHealth: ENEMY.health,
    vx: 0, vy: 0,
    attackTimer: 0,
    hurtFlash: 0,
    wanderAngle: id * 1.7,
    alive: true,
  };
}

export function spawnHounds(seedPositions) {
  return seedPositions.map((p, i) => createHound(p.x, p.y, i));
}

export function houndSpeed(isNight) {
  return isNight ? ENEMY.speedNight : ENEMY.speedDay;
}

export function stepHound(hound, dt, player, isNight, fires, walls) {
  if (!hound.alive) return null;
  hound.attackTimer = Math.max(0, hound.attackTimer - dt);
  hound.hurtFlash = Math.max(0, hound.hurtFlash - dt);

  const dx = player.x - hound.x;
  const dy = player.y - hound.y;
  const dist = Math.hypot(dx, dy) || 1;

  // Campfire light pushes hounds back: a lit camp is a real answer to the night.
  for (const fire of fires) {
    const fd = Math.hypot(fire.x - hound.x, fire.y - hound.y);
    if (fd < 132) {
      hound.x -= ((fire.x - hound.x) / (fd || 1)) * 130 * dt;
      hound.y -= ((fire.y - hound.y) / (fd || 1)) * 130 * dt;
      return null;
    }
  }

  let moveX = 0;
  let moveY = 0;
  if (dist < ENEMY.sightRange && (isNight || dist < 130)) {
    moveX = dx / dist;
    moveY = dy / dist;
  } else {
    hound.wanderAngle += dt * 0.4;
    moveX = Math.cos(hound.wanderAngle) * 0.35;
    moveY = Math.sin(hound.wanderAngle) * 0.35;
  }

  const speed = houndSpeed(isNight);
  let nextX = hound.x + moveX * speed * dt;
  let nextY = hound.y + moveY * speed * dt;

  // Palisade walls are solid to hounds.
  for (const wall of walls) {
    if (Math.abs(nextX - wall.x) < 30 && Math.abs(nextY - wall.y) < 22) {
      nextX = hound.x;
      nextY = hound.y;
    }
  }
  hound.x = nextX;
  hound.y = nextY;

  if (dist < ENEMY.radius + 18 && hound.attackTimer <= 0) {
    hound.attackTimer = ENEMY.attackCooldown;
    return { damage: ENEMY.damage };
  }
  return null;
}

export function hurtHound(hound, damage) {
  hound.health -= damage;
  hound.hurtFlash = 0.18;
  if (hound.health <= 0) hound.alive = false;
  return !hound.alive;
}
