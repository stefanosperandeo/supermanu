const LEVELS = [
  {
    mode: 'OFFICE_SORT',
    world: 'TURNO 01 // UFFICIO',
    title: 'SMISTAMENTO PACCHI',
    intro: 'MECCANICA ARCADE: Prendi i pacchi buoni dal nastro a sinistra e consegnali al furgone a destra (0/8 pacchi). Evita i pacchi "NO!" lanciati dalla collega Stella e prendi il TRANSPALLET per trasportare 3 pacchi alla volta!',
    skyColor: '#0f101a',
    groundColor: '#1e293b',
    accentColor: '#38bdf8',
    powerType: 'transpallet',
    target: 8
  },
  {
    mode: 'HEAT_DODGE',
    world: 'TURNO 02 // CALDO',
    title: 'PIOGGIA DI CALORE TORRIDO',
    intro: 'MECCANICA SOPRAVVIVENZA: Resisti 35 secondi nel piazzale rovente! Schiva le fiammate che piovono dal cielo, raccogli l’ACQUA per abbassare la barra del caldo e prendi il VENTILATORE per spazzare via le fiamme con FUOCO!',
    skyColor: '#1f0909',
    groundColor: '#451a03',
    accentColor: '#f97316',
    powerType: 'fan',
    target: 35
  },
  {
    mode: 'COLD_BLIZZARD',
    world: 'TURNO 03 // FREDDO',
    title: 'BUFERA E CUMULI DI GHIACCIO',
    intro: 'MECCANICA BUFERA: Il vento gelido ti spinge indietro e dal lato arrivano blocchi di ghiaccio! Muoviti per non congelare, raccogli le TAZZE CALDE e prendi GUANTI E SCIARPA per frantumare i blocchi con FUOCO per 35 secondi!',
    skyColor: '#061324',
    groundColor: '#0c4a6e',
    accentColor: '#38bdf8',
    powerType: 'winter',
    target: 35
  },
  {
    mode: 'STEWIE_PARK',
    world: 'TURNO 04 // STEWIE',
    title: 'PASSEGGIATA E AIUOLE AL PARCO',
    intro: 'MECCANICA CONTROLLO AREA: Porta Stewie al guinzaglio sopra le 3 aiuole che si illuminano a turno e restaci fermo finché completa i bisogni! Difendi Stewie dagli altri cani lanciando i BISCOTTINI con FUOCO!',
    skyColor: '#091a12',
    groundColor: '#291d12',
    accentColor: '#22c55e',
    powerType: 'biscuits',
    target: 3
  }
];
