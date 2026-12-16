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
let timeLeft = 180;
let timerAccum = 0;
let frameCount = 0;
let cameraX = 0;

let levelData = null;
let projectiles = [];
let particles = [];

let beltPackages = [];
let beltSpawnTimer = 0;
let sortedPackages = 0;
let stellaActor = { x: 130, y: 245 };
let officePowerup = { x: 380, y: 255, active: true };

let bodyHeat = 20;
let bodyWarmth = 100;
let windGust = 0;
let stewieNeeds = 0;

const player = {
  x: 120, y: 300, w: 26, h: 46,
  vx: 0, vy: 0, facing: 1,
  grounded: false, powerType: null,
  carrying: 0, invuln: 0, fireCooldown: 0
};

function cloneLevel(idx) {
  const src = LEVELS[idx];
  return {
    ...src,
    platforms: src.platforms.map(p => ({ ...p })),
    shades: src.shades ? src.shades.map(s => ({ ...s })) : [],
    powerups: src.powerups ? src.powerups.map(pw => ({ ...pw, collected: false })) : [],
    enemies: src.enemies ? src.enemies.map(e => ({ ...e, dead: false })) : [],
    goal: src.goal ? { ...src.goal } : null
  };
}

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
  levelData = cloneLevel(idx);
  player.x = 120;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.powerType = null;
  player.carrying = 0;
  player.invuln = 60;
  projectiles = [];
  particles = [];
  cameraX = 0;
  timeLeft = 180;

  beltPackages = [];
  beltSpawnTimer = 0;
  sortedPackages = 0;
  officePowerup = { x: 380, y: 255, active: true };
  bodyHeat = 20;
  bodyWarmth = 100;
  windGust = 0;
  stewieNeeds = 0;

  updateHUD();
  showOverlay(
    `${levelData.world}: ${levelData.title}`,
    levelData.intro,
    'INIZIA TURNO',
    'INTRO'
  );
}

function updateHUD() {
  hudScore.textContent = String(score).padStart(6, '0');
  hudLives.textContent = lives > 0 ? '❤️'.repeat(lives) : '💀';
  hudWorld.textContent = LEVELS[currentLevelIdx].world;
  hudTime.textContent = Math.ceil(timeLeft);
}

function spawnParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 1) * 6,
      life: 25,
      color
    });
  }
}

function useActionPower() {
  if (!player.powerType || player.fireCooldown > 0) return;
  if (player.powerType === 'transpallet') return;
  sound.fireball();
  player.fireCooldown = 20;
  projectiles.push({
    x: player.x + (player.facing === 1 ? player.w : -10),
    y: player.y + 18,
    vx: player.facing * 8.5,
    kind: player.powerType
  });
}

function hurtPlayer() {
  if (player.invuln > 0) return;
  if (player.powerType) {
    player.powerType = null;
    player.carrying = Math.min(player.carrying, 1);
    player.invuln = 90;
    sound.hurt();
    spawnParticles(player.x + 13, player.y + 20, '#facc15', 12);
    return;
  }
  lives--;
  sound.hurt();
  updateHUD();
  if (lives <= 0) {
    sound.stopBGM();
    showOverlay('TURNO FALLITO!', `Punteggio totale: ${score}`, 'RIGIOCA DA CAPO', 'GAMEOVER');
  } else {
    player.x = 120;
    player.y = 260;
    player.vx = 0;
    player.vy = 0;
    player.invuln = 90;
    cameraX = 0;
    bodyHeat = 20;
    bodyWarmth = 100;
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function advanceToNextLevel() {
  score += Math.ceil(timeLeft) * 10;
  updateHUD();
  sound.levelClear();
  if (currentLevelIdx < LEVELS.length - 1) {
    startLevel(currentLevelIdx + 1);
  } else {
    showOverlay(
      'TUTTI I TURNI COMPLETATI!',
      `Grande SuperManu! Hai smistato i pacchi, battuto caldo e freddo e portato Stewie a fare i bisogni! Punteggio: ${score}`,
      'GIOCA ANCORA',
      'VICTORY'
    );
  }
}
function update() {
  frameCount++;
  if (gameState !== 'PLAYING') return;

  timerAccum++;
  if (timerAccum >= 60) {
    timerAccum = 0;
    timeLeft--;
    if (timeLeft <= 0) {
      hurtPlayer();
      timeLeft = 180;
    }
    updateHUD();
  }

  if (player.invuln > 0) player.invuln--;
  if (player.fireCooldown > 0) player.fireCooldown--;

  let speed = 4.4;
  let friction = 0.75;
  let externalPushX = 0;

  if (levelData.mode === 'OFFICE_SORT' && player.powerType === 'transpallet') {
    speed = 5.4;
  }

  if (levelData.mode === 'HEAT_SURVIVAL') {
    const inShade = levelData.shades.some(s => rectsOverlap(player, s));
    if (player.powerType === 'fan') {
      bodyHeat = Math.max(0, bodyHeat - 0.18);
    } else if (inShade) {
      bodyHeat = Math.max(0, bodyHeat - 0.25);
    } else {
      bodyHeat += 0.14;
      speed = 3.5;
    }
    if (bodyHeat >= 100) {
      bodyHeat = 20;
      hurtPlayer();
    }
  }

  if (levelData.mode === 'COLD_BLIZZARD') {
    windGust = Math.sin(frameCount * 0.03) > 0.2 ? -1.6 : 0;
    if (player.powerType === 'winter') {
      windGust = 0;
      friction = 0.75;
      bodyWarmth = Math.min(100, bodyWarmth + 0.2);
    } else {
      friction = 0.94;
      externalPushX = windGust;
      if (Math.abs(player.vx) < 0.5) {
        bodyWarmth -= 0.18;
      } else {
        bodyWarmth = Math.min(100, bodyWarmth + 0.08);
      }
      if (bodyWarmth <= 0) {
        bodyWarmth = 100;
        hurtPlayer();
      }
    }
  }

  if (keys.left) {
    player.vx = -speed;
    player.facing = -1;
  } else if (keys.right) {
    player.vx = speed;
    player.facing = 1;
  } else {
    player.vx *= friction;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
  }

  if (keys.jump && player.grounded) {
    player.vy = -12.0;
    player.grounded = false;
    sound.jump();
  }

  if (keys.fire) useActionPower();

  player.vy += 0.55;
  if (player.vy > 13) player.vy = 13;

  player.x += player.vx + externalPushX;
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > levelData.width) player.x = levelData.width - player.w;

  for (const p of levelData.platforms) {
    if (rectsOverlap(player, p)) {
      if (player.vx + externalPushX > 0) player.x = p.x - player.w;
      else if (player.vx + externalPushX < 0) player.x = p.x + p.w;
    }
  }

  player.y += player.vy;
  player.grounded = false;

  for (const p of levelData.platforms) {
    if (rectsOverlap(player, p)) {
      if (player.vy > 0) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
      } else if (player.vy < 0) {
        player.y = p.y + p.h;
        player.vy = 0;
      }
    }
  }

  if (player.y > canvas.height + 40) hurtPlayer();

  if (levelData.mode === 'OFFICE_SORT') {
    if (officePowerup.active && rectsOverlap(player, { x: officePowerup.x, y: officePowerup.y, w: 28, h: 28 })) {
      officePowerup.active = false;
      player.powerType = 'transpallet';
      score += 500;
      sound.powerup();
      spawnParticles(officePowerup.x + 14, officePowerup.y + 14, '#facc15', 14);
      updateHUD();
    }

    beltSpawnTimer++;
    if (beltSpawnTimer >= 85) {
      beltSpawnTimer = 0;
      const isBad = Math.random() < 0.35;
      beltPackages.push({ x: 20, y: 344, bad: isBad });
    }

    const maxCarry = player.powerType === 'transpallet' ? 3 : 1;

    for (let i = beltPackages.length - 1; i >= 0; i--) {
      const pkg = beltPackages[i];
      pkg.x += 2.0;

      if (rectsOverlap(player, { x: pkg.x, y: pkg.y, w: 26, h: 22 })) {
        if (pkg.bad) {
          beltPackages.splice(i, 1);
          hurtPlayer();
          continue;
        } else if (player.carrying < maxCarry) {
          player.carrying++;
          beltPackages.splice(i, 1);
          sound.coin();
          spawnParticles(pkg.x + 13, pkg.y + 10, '#f59e0b', 6);
          continue;
        }
      }

      if (pkg.x > 255) beltPackages.splice(i, 1);
    }

    if (player.x > 685 && player.carrying > 0) {
      sortedPackages += player.carrying;
      score += player.carrying * 250;
      player.carrying = 0;
      sound.powerup();
      spawnParticles(730, 340, '#22c55e', 14);
      updateHUD();
      if (sortedPackages >= levelData.targetCount) {
        advanceToNextLevel();
        return;
      }
    }
  }

  for (const pw of levelData.powerups) {
    if (!pw.collected && rectsOverlap(player, { x: pw.x, y: pw.y, w: 28, h: 28 })) {
      pw.collected = true;
      player.powerType = pw.type;
      score += 500;
      sound.powerup();
      spawnParticles(pw.x + 14, pw.y + 14, '#facc15', 12);
      updateHUD();
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.x += pr.vx;
    let hit = false;
    for (const e of levelData.enemies) {
      if (!e.dead && rectsOverlap({ x: pr.x, y: pr.y, w: 16, h: 16 }, e)) {
        e.dead = true;
        hit = true;
        score += 250;
        sound.stomp();
        spawnParticles(e.x + 15, e.y + 15, '#ffffff', 10);
        updateHUD();
        break;
      }
    }
    if (hit || pr.x < cameraX - 40 || pr.x > cameraX + canvas.width + 40) {
      projectiles.splice(i, 1);
    }
  }

  for (const e of levelData.enemies) {
    if (e.dead) continue;
    e.x += e.vx;
    if (e.x <= e.minX || e.x + e.w >= e.maxX) e.vx *= -1;

    if (rectsOverlap(player, e)) {
      const stomped = player.vy > 0 && player.y + player.h - player.vy <= e.y + 14;
      if (stomped) {
        player.vy = -9.5;
        e.dead = true;
        score += 200;
        sound.stomp();
        spawnParticles(e.x + 15, e.y + 15, '#ffffff', 10);
        updateHUD();
      } else {
        hurtPlayer();
      }
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vy += 0.25;
    pt.life--;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  if (levelData.mode === 'HEAT_SURVIVAL' || levelData.mode === 'COLD_BLIZZARD') {
    if (rectsOverlap(player, { x: levelData.goal.x, y: levelData.goal.y, w: 44, h: 44 })) {
      advanceToNextLevel();
      return;
    }
  } else if (levelData.mode === 'STEWIE_WALK') {
    const atGarden = rectsOverlap(player, { x: levelData.goal.x - 20, y: levelData.goal.y, w: 90, h: 44 });
    if (atGarden) {
      stewieNeeds = Math.min(100, stewieNeeds + 0.55);
      if (frameCount % 12 === 0) {
        spawnParticles(player.x - player.facing * 26, player.y + 32, '#854d0e', 2);
      }
      if (stewieNeeds >= 100) {
        advanceToNextLevel();
        return;
      }
    }
  }

  cameraX = player.x - canvas.width * 0.35;
  if (cameraX < 0) cameraX = 0;
  if (cameraX > levelData.width - canvas.width) cameraX = levelData.width - canvas.width;
}
function drawStatusBar(label, value, maxVal, color) {
  ctx.fillStyle = 'rgba(9, 9, 15, 0.9)';
  ctx.fillRect(16, 14, 236, 28);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 14, 236, 28);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 12px Courier New';
  ctx.fillText(label, 24, 32);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(130, 21, 110, 14);
  ctx.fillStyle = color;
  ctx.fillRect(130, 21, 110 * Math.max(0, Math.min(1, value / maxVal)), 14);
}

function draw() {
  if (!levelData) return;

  if (gameState === 'INTRO') {
    Sprites.drawIntroVignette(ctx, levelData.mode, frameCount);
    return;
  }

  ctx.fillStyle = levelData.skyColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < canvas.width; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvas.height);
    ctx.stroke();
  }

  if (levelData.mode === 'COLD_BLIZZARD') {
    ctx.fillStyle = '#bae6fd';
    for (let i = 0; i < 35; i++) {
      const sx = (i * 97 - frameCount * (windGust !== 0 ? 4 : 1.2) + 8000) % canvas.width;
      const sy = (i * 53 + frameCount * 2.2) % canvas.height;
      ctx.fillRect(sx, sy, 3, 3);
    }
  } else if (levelData.mode === 'HEAT_SURVIVAL') {
    ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
    ctx.beginPath();
    ctx.arc(700, 70, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.beginPath();
    ctx.arc(700, 70, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-Math.floor(cameraX), 0);

  for (const s of levelData.shades) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(s.x, s.y, s.w, s.h);
  }

  for (const p of levelData.platforms) {
    ctx.fillStyle = levelData.groundColor;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = levelData.grassColor;
    ctx.fillRect(p.x, p.y, p.w, 6);
  }

  if (levelData.mode === 'OFFICE_SORT') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 366, 270, 24);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(0, 366, 270, 24);
    ctx.fillStyle = '#94a3b8';
    for (let rx = (frameCount * 2) % 24; rx < 260; rx += 24) {
      ctx.beginPath();
      ctx.arc(rx, 378, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    Sprites.drawEnemy(ctx, { x: stellaActor.x + 220, y: 261, w: 28, h: 34, type: 'stella' }, frameCount);

    if (officePowerup.active) {
      Sprites.drawPowerup(ctx, officePowerup.x, officePowerup.y, 'transpallet', frameCount);
    }

    for (const pkg of beltPackages) {
      Sprites.drawPackage(ctx, pkg.x, pkg.y, pkg.bad);
    }

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(700, 310, 90, 80);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(700, 310, 90, 80);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(708, 322, 30, 26);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px Courier New';
    ctx.fillText('CLIENTI', 722, 368);
  } else {
    for (const pw of levelData.powerups) {
      if (!pw.collected) Sprites.drawPowerup(ctx, pw.x, pw.y, pw.type, frameCount);
    }

    ctx.fillStyle = levelData.mode === 'STEWIE_WALK' ? '#15803d' : '#0f172a';
    ctx.fillRect(levelData.goal.x, levelData.goal.y, 64, 44);
    ctx.strokeStyle = '#facc15';
    ctx.strokeRect(levelData.goal.x, levelData.goal.y, 64, 44);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 10px Courier New';
    ctx.fillText(levelData.mode === 'STEWIE_WALK' ? 'AIUOLA' : 'ARRIVO', levelData.goal.x + 12, levelData.goal.y + 25);
  }

  for (const e of levelData.enemies) {
    if (!e.dead) Sprites.drawEnemy(ctx, e, frameCount);
  }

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

  if (levelData.mode === 'STEWIE_WALK') {
    const sx = player.x - player.facing * 34;
    const sy = player.y + 10;
    const isDoing = stewieNeeds > 0 && stewieNeeds < 100;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.x + 10, player.y + 26);
    ctx.lineTo(sx + 16, sy + 18);
    ctx.stroke();
    Sprites.drawStewie(ctx, sx, sy, isDoing, frameCount);
  }

  if (player.invuln === 0 || Math.floor(player.invuln / 4) % 2 === 0) {
    Sprites.drawManu(ctx, player.x, player.y, player.w, player.h, player.facing, player.powerType, player.carrying, frameCount);
  }

  ctx.restore();

  if (levelData.mode === 'OFFICE_SORT') {
    drawStatusBar(`PACCHI: ${sortedPackages}/${levelData.targetCount}`, sortedPackages, levelData.targetCount, '#22c55e');
  } else if (levelData.mode === 'HEAT_SURVIVAL') {
    drawStatusBar('CALDO:', bodyHeat, 100, bodyHeat > 70 ? '#ef4444' : '#f97316');
  } else if (levelData.mode === 'COLD_BLIZZARD') {
    drawStatusBar('CALORE:', bodyWarmth, 100, bodyWarmth < 30 ? '#ef4444' : '#38bdf8');
  } else if (levelData.mode === 'STEWIE_WALK') {
    drawStatusBar('BISOGNI:', stewieNeeds, 100, '#facc15');
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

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
    score = 0;
    lives = 3;
    startLevel(0);
  } else if (gameState === 'INTRO') {
    hideOverlay();
    gameState = 'PLAYING';
    sound.startBGM();
  }
});

btnMute.addEventListener('click', () => {
  const isMuted = sound.toggleMute();
  btnMute.textContent = isMuted ? '🔇' : '🔊';
  if (!isMuted && gameState === 'PLAYING') sound.startBGM();
});

levelData = cloneLevel(0);
loop();
