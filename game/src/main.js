// Emberfall Hollow - entry point: wires input, the engine and the renderer together,
// handles build-mode clicks and the title / restart flow, and serves ?shot= scenes.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createGame, stepGame } from './engine.js';
import { BUILD_KINDS } from './inventory.js';
import { drawGame, cameraFor } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const input = createInput(canvas);

let game = shotName ? stageShot(shotName) : createGame(7);
let started = Boolean(shotName);
let lastTime = performance.now();

const status = document.getElementById('status');
function announce(text) { if (status) status.textContent = text; }

canvas.addEventListener('mousedown', () => {
  if (!started) { started = true; return; }
  const cam = cameraFor(game.player);
  const worldX = input.mouseX + cam.x;
  const worldY = input.mouseY + cam.y;
  if (game.buildMode) {
    game.pendingBuild = { kind: game.buildMode, x: worldX, y: worldY };
    game.buildMode = null;
  } else {
    game.pendingAttack = { x: worldX, y: worldY };
  }
});

// Build-menu clicks live in the HUD corner: translate a click there into a build choice.
canvas.addEventListener('click', () => {
  const menuX = VIEW.width - 252;
  const menuY = VIEW.height - 118;
  if (input.mouseX >= menuX && input.mouseY >= menuY + 22 && input.mouseY <= VIEW.height - 14) {
    const row = Math.floor((input.mouseY - (menuY + 22)) / 20);
    const kinds = Object.keys(BUILD_KINDS);
    if (row >= 0 && row < kinds.length) game.buildMode = kinds[row];
  }
});

function handleKeys() {
  const actions = {};
  if (input.pressed.has('e')) actions.gather = true;
  if (input.pressed.has('f')) actions.eat = true;
  if (input.pressed.has('c')) actions.craft = 'spear';
  if (input.pressed.has('r')) actions.craft = 'roast';
  for (const [kind, spec] of Object.entries(BUILD_KINDS)) {
    if (input.pressed.has(spec.key)) game.buildMode = game.buildMode === kind ? null : kind;
  }
  if (input.pressed.has('escape')) game.buildMode = null;
  if (game.pendingBuild) { actions.buildAt = game.pendingBuild; game.pendingBuild = null; }
  if (game.pendingAttack) { actions.attackAt = game.pendingAttack; game.pendingAttack = null; }
  return actions;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (started && !shotName) {
    if (game.over && input.pressed.has('enter')) {
      game = createGame(7 + game.dayCount);
      announce('A new run begins in Emberfall Hollow.');
    } else {
      stepGame(game, dt, input.moveVector(), handleKeys());
    }
  } else if (shotName) {
    drawGame(ctx, game);
    input.endFrame();
    return;
  }
  drawGame(ctx, game);
  if (!started) {
    ctx.fillStyle = 'rgba(5, 10, 6, 0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMBERFALL HOLLOW', VIEW.width / 2, 210);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('You are Wren, a lantern-keeper lost in a hollow where the dark has teeth.', VIEW.width / 2, 258);
    ctx.fillText('Gather by day. Build a fire, walls and shelter. Eat, fight, and see the dawn.', VIEW.width / 2, 288);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#a3e635';
    ctx.fillText('Click to begin', VIEW.width / 2, 348);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#d1d5db';
    ctx.fillText('WASD move - E gather - F eat - 1/2/3 build - C spear - R roast - Click attack', VIEW.width / 2, 382);
    ctx.textAlign = 'left';
  }
  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
