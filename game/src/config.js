// Emberfall Hollow - tuning constants for the whole game.
// One place for sizes, speeds and the day length so balance tweaks never hunt through files.

export const WORLD = {
  width: 2400,
  height: 1600,
  tile: 48,
};

export const VIEW = {
  width: 960,
  height: 640,
};

export const PLAYER = {
  radius: 16,
  speed: 178,
  gatherRange: 62,
  gatherSeconds: 0.85,
  attackRange: 58,
  attackCooldown: 0.42,
  baseDamage: 14,
  spearDamage: 30,
};

export const DAY = {
  lengthSeconds: 110,
  startFraction: 0.32,
  nightStart: 0.72,
  dawnStart: 0.96,
};

export const NEEDS = {
  maxHealth: 100,
  maxHunger: 100,
  hungerPerSecond: 100 / 150,
  starveDamagePerSecond: 4,
  nightColdPerSecond: 1.1,
  fireWarmRadius: 150,
  berryHunger: 26,
  berryHealth: 4,
  roastHunger: 48,
};

export const COSTS = {
  campfire: { wood: 5, stone: 2 },
  wall: { wood: 3 },
  shelter: { wood: 8, stone: 4 },
  spear: { wood: 3, stone: 2 },
  roast: { berry: 2 },
};

export const ENEMY = {
  radius: 17,
  speedDay: 62,
  speedNight: 104,
  health: 46,
  damage: 11,
  attackCooldown: 0.9,
  sightRange: 340,
};

export const SAVE_KEY = 'emberfall-hollow-best';
