// Emberfall Hollow - all drawing: the world, Wren, the hounds, buildings and the HUD.
// The HUD is drawn in the same moss-and-ember palette as the world so it reads as one picture.

import { NEEDS, VIEW } from './config.js';
import { NODE_INFO } from './world.js';
import { daylightAmount } from './world.js';
import { BUILD_KINDS, ITEM_LABELS, canAfford } from './inventory.js';
import { isNight } from './engine.js';

export function cameraFor(player) {
  return {
    x: Math.max(0, Math.min(2400 - VIEW.width, player.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(1600 - VIEW.height, player.y - VIEW.height / 2)),
  };
}

function drawGround(ctx, game, cam) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#3d6b35');
  grad.addColorStop(1, '#2c5227');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(214, 196, 120, 0.16)';
  for (const c of game.world.clearings) {
    ctx.beginPath();
    ctx.ellipse(c.x - cam.x, c.y - cam.y, c.r, c.r * 0.72, 0, 0, 6.29);
    ctx.fill();
  }
  for (const d of game.world.decorations) {
    const x = d.x - cam.x; const y = d.y - cam.y;
    if (x < -20 || y < -20 || x > VIEW.width + 20 || y > VIEW.height + 20) continue;
    if (d.kind === 'grass') {
      ctx.strokeStyle = '#4c7d3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(d.sway + game.time) * 3, y - d.size);
      ctx.stroke();
    } else if (d.kind === 'flower') {
      ctx.fillStyle = '#e8b4d8';
      ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
    } else {
      ctx.fillStyle = '#6d7a63';
      ctx.beginPath(); ctx.arc(x, y, d.size * 0.4, 0, 6.29); ctx.fill();
    }
  }
}

function drawNode(ctx, node, cam, time) {
  const x = node.x - cam.x; const y = node.y - cam.y;
  if (x < -70 || y < -90 || x > VIEW.width + 70 || y > VIEW.height + 70) return;
  const info = NODE_INFO[node.kind];
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 8, 22, 8, 0, 0, 6.29); ctx.fill();
  if (node.kind === 'ember-tree') {
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(x - 5, y - 18, 10, 26);
    const sway = Math.sin(time * 1.3 + node.sway) * 3;
    ctx.fillStyle = node.hitsLeft <= 1 ? '#7d8f4a' : '#2e6b3e';
    ctx.beginPath(); ctx.arc(x + sway, y - 44, 27, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#3c7f47';
    ctx.beginPath(); ctx.arc(x - 16 + sway, y - 30, 18, 0, 6.29); ctx.arc(x + 17 + sway, y - 30, 18, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.arc(x + 8 + sway, y - 50, 4, 0, 6.29); ctx.arc(x - 11 + sway, y - 38, 3, 0, 6.29); ctx.fill();
  } else if (node.kind === 'glow-rock') {
    ctx.fillStyle = '#8d97a5';
    ctx.beginPath(); ctx.moveTo(x - 22, y + 8); ctx.lineTo(x - 10, y - 18); ctx.lineTo(x + 12, y - 22); ctx.lineTo(x + 23, y + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath(); ctx.arc(x + 2, y - 8, 4 + Math.sin(time * 3 + node.sway) * 1.2, 0, 6.29); ctx.fill();
  } else if (node.kind === 'glowberry-bush') {
    ctx.fillStyle = '#38663a';
    ctx.beginPath(); ctx.arc(x, y - 8, 22, 0, 6.29); ctx.arc(x - 14, y, 15, 0, 6.29); ctx.arc(x + 14, y, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c084fc';
    for (let i = 0; i < 6; i += 1) {
      const a = i * 1.05 + node.sway;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 14, y - 10 + Math.sin(a) * 10, 4.4, 0, 6.29); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath(); ctx.ellipse(x, y, 26, 10, 0.2, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#5d4426'; ctx.beginPath(); ctx.ellipse(x, y, 26, 10, 0.2, 0, 3.14); ctx.stroke();
  }
  if (node.hitsLeft < NODE_INFO[node.kind].hits) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 18, y - 74, 36, 6);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 18, y - 74, 36 * (node.hitsLeft / NODE_INFO[node.kind].hits), 6);
  }
  ctx.restore();
}

function drawBuilding(ctx, b, cam, time) {
  const x = b.x - cam.x; const y = b.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 10, 26, 9, 0, 0, 6.29); ctx.fill();
  if (b.kind === 'campfire') {
    ctx.fillStyle = '#6b7280';
    for (let i = 0; i < 5; i += 1) { const a = i * 1.26; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 17, y + Math.sin(a) * 7, 5, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = '#5d4426'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 13, y + 6); ctx.lineTo(x + 13, y - 4); ctx.moveTo(x - 13, y - 4); ctx.lineTo(x + 13, y + 6); ctx.stroke();
    const flick = Math.sin(time * 11 + x) * 3;
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(x - 10, y + 4); ctx.quadraticCurveTo(x, y - 26 - flick, x + 10, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(x - 5, y + 4); ctx.quadraticCurveTo(x, y - 15 - flick, x + 5, y + 4); ctx.closePath(); ctx.fill();
  } else if (b.kind === 'wall') {
    ctx.fillStyle = '#8a6a3d';
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(x + i * 13 - 5, y - 24, 10, 34);
      ctx.beginPath(); ctx.moveTo(x + i * 13 - 5, y - 24); ctx.lineTo(x + i * 13, y - 32); ctx.lineTo(x + i * 13 + 5, y - 24); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#6f552f'; ctx.fillRect(x - 21, y - 14, 42, 5);
  } else if (b.kind === 'shelter') {
    ctx.fillStyle = '#4c7d3c';
    ctx.beginPath(); ctx.moveTo(x - 30, y + 10); ctx.lineTo(x, y - 32); ctx.lineTo(x + 30, y + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a6130';
    ctx.beginPath(); ctx.moveTo(x - 12, y + 10); ctx.lineTo(x, y - 12); ctx.lineTo(x + 12, y + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4426'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 30, y + 10); ctx.lineTo(x, y - 32); ctx.lineTo(x + 30, y + 10); ctx.stroke();
  }
}

function drawHound(ctx, hound, cam) {
  if (!hound.alive) return;
  const x = hound.x - cam.x; const y = hound.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 10, 22, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = hound.hurtFlash > 0 ? '#e5e7eb' : '#232336';
  ctx.beginPath(); ctx.ellipse(x, y, 24, 14, 0, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 20, y - 6, 11, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x + 18, y - 26); ctx.lineTo(x + 23, y - 14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 22, y - 14); ctx.lineTo(x + 27, y - 25); ctx.lineTo(x + 30, y - 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#232336'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 22, y - 2); ctx.quadraticCurveTo(x - 34, y - 12, x - 30, y + 4); ctx.stroke();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.arc(x + 23, y - 8, 2.6, 0, 6.29); ctx.arc(x + 28, y - 7, 2.2, 0, 6.29); ctx.fill();
  if (hound.health < hound.maxHealth) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 20, y - 34, 40, 6);
    ctx.fillStyle = '#f43f5e'; ctx.fillRect(x - 20, y - 34, 40 * (hound.health / hound.maxHealth), 6);
  }
}

function drawPlayer(ctx, game, cam) {
  const p = game.player;
  const x = p.x - cam.x; const y = p.y - cam.y;
  const bob = Math.sin(p.walkCycle) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 14, 17, 6, 0, 0, 6.29); ctx.fill();
  // Cloak and body: Wren the lantern-keeper, moss cloak and ember scarf.
  ctx.fillStyle = p.hurtFlash > 0 ? '#fca5a5' : '#38618c';
  ctx.beginPath(); ctx.ellipse(x, y + bob, 14, 16, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2c99a';
  ctx.beginPath(); ctx.arc(x, y - 14 + bob, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.beginPath(); ctx.arc(x, y - 19 + bob, 10, 3.3, 6.1); ctx.fill();
  ctx.fillStyle = '#f97316'; ctx.fillRect(x - 9, y - 6 + bob, 18, 5);
  // Lantern in the facing hand.
  const lx = x + p.facing * 18; const ly = y + 2 + bob;
  ctx.strokeStyle = '#374151'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + p.facing * 10, y - 2 + bob); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(lx, ly + 4, 5.5, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#111827'; ctx.strokeRect(lx - 5, ly - 2, 10, 11);
  if (game.inventory.hasSpear) {
    ctx.strokeStyle = '#8a6a3d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - p.facing * 6, y + 10); ctx.lineTo(x + p.facing * 22, y - 12); ctx.stroke();
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath(); ctx.moveTo(x + p.facing * 22, y - 12); ctx.lineTo(x + p.facing * 28, y - 18); ctx.lineTo(x + p.facing * 25, y - 9); ctx.closePath(); ctx.fill();
  }
  if (p.gatherTimer > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x - 20, y - 42, 40, 6);
    ctx.fillStyle = '#a3e635'; ctx.fillRect(x - 20, y - 42, 40 * (1 - p.gatherTimer / 0.85), 6);
  }
}

function drawNightOverlay(ctx, game, cam) {
  const light = daylightAmount(game.dayFraction);
  const darkness = 1 - light;
  if (darkness < 0.06) return;
  // A flat veil of night first; warm light is then painted back over it as soft glows,
  // so firelight and the lantern read as pools of safety in the dark.
  ctx.fillStyle = `rgba(8, 10, 38, ${darkness * 0.78})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const b of game.buildings) {
    if (b.kind !== 'campfire') continue;
    const x = b.x - cam.x; const y = b.y - cam.y;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 118);
    g.addColorStop(0, 'rgba(255, 170, 60, 0.22)');
    g.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 118, 0, 6.29); ctx.fill();
  }
  const px = game.player.x - cam.x; const py = game.player.y - cam.y;
  const g2 = ctx.createRadialGradient(px, py, 4, px, py, 80);
  g2.addColorStop(0, 'rgba(255, 214, 90, 0.18)');
  g2.addColorStop(1, 'rgba(255, 214, 90, 0)');
  ctx.fillStyle = g2;
  ctx.beginPath(); ctx.arc(px, py, 92, 0, 6.29); ctx.fill();
}

function bar(ctx, x, y, w, value, max, fill, label) {
  ctx.fillStyle = 'rgba(12, 18, 10, 0.78)';
  ctx.fillRect(x - 3, y - 3, w + 6, 24);
  ctx.fillStyle = '#1f2937'; ctx.fillRect(x, y, w, 18);
  ctx.fillStyle = fill; ctx.fillRect(x, y, w * Math.max(0, value / max), 18);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`${label} ${Math.ceil(value)}/${max}`, x + 6, y + 14);
}

export function drawHUD(ctx, game) {
  bar(ctx, 16, 14, 190, game.player.health, NEEDS.maxHealth, '#ef4444', 'HEALTH');
  bar(ctx, 16, 44, 190, game.player.hunger, NEEDS.maxHunger, '#f59e0b', 'HUNGER');

  // Day clock
  const cx = VIEW.width - 66; const cy = 52;
  ctx.fillStyle = 'rgba(12, 18, 10, 0.78)';
  ctx.beginPath(); ctx.arc(cx, cy, 42, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#d6c478'; ctx.lineWidth = 2; ctx.stroke();
  const ang = (game.dayFraction - 0.25) * Math.PI * 2;
  const isN = isNight(game);
  ctx.fillStyle = isN ? '#c7d2fe' : '#facc15';
  ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 27, cy + Math.sin(ang) * 27, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`DAY ${game.dayCount}`, cx, cy + 4);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(isN ? 'NIGHT' : 'DAY', cx, cy + 19);
  ctx.textAlign = 'left';

  // Inventory strip
  const items = ['wood', 'stone', 'berry', 'roast'];
  const icons = { wood: '#b07a3f', stone: '#9ca3af', berry: '#c084fc', roast: '#fb923c' };
  items.forEach((item, i) => {
    const x = 16 + i * 92; const y = VIEW.height - 58;
    ctx.fillStyle = 'rgba(12, 18, 10, 0.82)'; ctx.fillRect(x, y, 84, 44);
    ctx.strokeStyle = '#4c7d3c'; ctx.strokeRect(x, y, 84, 44);
    ctx.fillStyle = icons[item]; ctx.beginPath(); ctx.arc(x + 16, y + 22, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`${game.inventory[item]}`, x + 30, y + 20);
    ctx.font = '9.5px system-ui, sans-serif'; ctx.fillStyle = '#d1d5db';
    ctx.fillText(ITEM_LABELS[item], x + 30, y + 34);
  });
  if (game.inventory.hasSpear) {
    ctx.fillStyle = 'rgba(12, 18, 10, 0.82)'; ctx.fillRect(384, VIEW.height - 58, 104, 44);
    ctx.strokeStyle = '#d6c478'; ctx.strokeRect(384, VIEW.height - 58, 104, 44);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('STONE SPEAR', 392, VIEW.height - 30);
  }

  // Build / craft menu
  ctx.fillStyle = 'rgba(12, 18, 10, 0.82)';
  ctx.fillRect(VIEW.width - 252, VIEW.height - 118, 236, 104);
  ctx.strokeStyle = '#4c7d3c'; ctx.strokeRect(VIEW.width - 252, VIEW.height - 118, 236, 104);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('BUILD & CRAFT', VIEW.width - 244, VIEW.height - 98);
  ctx.font = '11.5px system-ui, sans-serif';
  const shortCost = (cost) => Object.entries(cost).map(([item, n]) => `${n} ${item}`).join(' + ');
  let row = 0;
  for (const [kind, spec] of Object.entries(BUILD_KINDS)) {
    const y = VIEW.height - 78 + row * 20;
    const afford = canAfford(game.inventory, spec.cost);
    ctx.fillStyle = game.buildMode === kind ? '#ffd166' : afford ? '#e5e7eb' : '#6b7280';
    ctx.fillText(`[${spec.key}] ${spec.label} - ${shortCost(spec.cost)}`, VIEW.width - 244, y);
    row += 1;
  }
  const spearY = VIEW.height - 78 + row * 20;
  ctx.fillStyle = game.inventory.hasSpear ? '#6b7280' : '#e5e7eb';
  ctx.fillText('[C] Stone Spear - 3 wood + 2 stone', VIEW.width - 244, spearY);

  // Message and gathered flash
  if (game.messageTimer > 0) {
    ctx.fillStyle = 'rgba(12, 18, 10, 0.85)';
    const w = Math.min(620, 26 + game.message.length * 7.4);
    ctx.fillRect((VIEW.width - w) / 2, 12, w, 30);
    ctx.fillStyle = '#fef3c7'; ctx.font = '13.5px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(game.message, VIEW.width / 2, 32);
    ctx.textAlign = 'left';
  }
  if (game.gatheredFlashTimer > 0 && game.gatheredFlash) {
    ctx.fillStyle = '#a3e635'; ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(game.gatheredFlash, VIEW.width / 2, 120);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '11.5px system-ui, sans-serif';
  ctx.fillText('WASD move - E gather - F eat - Mouse click: attack / place building', 16, VIEW.height - 68);
}

export function drawGame(ctx, game) {
  const cam = cameraFor(game.player);
  drawGround(ctx, game, cam);
  const drawables = [];
  for (const node of game.world.nodes) if (node.hitsLeft > 0) drawables.push({ y: node.y, fn: () => drawNode(ctx, node, cam, game.time) });
  for (const b of game.buildings) drawables.push({ y: b.y, fn: () => drawBuilding(ctx, b, cam, game.time) });
  for (const h of game.hounds) drawables.push({ y: h.y, fn: () => drawHound(ctx, h, cam) });
  drawables.push({ y: game.player.y, fn: () => drawPlayer(ctx, game, cam) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();
  drawNightOverlay(ctx, game, cam);
  drawHUD(ctx, game);
  if (game.buildMode) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.92)'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`Placing: ${BUILD_KINDS[game.buildMode].label} - click in the world, Esc to cancel`, VIEW.width / 2, VIEW.height - 128);
    ctx.textAlign = 'left';
  }
  if (game.over) {
    ctx.fillStyle = 'rgba(5, 6, 18, 0.78)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fca5a5'; ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('THE HOLLOW CLAIMS YOU', VIEW.width / 2, VIEW.height / 2 - 30);
    ctx.fillStyle = '#e5e7eb'; ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`You survived ${game.wonDays} night(s) and felled ${game.kills} Umbral Hound(s).`, VIEW.width / 2, VIEW.height / 2 + 8);
    ctx.fillText('Press Enter to try again.', VIEW.width / 2, VIEW.height / 2 + 40);
    ctx.textAlign = 'left';
  }
}
