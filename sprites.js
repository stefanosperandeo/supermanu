const Sprites = {
  // Vignetta illustrata 16-bit stile sigla Dead-End Job per la schermata intro di ogni livello
  drawIntroVignette(ctx, mode, frame) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.save();

    // Sfondo dark-noir 16-bit
    ctx.fillStyle = '#07070c';
    ctx.fillRect(0, 0, w, h);

    // Fascia diagonale rossa/gialla sullo sfondo
    ctx.fillStyle = '#181024';
    ctx.beginPath();
    ctx.moveTo(0, 90);
    ctx.lineTo(w, 30);
    ctx.lineTo(w, 260);
    ctx.lineTo(0, 320);
    ctx.closePath();
    ctx.fill();

    // Cornice vignetta centrale stile title-card
    const vx = w / 2 - 110;
    const vy = 32;
    ctx.fillStyle = '#0f0f1a';
    ctx.fillRect(vx, vy, 220, 110);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(vx, vy, 220, 110);

    // Disegna scena animata in base al turno
    if (mode === 'OFFICE_SORT') {
      // Nastro + Stella vs Manu con pacchi
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(vx + 14, vy + 78, 192, 14);
      this.drawPackage(ctx, vx + 30 + ((frame * 1.5) % 80), vy + 56, false);
      this.drawPackage(ctx, vx + 115, vy + 56, true);
      this.drawManu(ctx, vx + 165, vy + 42, 26, 46, -1, 'transpallet', 2, frame);
    } else if (mode === 'HEAT_SURVIVAL') {
      // Sole gigante rosso-giallo + Manu col ventilatore
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(vx + 165, vy + 36, 26 + Math.sin(frame * 0.15) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(vx + 165, vy + 36, 17, 0, Math.PI * 2);
      ctx.fill();
      this.drawManu(ctx, vx + 55, vy + 46, 26, 46, 1, 'fan', 0, frame);
    } else if (mode === 'COLD_BLIZZARD') {
      // Bufera + Manu con sciarpa e guanti
      ctx.fillStyle = '#38bdf8';
      for (let i = 0; i < 18; i++) {
        const sx = vx + 10 + ((i * 29 - frame * 3 + 400) % 200);
        const sy = vy + 10 + ((i * 19 + frame * 2) % 90);
        ctx.fillRect(sx, sy, 4, 4);
      }
      this.drawManu(ctx, vx + 95, vy + 46, 26, 46, 1, 'winter', 0, frame);
    } else {
      // Manu e Stewie sotto un lampione al parco
      ctx.fillStyle = '#15803d';
      ctx.fillRect(vx + 10, vy + 88, 200, 14);
      this.drawManu(ctx, vx + 75, vy + 44, 26, 46, 1, 'biscuits', 0, frame);
      this.drawStewie(ctx, vx + 125, vy + 54, false, frame);
    }

    ctx.restore();
  },

  // SuperManu 16-bit con contorno nero netto e ombreggiatura contrastata
  drawManu(ctx, x, y, w, h, facing, powerType, carryingCount, frame) {
    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(facing, 1);

    // Transpallet giallo industriale
    if (powerType === 'transpallet') {
      ctx.fillStyle = '#000';
      ctx.fillRect(-19, 39, 38, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-18, 40, 36, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-16, 26, 4, 14);
    }

    // Contorno testa/capelli
    ctx.fillStyle = '#000';
    ctx.fillRect(-10, -1, 20, 20);

    // Capelli castano scuro con riflesso
    ctx.fillStyle = '#291509';
    ctx.fillRect(-9, 0, 18, 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-7, 1, 10, 2);

    // Viso con ombra netta
    ctx.fillStyle = '#f5b882';
    ctx.fillRect(-8, 6, 16, 12);
    ctx.fillStyle = '#d98a54';
    ctx.fillRect(-8, 6, 4, 12);

    // Occhio e bocca determinata
    ctx.fillStyle = '#000';
    ctx.fillRect(3, 9, 3, 3);
    ctx.fillRect(1, 14, 6, 2);

    // Busto: camicia azzurro neon con ombra e cravatta rossa
    ctx.fillStyle = '#000';
    ctx.fillRect(-10, 18, 20, 16);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-9, 19, 18, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-3, 19, 12, 14);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(1, 19, 3, 11);

    // Sciarpa e guanti (Livello Freddo)
    if (powerType === 'winter') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, 17, 20, 5);
      ctx.fillRect(-9, 22, 5, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, 25, 7, 7);
    }

    // Ventilatore portatile (Livello Caldo)
    if (powerType === 'fan') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(8, 20, 6, 8);
      ctx.fillStyle = '#22d3ee';
      const spin = Math.sin(frame * 0.9) * 7;
      ctx.fillRect(13, 22 - Math.abs(spin) / 2, 4, Math.abs(spin) + 3);
    }

    // Biscottini (Livello Stewie)
    if (powerType === 'biscuits') {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(8, 24, 8, 5);
    }

    // Pacchi impilati (Livello Ufficio)
    for (let i = 0; i < carryingCount; i++) {
      const py = 11 - i * 16;
      ctx.fillStyle = '#000';
      ctx.fillRect(7, py - 1, 20, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(8, py, 18, 14);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(15, py, 4, 14);
    }

    // Pantaloni scuri e scarpe
    const step = Math.sin(frame * 0.35) * 3;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, 34, 7, 8 + step * 0.4);
    ctx.fillRect(2, 34, 7, 8 - step * 0.4);
    ctx.fillStyle = '#000';
    ctx.fillRect(-9, 41, 8, 4);
    ctx.fillRect(2, 41, 8, 4);

    ctx.restore();
  },

  drawPackage(ctx, x, y, isBad) {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 1, y - 1, 28, 24);
    ctx.fillStyle = isBad ? '#dc2626' : '#d97706';
    ctx.fillRect(x, y, 26, 22);
    ctx.fillStyle = isBad ? '#facc15' : '#fde68a';
    if (isBad) {
      ctx.font = 'bold 13px Courier New';
      ctx.fillText('NO!', x + 3, y + 15);
    } else {
      ctx.fillRect(x + 11, y, 4, 22);
    }
    ctx.restore();
  },

  drawPowerup(ctx, x, y, type, frame) {
    const bob = Math.sin(frame * 0.14) * 3;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 26, 26);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(2, 2, 24, 24);

    if (type === 'transpallet') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(3, 17, 22, 5);
      ctx.fillRect(5, 7, 4, 11);
    } else if (type === 'fan') {
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(14, 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(12, 20, 4, 5);
    } else if (type === 'winter') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(5, 8, 18, 6);
      ctx.fillRect(16, 14, 5, 9);
    } else if (type === 'biscuits') {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(5, 11, 18, 6);
      ctx.fillRect(4, 9, 4, 10);
      ctx.fillRect(20, 9, 4, 10);
    }
    ctx.restore();
  },

  drawStewie(ctx, x, y, isDoingBusiness, frame) {
    const bounce = isDoingBusiness ? 0 : Math.abs(Math.sin(frame * 0.14)) * 3;
    ctx.save();
    ctx.translate(x, y - bounce);
    if (isDoingBusiness) ctx.translate(0, 5);

    ctx.fillStyle = '#f5b882';
    ctx.beginPath();
    ctx.ellipse(16, 12, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(11, 12, 3.5, 0, Math.PI * 2);
    ctx.arc(21, 12, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.fillRect(10, 11, 2, 2);
    ctx.fillRect(20, 11, 2, 2);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(8, 21, 16, 10);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(9, 24, 14, 10);
    ctx.restore();
  },

  drawEnemy(ctx, enemy, frame) {
    const { x, y, w, h, type } = enemy;
    ctx.save();
    const walk = Math.sin(frame * 0.2) * 2;

    if (type === 'stella') {
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 3, y - 1, w - 6, h + 1);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x + 4, y, w - 8, 14);
      ctx.fillStyle = '#f5b882';
      ctx.fillRect(x + 6, y + 6, w - 12, 10);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(x + 5, y + 16, w - 10, 18);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 6, y + 14, 12, 10);
    } else if (type === 'heat') {
      const flicker = Math.sin(frame * 0.4) * 4;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h - 12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(x + 4, y + 16);
      ctx.lineTo(x + w / 2, y - 5 + flicker);
      ctx.lineTo(x + w - 4, y + 16);
      ctx.fill();
    } else if (type === 'cold') {
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 18, 14, 0, Math.PI * 2);
      ctx.arc(x + w / 2, y + 7, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 18, 12, 0, Math.PI * 2);
      ctx.arc(x + w / 2, y + 7, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 10, y + 5, 3, 3);
      ctx.fillRect(x + 17, y + 5, 3, 3);
    } else if (type === 'dog') {
      ctx.fillStyle = '#000';
      ctx.fillRect(x + 1, y + 9, w - 2, 16);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 2, y + 10, w - 4, 14);
      ctx.fillRect(x, y + 4, 12, 10);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 3, y + 6, 3, 3);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + 2, y + 11, 4, 3);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + 4, y + 24 + walk, 5, 6);
      ctx.fillRect(x + w - 9, y + 24 - walk, 5, 6);
    }
    ctx.restore();
  }
};
