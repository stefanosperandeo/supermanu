const LEVELS = [
  {
    mode: 'OFFICE_SORT',
    world: 'TURNO 01 // UFFICIO',
    title: 'SMISTAMENTO PACCHI',
    intro: 'OBIETTIVO: Prendi i pacchi buoni dal nastro trasportatore a sinistra e portali al furgone clienti a destra (0/8 pacchi). Evita i pacchi trappola "NO!" lanciati dalla collega Stella e prendi il TRANSPALLET per trasportare 3 pacchi alla volta!',
    skyColor: '#0f101a',
    groundColor: '#1e293b',
    grassColor: '#38bdf8',
    powerType: 'transpallet',
    targetCount: 8,
    width: 800,
    platforms: [
      { x: 0, y: 390, w: 800, h: 60 },
      { x: 260, y: 295, w: 260, h: 18 }
    ]
  },
  {
    mode: 'HEAT_SURVIVAL',
    world: 'TURNO 02 // CALDO',
    title: 'EMERGENZA CALDO TORRIDO',
    intro: 'OBIETTIVO: Raggiungi la Zona Climatizzata prima che la BARRA DEL CALORE arrivi al 100%! Riparati sotto le tettoie d’ombra per raffreddarti e prendi il VENTILATORE per bloccare il caldo e spazzare via le fiammate con FUOCO!',
    skyColor: '#1f0b0b',
    groundColor: '#451a03',
    grassColor: '#f97316',
    powerType: 'fan',
    width: 2400,
    platforms: [
      { x: 0, y: 390, w: 720, h: 60 },
      { x: 800, y: 390, w: 740, h: 60 },
      { x: 1620, y: 390, w: 780, h: 60 },
      { x: 320, y: 270, w: 180, h: 20 },
      { x: 1050, y: 270, w: 200, h: 20 },
      { x: 1820, y: 270, w: 180, h: 20 }
    ],
    shades: [
      { x: 320, y: 290, w: 180, h: 100 },
      { x: 1050, y: 290, w: 200, h: 100 },
      { x: 1820, y: 290, w: 180, h: 100 }
    ],
    powerups: [
      { x: 390, y: 230, type: 'fan' },
      { x: 1130, y: 230, type: 'fan' }
    ],
    enemies: [
      { x: 560, y: 358, w: 30, h: 32, vx: -1.9, minX: 220, maxX: 680, type: 'heat', hp: 1 },
      { x: 1380, y: 358, w: 30, h: 32, vx: -2.2, minX: 830, maxX: 1500, type: 'heat', hp: 1 },
      { x: 2050, y: 358, w: 30, h: 32, vx: -2.4, minX: 1650, maxX: 2220, type: 'heat', hp: 1 }
    ],
    goal: { x: 2280, y: 346 }
  },
  {
    mode: 'COLD_BLIZZARD',
    world: 'TURNO 03 // FREDDO',
    title: 'TEMPESTA DI NEVE E GHIACCIO',
    intro: 'OBIETTIVO: Attraversa la bufera fino al Rifugio Caldo! Le raffiche di vento gelido ti spingono indietro, il ghiaccio scivola e la BARRA DEL CALORE scende se resti fermo. Raccogli GUANTI E SCIARPA per resistere al gelo!',
    skyColor: '#061324',
    groundColor: '#0c4a6e',
    grassColor: '#38bdf8',
    powerType: 'winter',
    width: 2400,
    platforms: [
      { x: 0, y: 390, w: 700, h: 60 },
      { x: 790, y: 340, w: 220, h: 22 },
      { x: 1090, y: 390, w: 620, h: 60 },
      { x: 1790, y: 330, w: 200, h: 22 },
      { x: 2060, y: 390, w: 340, h: 60 },
      { x: 350, y: 275, w: 160, h: 20 }
    ],
    powerups: [
      { x: 410, y: 235, type: 'winter' },
      { x: 1360, y: 350, type: 'winter' }
    ],
    enemies: [
      { x: 540, y: 358, w: 30, h: 32, vx: -1.8, minX: 260, maxX: 660, type: 'cold', hp: 1 },
      { x: 1520, y: 358, w: 30, h: 32, vx: -2.2, minX: 1120, maxX: 1670, type: 'cold', hp: 1 },
      { x: 2180, y: 358, w: 30, h: 32, vx: -2.0, minX: 2070, maxX: 2250, type: 'cold', hp: 1 }
    ],
    goal: { x: 2290, y: 346 }
  },
  {
    mode: 'STEWIE_WALK',
    world: 'TURNO 04 // STEWIE',
    title: 'PASSEGGIATA E BISOGNI',
    intro: 'OBIETTIVO: Porta Stewie al guinzaglio fino all’aiuola finale e fermati lì finché non completa i suoi bisogni (0/100%)! Proteggi Stewie dagli altri cani usando i BISCOTTINI (tasto FUOCO) per calmarli!',
    skyColor: '#091a12',
    groundColor: '#291d12',
    grassColor: '#22c55e',
    powerType: 'biscuits',
    width: 2200,
    platforms: [
      { x: 0, y: 390, w: 2200, h: 60 },
      { x: 360, y: 290, w: 160, h: 20 },
      { x: 1050, y: 290, w: 160, h: 20 }
    ],
    powerups: [
      { x: 420, y: 250, type: 'biscuits' },
      { x: 1110, y: 250, type: 'biscuits' }
    ],
    enemies: [
      { x: 650, y: 360, w: 34, h: 30, vx: -2.2, minX: 300, maxX: 850, type: 'dog', hp: 1 },
      { x: 1250, y: 360, w: 34, h: 30, vx: -2.4, minX: 900, maxX: 1500, type: 'dog', hp: 1 },
      { x: 1750, y: 360, w: 34, h: 30, vx: -2.6, minX: 1450, maxX: 1950, type: 'dog', hp: 1 }
    ],
    goal: { x: 2020, y: 346 }
  }
];
