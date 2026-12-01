// Emberfall Hollow - a tiny seeded random generator.
// The same seed always grows the same hollow, which keeps screenshot scenes reproducible.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function randomRange(next, min, max) {
  return min + next() * (max - min);
}

export function randomInt(next, min, max) {
  return Math.floor(randomRange(next, min, max + 1));
}

export function pickOne(next, list) {
  return list[Math.floor(next() * list.length)];
}
