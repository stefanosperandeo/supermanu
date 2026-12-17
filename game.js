const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const hudScore = document.getElementById('hud-score');
const hudLives = document.getElementById('hud-lives');
const hudWorld = document.getElementById('hud-world');
const hudTime = document.getElementById('hud-time');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const btnStart = document.getElementById('btn-start');
const btnMute = document.getElementById('btn-mute');

const keys = { left: false, right: false, jump: false, fire: false };
let gameState = 'TITLE';
let currentLevelIdx = 0;
let score = 0;
let lives = 3;
let timeLeft = 90;
let timerAccum = 0;
let frameCount = 0;

let levelData = null;
let hazards = [];
let pickups = [];
let projectiles = [];
let particles = [];
let spawnTimer = 0;

let sortedPackages = 0;
let surviveProgress = 0;
let bodyMeter = 50;
let gardens = [];
let activeGardenIdx = 0;
let gardenProgress = 0;
let completedGardens = 0;

const player = {
  x: 380, y: 344, w: 26, h: 46,
  vx: 0, vy: 0, facing: 1,
  grounded: false, powerType: null,
  carrying: 0, invuln: 0, fireCooldown: 0
};

function showOverlay(title, subtitle, buttonText, nextState) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  btnStart.textContent = buttonText;
  overlay.classList.add('visible');
  overlay.style.background = nextState === 'INTRO' ? 'rgba(6, 6, 10, 0.72)' : 'rgba(6, 6, 10, 0.95)';
  gameState = nextState;
}

function hideOverlay() {
  overlay.classList.remove('visible');
}

function startLevel(idx) {
  currentLevelIdx = idx;
  levelData = Object.assign({}, LEVELS[idx]);
  player.x = 380;
  player.y = 344;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.powerType = null;
  player.carrying = 0;
  player.invuln = 60;

  hazards = [];
  pickups = [];
  projectiles = [];
  particles = [];
  spawnTimer = 0;
  timeLeft = 90;

  sortedPackages = 0;
  surviveProgress = 0;
  bodyMeter = levelData.mode === 'HEAT_DODGE' ? 20 : 100;
  completedGardens = 0;
  gardenProgress = 0;

  if (levelData.mode === 'OFFICE_SORT') {
    pickups.push({ x: 385, y: 255, type: 'transpallet' });
  } else if (levelData.mode === 'HEAT_DODGE') {
    pickups.push({ x: 385, y: 265, type: 'fan' });
  } else if (levelData.mode === 'COLD_BLIZZARD') {
    pickups.push({ x: 385, y: 265, type: 'winter' });
  } else if (levelData.mode === 'STEWIE_PARK') {
    pickups.push({ x: 385, y: 255, type: 'biscuits' });
    gardens = [
      { x: 90, y: 368, w: 95, h: 22, done: false },
      { x: 350, y: 368, w: 95, h: 22, done: false },
      { x: 615, y: 368, w: 95, h: 22, done: false }
    ];
    activeGardenIdx = 0;
  }

  updateHUD();
  showOverlay(`${levelData.world}: ${levelData.title}`, levelData.intro, 'INIZIA TURNO', 'INTRO');
}
function updateHUD() {
  hudScore.textContent = String(score).padStart(6, '0');
  hudLives.textContent = lives > 0 ? '❤️'.repeat(lives) : '💀';
  hudWorld.textContent = LEVELS[currentLevelIdx].world;
  hudTime.textContent = Math.ceil(timeLeft);
}

function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 1) * 6, life: 24, color });
  }
}

function useActionPower() {
  if (!player.powerType || player.powerType === 'transpallet' || player.fireCooldown > 0) return;
  sound.fireball();
  player.fireCooldown = 18;
  projectiles.push({
    x: player.x + (player.facing === 1 ? player.w : -10),
    y: player.y + 18,
    vx: player.facing * 9,
    vy: levelData.mode === 'HEAT_DODGE' ? -3.5 : 0,
    kind: player.powerType
  });
}

function hurtPlayer() {
  if (player.invuln > 0) return;
  if (player.powerType) {
    player.powerType = null;
    player.carrying = Math.min(player.carrying, 1);
    player.invuln = 80;
    sound.hurt();
    spawnParticles(player.x + 13, player.y + 20, '#facc15', 12);
    return;
  }
  lives--;
  sound.hurt();
  updateHUD();
  if (lives <= 0) {
    sound.stopBGM();
    showOverlay('TURNO FALLITO!', `Punteggio finale: ${score}`, 'RIGIOCA DA CAPO', 'GAMEOVER');
  } else {
    player.invuln = 80;
    bodyMeter = levelData.mode === 'HEAT_DODGE' ? 20 : 100;
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function nextLevel() {
  score += Math.ceil(timeLeft) * 10;
  updateHUD();
  sound.levelClear();
  if (currentLevelIdx < LEVELS.length - 1) {
    startLevel(currentLevelIdx + 1);
  } else {
    showOverlay('TUTTI I 4 TURNI COMPLETATI!', `Grande SuperManu! Punteggio: ${score}`, 'GIOCA ANCORA', 'VICTORY');
  }
}

function update() {
  frameCount++;
  if (gameState !== 'PLAYING') return;

  timerAccum++;
  if (timerAccum >= 60) {
    timerAccum = 0;
    timeLeft--;
    if (timeLeft <= 0) { hurtPlayer(); timeLeft = 90; }
    updateHUD();
  }

  if (player.invuln > 0) player.invuln--;
  if (player.fireCooldown > 0) player.fireCooldown--;

  let speed = player.powerType === 'transpallet' ? 5.6 : 4.6;
  let friction = 0.74;
  let windPush = 0;

  if (levelData.mode === 'COLD_BLIZZARD') {
    windPush = player.powerType === 'winter' ? 0 : -1.5;
    friction = player.powerType === 'winter' ? 0.74 : 0.93;
    if (player.powerType !== 'winter') {
      bodyMeter += Math.abs(player.vx) > 0.6 ? 0.08 : -0.18;
      bodyMeter = Math.max(0, Math.min(100, bodyMeter));
      if (bodyMeter <= 0) { bodyMeter = 100; hurtPlayer(); }
    }
  } else if (levelData.mode === 'HEAT_DODGE') {
    bodyMeter += player.powerType === 'fan' ? -0.12 : 0.14;
    bodyMeter = Math.max(0, Math.min(100, bodyMeter));
    if (bodyMeter >= 100) { bodyMeter = 20; hurtPlayer(); }
  }

  if (keys.left) { player.vx = -speed; player.facing = -1; }
  else if (keys.right) { player.vx = speed; player.facing = 1; }
  else { player.vx *= friction; if (Math.abs(player.vx) < 0.1) player.vx = 0; }

  if (keys.jump && player.grounded) { player.vy = -11.8; player.grounded = false; sound.jump(); }
  if (keys.fire) useActionPower();

  player.vy += 0.55;
  player.x = Math.max(10, Math.min(764, player.x + player.vx + windPush));
  player.y += player.vy;
  player.grounded = false;

  if (player.y + player.h >= 390) { player.y = 390 - player.h; player.vy = 0; player.grounded = true; }
  if (player.vy > 0 && player.x + player.w > 270 && player.x < 530 && player.y + player.h >= 295 && player.y + player.h - player.vy <= 305) {
    player.y = 295 - player.h; player.vy = 0; player.grounded = true;
  }

  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    if (rectsOverlap(player, { x: pk.x, y: pk.y, w: 28, h: 28 })) {
      pickups.splice(i, 1); sound.powerup(); score += 300;
      if (pk.type === 'water') bodyMeter = Math.max(0, bodyMeter - 35);
      else if (pk.type === 'mug') bodyMeter = Math.min(100, bodyMeter + 35);
      else player.powerType = pk.type;
      spawnParticles(pk.x + 14, pk.y + 14, '#facc15', 10); updateHUD();
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.x += pr.vx; pr.y += pr.vy;
    let hit = false;
    for (let j = hazards.length - 1; j >= 0; j--) {
      if (rectsOverlap({ x: pr.x, y: pr.y, w: 18, h: 18 }, hazards[j])) {
        spawnParticles(hazards[j].x + 12, hazards[j].y + 12, '#fff', 10);
        hazards.splice(j, 1); hit = true; score += 150; sound.stomp(); updateHUD(); break;
      }
    }
    if (hit || pr.x < -20 || pr.x > 820 || pr.y < -20) projectiles.splice(i, 1);
  }

  spawnTimer++;
  if (levelData.mode === 'OFFICE_SORT') {
    if (spawnTimer >= 80) {
      spawnTimer = 0;
      hazards.push({ x: 20, y: 344, w: 26, h: 22, vx: 2.2, vy: 0, type: 'pkg', bad: Math.random() < 0.35 });
    }
    const maxCarry = player.powerType === 'transpallet' ? 3 : 1;
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i]; h.x += h.vx;
      if (rectsOverlap(player, h)) {
        if (h.bad) { hazards.splice(i, 1); hurtPlayer(); continue; }
        else if (player.carrying < maxCarry) {
          player.carrying++; hazards.splice(i, 1); sound.coin();
          spawnParticles(h.x + 13, h.y + 10, '#f59e0b', 6); continue;
        }
      }
      if (h.x > 265) hazards.splice(i, 1);
    }
    if (player.x > 685 && player.carrying > 0) {
      sortedPackages += player.carrying; score += player.carrying * 250; player.carrying = 0;
      sound.powerup(); spawnParticles(730, 340, '#22c55e', 14); updateHUD();
      if (sortedPackages >= levelData.target) { nextLevel(); return; }
    }
  } else if (levelData.mode === 'HEAT_DODGE') {
    surviveProgress += 1 / 60;
    if (surviveProgress >= levelData.target) { nextLevel(); return; }
    if (spawnTimer % 36 === 0) hazards.push({ x: 30 + Math.random() * 720, y: -24, w: 24, h: 26, vx: 0, vy: 3.4 + Math.random() * 1.5, type: 'fire_rain' });
    if (spawnTimer % 240 === 0) pickups.push({ x: 60 + Math.random() * 660, y: 356, type: 'water' });
  } else if (levelData.mode === 'COLD_BLIZZARD') {
    surviveProgress += 1 / 60;
    if (surviveProgress >= levelData.target) { nextLevel(); return; }
    if (spawnTimer % 65 === 0) {
      const high = Math.random() < 0.35;
      hazards.push({ x: 810, y: high ? 315 : 356, w: 32, h: 34, vx: -3.6, vy: 0, type: 'ice_block' });
    }
    if (spawnTimer % 240 === 0) pickups.push({ x: 100 + Math.random() * 580, y: 356, type: 'mug' });
  } else if (levelData.mode === 'STEWIE_PARK') {
    if (spawnTimer % 115 === 0) {
      const fromLeft = Math.random() < 0.5;
      hazards.push({ x: fromLeft ? -30 : 810, y: 360, w: 34, h: 30, vx: fromLeft ? 2.5 : -2.5, vy: 0, type: 'dog' });
    }
    const g = gardens[activeGardenIdx];
    if (g && rectsOverlap(player, { x: g.x, y: g.y - 30, w: g.w, h: 52 })) {
      gardenProgress += 0.65;
      if (frameCount % 12 === 0) spawnParticles(player.x - player.facing * 24, 382, '#854d0e', 2);
      if (gardenProgress >= 100) {
        g.done = true; completedGardens++; gardenProgress = 0; score += 500;
        sound.powerup(); updateHUD();
        if (completedGardens >= levelData.target) { nextLevel(); return; }
        activeGardenIdx++;
      }
    }
  }

  if (levelData.mode !== 'OFFICE_SORT') {
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i]; h.x += h.vx; h.y += h.vy;
      if (rectsOverlap(player, h)) { hazards.splice(i, 1); hurtPlayer(); continue; }
      if (h.y > 410 || h.x < -60 || h.x > 860) hazards.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i]; pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life--;
    if (pt.life <= 0) particles.splice(i, 1);
  }
}
function drawBar(x, label, val, max, color) {
  ctx.fillStyle = 'rgba(9, 9, 15, 0.9)';
  ctx.fillRect(x, 14, 226, 26);
  ctx.strokeStyle = '#facc15';
  ctx.strokeRect(x, 14, 226, 26);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 11px Courier New';
  ctx.fillText(label, x + 8, 31);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 112, 20, 104, 14);
  ctx.fillStyle = color;
  ctx.fillRect(x + 112, 20, 104 * Math.max(0, Math.min(1, val / max)), 14);
}

function draw() {
  if (!levelData) return;
  if (gameState === 'INTRO') { Sprites.drawIntroVignette(ctx, levelData.mode, frameCount); return; }

  ctx.fillStyle = levelData.skyColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = levelData.groundColor;
  ctx.fillRect(0, 390, 800, 60);
  ctx.fillRect(270, 295, 260, 16);
  ctx.fillStyle = levelData.accentColor;
  ctx.fillRect(0, 390, 800, 6);
  ctx.fillRect(270, 295, 260, 4);

  if (levelData.mode === 'OFFICE_SORT') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 366, 270, 24);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(0, 366, 270, 24);
    Sprites.drawHazard(ctx, { x: 350, y: 261, w: 28, h: 34, type: 'stella' }, frameCount);
    for (const h of hazards) Sprites.drawPackage(ctx, h.x, h.y, h.bad);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(700, 310, 90, 80);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(700, 310, 90, 80);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px Courier New';
    ctx.fillText('CLIENTI', 720, 355);
    drawBar(16, `PACCHI ${sortedPackages}/${levelData.target}`, sortedPackages, levelData.target, '#22c55e');
  } else if (levelData.mode === 'HEAT_DODGE') {
    for (const h of hazards) Sprites.drawHazard(ctx, h, frameCount);
    drawBar(16, `TEMPO ${Math.ceil(surviveProgress)}/${levelData.target}s`, surviveProgress, levelData.target, '#22c55e');
    drawBar(256, 'CALDO:', bodyMeter, 100, bodyMeter > 70 ? '#ef4444' : '#f97316');
  } else if (levelData.mode === 'COLD_BLIZZARD') {
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < 35; i++) {
      ctx.fillRect((i * 97 - frameCount * 4 + 8000) % 800, (i * 53 + frameCount * 2) % 450, 3, 3);
    }
    for (const h of hazards) Sprites.drawHazard(ctx, h, frameCount);
    drawBar(16, `BUFERA ${Math.ceil(surviveProgress)}/${levelData.target}s`, surviveProgress, levelData.target, '#22c55e');
    drawBar(256, 'CALORE:', bodyMeter, 100, bodyMeter < 30 ? '#ef4444' : '#38bdf8');
  } else if (levelData.mode === 'STEWIE_PARK') {
    gardens.forEach((g, idx) => {
      ctx.fillStyle = g.done ? '#15803d' : (idx === activeGardenIdx ? '#facc15' : '#334155');
      ctx.fillRect(g.x, g.y, g.w, g.h);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px Courier New';
      ctx.fillText(g.done ? 'FATTO!' : (idx === activeGardenIdx ? 'VAI QUI!' : 'AIUOLA'), g.x + 22, g.y + 15);
    });
    for (const h of hazards) Sprites.drawHazard(ctx, h, frameCount);
    const sx = player.x - player.facing * 32;
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(player.x + 12, player.y + 26);
    ctx.lineTo(sx + 16, player.y + 26);
    ctx.stroke();
    Sprites.drawStewie(ctx, sx, player.y + 10, gardenProgress > 0, frameCount);
    drawBar(16, `AIUOLE ${completedGardens}/3`, completedGardens, 3, '#22c55e');
    drawBar(256, 'BISOGNI:', gardenProgress, 100, '#facc15');
  }

  for (const pk of pickups) Sprites.drawPowerup(ctx, pk.x, pk.y, pk.type, frameCount);

  for (const pr of projectiles) {
    ctx.fillStyle = pr.kind === 'biscuits' ? '#f59e0b' : (pr.kind === 'fan' ? '#22d3ee' : '#ef4444');
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const pt of particles) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 4, 4);
  }

  if (player.invuln === 0 || Math.floor(player.invuln / 4) % 2 === 0) {
    Sprites.drawManu(ctx, player.x, player.y, player.w, player.h, player.facing, player.powerType, player.carrying, frameCount);
  }
}

function loop() { update(); draw(); requestAnimationFrame(loop); }

window.addEventListener('keydown', e => {
  if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = true;
  if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = true;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) keys.jump = true;
  if (['KeyX', 'ShiftLeft', 'ShiftRight', 'KeyJ'].includes(e.code)) keys.fire = true;
});
window.addEventListener('keyup', e => {
  if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = false;
  if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = false;
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) keys.jump = false;
  if (['KeyX', 'ShiftLeft', 'ShiftRight', 'KeyJ'].includes(e.code)) keys.fire = false;
});

function bindTouch(id, keyName) {
  const el = document.getElementById(id);
  el.addEventListener('touchstart', e => { e.preventDefault(); keys[keyName] = true; });
  el.addEventListener('touchend', e => { e.preventDefault(); keys[keyName] = false; });
  el.addEventListener('mousedown', () => { keys[keyName] = true; });
  el.addEventListener('mouseup', () => { keys[keyName] = false; });
}
bindTouch('touch-left', 'left');
bindTouch('touch-right', 'right');
bindTouch('touch-jump', 'jump');
bindTouch('touch-fire', 'fire');

btnStart.addEventListener('click', () => {
  sound.init();
  if (gameState === 'TITLE' || gameState === 'GAMEOVER' || gameState === 'VICTORY') {
    score = 0; lives = 3; startLevel(0);
  } else if (gameState === 'INTRO') {
    hideOverlay(); gameState = 'PLAYING'; sound.startBGM();
  }
});

btnMute.addEventListener('click', () => {
  const isMuted = sound.toggleMute();
  btnMute.textContent = isMuted ? '🔇' : '🔊';
  if (!isMuted && gameState === 'PLAYING') sound.startBGM();
});

levelData = Object.assign({}, LEVELS[0]);
loop();
