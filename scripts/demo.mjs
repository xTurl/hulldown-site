// Runs in the Vue renderer in place of Electron's preload. The account and its battle history are fictional.
export function setupDemo({ session, lang, icons }) {
  if (location.origin !== 'https://renderer.invalid') return;
  localStorage.setItem('hd-language', lang);
  const pl = lang === 'pl';
  const cfg = { accountId: 1, username: 'DemoCommander', region: 'EU', replaysDir: 'demo', autoRefresh: true, hasClaudeApiKey: false };
  const now = Date.now();
  const day = 86400000;
  const tanks = [
    ['Leopard 1','mediumTank','germany',10,537,2275,2716],
    ['E 50 M','mediumTank','germany',10,461,1927,2472],
    ['IS-7','heavyTank','ussr',10,348,2163,2650],
    ['T-100 LT','lightTank','ussr',10,262,1728,1436],
    ['Progetto 46','mediumTank','italy',8,217,2407,2209],
    ['T29','heavyTank','usa',7,206,1673,1509],
    ['AMX 13 90','lightTank','france',9,184,1491,1268],
    ['Tortoise','AT-SPG','uk',9,179,1874,2362],
    ['Centurion 7/1','mediumTank','uk',9,167,1968,2048],
    ['T-44','mediumTank','ussr',8,136,1572,1670],
    ['Maus','heavyTank','germany',10,122,1891,2150],
    ['Tiger II','heavyTank','germany',8,114,1630,1941],
  ].map(([name,type,nation,tier,battles,wn8,avgDamage], i) => {
    const wins = Math.round(battles * (0.32 + wn8 / 8800));
    return { tankId: i + 1, name, tier, type, nation, isPremium: i === 4,
      battles, wins, winRate: wins * 100 / battles, wn8, wnx: wn8 + 179 - i * 6,
      hasExpectedValues: true, avgDamage, avgDamageAssisted: type === 'lightTank' ? 1416 : 782 - i * 24,
      avgDamageAssistedTrack: 148 + i * 23, avgDamageBlocked: i ? 870 + i * 271 : 218,
      avgFrags: wn8 / 1893, avgSpots: type === 'lightTank' ? 3.2 : 1.77 - i * 0.1,
      survivalRate: 29.8 + i % 4 * 3.2, avgXp: Math.round(avgDamage * 0.31) };
  });
  // Static fixtures for js/sample.js. The session, tank and battle ratings
  // were generated separately with Hulldown's aggregateRatings using these
  // fictional denominators. No live XVM request or second formula is needed.
  const expectations = [
    [2250, 1.55, 2760, 3145],
    [2100, 1.55, 1810, 2098],
    [2607, 1.55, 2118, 2419],
    [1300, 2.8, 777, 1113],
  ];
  const ratings = [
    [753,944], [1833,2005], [1653,1889], [613,949], [2548,2948], [3277,3728],
    [806,944], [2214,2476], [1766,2018], [941,1278], [2233,2610], [4152,4720],
  ];
  const results = session.map(([tankName,mapName,damage,win,assist], i) => {
    const tank = tanks.find(t => t.name === tankName);
    const [wn8, wnx] = ratings[i];
    const survived = win && i % 3 !== 1 && i !== 2;
    const netCredits = win ? damage * 6 : -7321;
    return { id: i + 1, accountId: 1, arenaId: String(i + 1), playedAt: now - (session.length - i) * 425000,
      tankName, tankKey: tankName, tankId: tank.tankId, tankType: tank.type, mapName,
      result: win ? 'win' : 'loss', damage, wn8, wnx, battleType: 'Standard', bonusType: 1,
      source: i === 10 ? 'report' : 'replay', abandoned: i === 10, statsEstimated: false,
      assist, kills: Math.floor(damage / 1350), survived,
      lifeTime: survived ? 341 : i === 2 ? 108 : !i ? 89 : 155 + i * 12,
      spotted: [2,1,1,4,0,2,1,1,2,3,2,2][i], droppedCapture: i === 2 ? 4 : 0,
      repairCost: 14000, damageBlocked: 790, damageReceived: 1400, credits: netCredits + 36000,
      netCredits, xp: Math.round(damage / 3), achievements: [],
      markOfMastery: i === 11 ? 3 : 0, marksOnGun: 1, duration: 341, shots: 15, hits: 13, pens: 12 };
  }).reverse();
  function totals(rows) {
    const sum = key => rows.reduce((total, b) => total + Number(b[key]), 0);
    return { battles: rows.length, wins: rows.filter(b => b.result === 'win').length,
      damage: sum('damage'), kills: sum('kills'), spotted: sum('spotted'),
      dropped: sum('droppedCapture'), assist: sum('assist') };
  }
  function summarize(rows) {
    const { battles, wins, damage, assist, kills, spotted, dropped } = totals(rows);
    const n = battles || 1;
    const tankCount = new Set(rows.map(b => b.tankKey)).size;
    const [wn8, wnx] = battles === session.length ? [2146, 2458]
      : battles === 1 ? [rows[0].wn8, rows[0].wnx]
      : tankCount === 1 ? expectations[rows[0].tankId - 1].slice(2) : [null, null];
    return { battles, tankCount, rated: wn8 == null ? 0 : battles, wnxRated: wnx == null ? 0 : battles, wn8, wnx,
      wins, losses: battles - wins, draws: 0, winRate: wins * 100 / n,
      avgDamage: Math.round(damage / n), avgAssist: Math.round(assist / n),
      avgFrags: kills / n, avgSpots: spotted / n, survivalRate: rows.filter(b => b.survived).length * 100 / n,
      totalDamage: damage, totalWins: wins, totalFrags: kills, totalSpotted: spotted, totalDropped: dropped,
      totalNetCredits: rows.reduce((total, b) => total + b.netCredits, 0) };
  }
  const figures = summarize(results);
  const updatedAt = now - day;
  const sample = tanks.slice(0, 4).map(({ name }, i) => {
    const [expDmg, expSpot] = expectations[i];
    const stats = totals(results.filter(b => b.tankKey === name));
    return { key: name, name, totals: stats, total: stats.battles,
      expected: { expDmg, expSpot, expFrag: .94, expDef: .62, expWinRate: .5 } };
  }).sort((a, b) => b.total - a.total);

  const opening = {
    key: 'E 50 M', name: 'E 50 M', kind: 'opening', target: 120, title: 'Plan your retreat',
    instruction: 'Before your first shot, pick a route back to cover. Rejoin the fight from a safer angle after reloading.',
  };
  function review({ tankKey, mapName, sort = 'playedAt', ascending = false, offset = 0, limit = 10 } = {}) {
    const rows = results.filter(b => (!tankKey || tankKey === b.tankKey) && (!mapName || mapName === b.mapName));
    const stats = summarize(rows);
    const comparisons = tanks.flatMap(t => {
      const games = rows.filter(b => b.tankId === t.tankId);
      if (!games.length) return [];
      const earlyBattles = games.filter(b => !b.survived && b.lifeTime < 120);
      const recent = summarize(games);
      return [{ key: t.name, name: t.name, earlyBattles,
        recent: { ...recent, avgKills: recent.avgFrags, validLifetime: games.length, earlyDeaths: earlyBattles.length },
        baseline: { battles: 30, avgDamage: t.avgDamage, avgAssist: 640, avgKills: 1.4, survivalRate: 40,
          validLifetime: 30, earlyDeaths: 3 } }];
    });
    const insights = [];
    const tank = comparisons.find(c => c.key === opening.key);
    if (tank?.recent.battles === 4) {
      const evidence = tank.earlyBattles;
      insights.push({ ...opening, family: 'opening', direction: 'down', canTrain: true,
        reason: pl ? 'Utrata czołgu przed 2:00 w 2 z 4 bitew z pomiarem czasu. Wcześniej w 3 z 30. Średnie uszkodzenia spadły z 2472 do 2139.' : 'Out before 2:00 in 2 of 4 timed battles, previously 3 of 30. Damage averaged 2,139 vs 2,472.',
        detail: 'Early exits averaged 1,778 damage in 5:41 matches. Standard · local history, up to 30 reports.',
        evidence, evidenceIds: evidence.map(b => b.id) });
    }
    const best = rows.find(b => b.id === 12);
    if (best) insights.push({ key: best.tankKey, name: best.tankName, kind: 'damage', target: best.damage,
      family: 'highlight', direction: 'observation', canTrain: false, title: 'A battle to replay',
      reason: 'Redshire · 4,420 damage and 890 assisted.', detail: 'Highest combined result in this selection.',
      instruction: 'Which shot could you take again without exposing your tank for a second hit?',
      evidence: [best], evidenceIds: [best.id] });
    const chart = [...rows].reverse();
    rows.sort((a, b) => (ascending ? 1 : -1) * (typeof a[sort] === 'string'
      ? a[sort].localeCompare(b[sort]) : a[sort] - b[sort]));
    return { startedAt: results.at(-1).playedAt, endedAt: results[0].playedAt + 341000,
      rows: rows.slice(offset, offset + limit), offset, count: rows.length, total: rows.length,
      comparisons, insights, chart, tanks: sample.map(({ key, name, total }) => ({ key, name, starts: total })),
      reports: stats, combined: stats, expectedAt: updatedAt };
  }

  // An earlier set to illustrate a saved result. It never counts toward today's sample.
  const finished = now - 10 * day;
  const completed = {
    id: 1, goal: opening, since: finished - 6 * 425000, finished,
    reference: { first: finished - 2 * day, last: finished - day, count: 8, met: 4, known: 8, damage: 1820, assist: 380 },
    battles: [214, 193, 108, 341, 285].map((lifeTime, i) => ({
      ...results.find(b => b.id === [8, 1, 3, 9, 8][i]),
      id: 101 + i, arenaId: String(101 + i), playedAt: finished - (5 - i) * 425000,
      lifeTime, survived: lifeTime === 341,
    })),
  };
  const previous = {
    id: 2, finished: finished - 6 * day, since: finished - 6 * day - 6 * 425000,
    goal: { key: 'Leopard 1', name: 'Leopard 1', kind: 'damage', title: 'Find one more shot', target: 3000,
      instruction: 'Between reloads, check the minimap for a second firing lane you can reach from cover.' },
    reference: { first: finished - 9 * day, last: finished - 7 * day, count: 10, met: 6, known: 10,
      damage: 3100, assist: 785 },
    battles: [5, 2, 12, 2, 5].map((id, i) => ({
      ...results.find(b => b.id === id), id: 201 + i, arenaId: String(201 + i),
      playedAt: finished - 6 * day - (5 - i) * 425000,
    })),
  };
  const reports = [...results, ...completed.battles, ...previous.battles];
  let active = location.hash === '#/monitor' ? {
    id: 3, goal: opening, since: results.at(-1).playedAt - 1000, finished: null,
    reference: completed.reference, battles: results.filter(b => b.tankKey === opening.key).reverse(),
  } : null;
  function preview(goal) {
    const rows = results.filter(b => b.tankKey === goal.key);
    if (!rows.length) return null;
    const { avgDamage, avgAssist } = summarize(rows);
    const met = rows.filter(b => goal.kind === 'opening' ? b.survived || b.lifeTime >= goal.target
      : b[goal.kind] >= goal.target).length;
    return { first: rows.at(-1).playedAt, last: rows[0].playedAt, count: rows.length,
      damage: avgDamage, assist: avgAssist, met, known: rows.length };
  }

  const history = [68,91,-23,34,152,47,19,-54,130,38,77,-29,66,103,30,-12,71,121,35,-77,23,85,42,137,-34,51,13,87,48]
    .map((net, i) => {
      const battles = 5 + Math.abs(net) % 12;
      return { battles, wins: Math.round(battles * (0.51 + net / 900)), netCredits: net * 1000,
        avgDamage: 2034 + net * 5, avgKills: 0.97 + net / 231, wn8: 1786 + net * 5, wnx: 1985 + net * 4 };
    });
  const days = [figures, ...history].map((s, i) => {
    const end = now - (i ? i + 6 : 0) * day;
    const net = i ? s.netCredits : figures.totalNetCredits;
    return { ...s, sessionNum: i + 1, day: new Date(end).toISOString().slice(0, 10),
      total: s.battles, reports: s.battles, losses: s.battles - s.wins, draws: 0,
      endedAt: i ? end : results[0].playedAt + 341000, startedAt: end - s.battles * 425000, rated: s.battles, wnxRated: s.battles,
      avgKills: s.avgKills ?? s.avgFrags, winRate: s.wins * 100 / s.battles, netCredits: net,
      grossCredits: s.battles * 36000 + net, totalRepairs: s.battles * 14000 };
  });
  const news = [
    ['Weekend missions', 'Complete the mission chain in Random Battles. Check the conditions before choosing your tank.'],
    ['On Track', 'Explore the medium tank branch and check which vehicles qualify for the event.'],
    ['Map guide: Redshire', 'See the opening positions for scouts and the ridge lines that offer cover for medium tanks.'],
    ['Crew skills', 'A refresher on spotting, camouflage and repairs for your next crew setup.'],
  ].map(([title, description], i) => ({
    title: 'Demo · ' + title, description, isEvent: i < 2, valueLevel: i === 0 ? 'high' : 'standard',
    link: 'https://example.invalid/', pubTimestamp: now - i * day, pubDate: new Date(now - i * day).toUTCString()
  }));
  const coach = {
    generatedAt: now, periodStartMs: new Date(now - 6 * day).setHours(0, 0, 0, 0), periodEndMs: now, model: 'local-v1',
    summary: pl ? '12 bitew losowych · 8 zwycięstw · średnio 2550 uszkodzeń i 648 asysty' : '12 random battles · 8 wins · 2,550 average damage · 648 assisted',
    oneThingToFix: opening.instruction,
    focusTanks: [], restTanks: [], mapPlaybook: [], mapsToAvoid: [], commonMistakes: [],
    highlightBattle: { arenaId: '12', tankName: 'Leopard 1', mapName: 'Redshire', result: 'win', damage: 4420, frags: 3 },
  };
  const account = {
    battles: tanks.reduce((sum, t) => sum + t.battles, 0),
    wins: tanks.reduce((sum, t) => sum + t.wins, 0),
    survived_battles: Math.round(tanks.reduce((sum, t) => sum + t.survivalRate * t.battles / 100, 0)),
    damage_dealt: tanks.reduce((sum, t) => sum + t.avgDamage * t.battles, 0),
    spotted: Math.round(tanks.reduce((sum, t) => sum + t.avgSpots * t.battles, 0)),
  };
  // Match the battle, win and credit totals in the 30-day Economy view.
  const recent = [
    [39, 23, 217387], [36, 19, -34505], [33, 20, 105421], [30, 16, 42536],
    [28, 16, 423256], [25, 14, 242326], [22, 11, 43567], [19, 12, 33476],
    [17, 10, -46207], [14, 8, 67623], [11, 6, 43602], [8, 4, 19894],
  ];
  // Use one fictional balance for the wallet, Monitor and purchase planner.
  const credits = 4880000;
  const snapshot = {
    syncedAt: now, credits, gold: 1250, bonds: 8210, freeXp: 62400,
    isPremium: true, premiumUntil: now + 18 * day,
    garage: tanks.map(t => ({ id: t.tankId, name: t.name })),
    reserves: [
      { id: 1, count: 1, credits: true, state: 'ACTIVE', expires: now + 35 * 60000,
        label: pl ? '+50% do kredytów za bitwę na 1 godz.' : '+50% to credits earned in battle for 1 hour' },
      { id: 2, count: 12, credits: false, state: 'INACTIVE', expires: null,
        label: pl ? '+100% do PD za bitwę na 1 godz.' : '+100% to Combat XP for 1 hour' },
    ],
  };
  const vehicles = tanks.map((t, i) => {
    const [battles, wins, net] = recent[i];
    const seconds = battles * 425;
    return { key: t.name, name: t.name, type: t.type, tankId: t.tankId, tier: t.tier, premium: t.isPremium,
      battles, wins, net, timed: battles, timedNet: net, seconds, average: Math.round(net / battles),
      hourly: Math.round(net * 3600 / seconds), profitable: Math.min(battles, wins + 3),
      wn8: 2101 - i * 80, wnx: 2319 - i * 80, wnxRated: battles, median: Math.round(net / battles * .88),
      gross: net + battles * 36000, repairs: battles * 14000, ammo: battles * 18000,
      consumables: battles * 4000, detailed: battles, unsplit: 0 };
  });
  const sum = key => vehicles.reduce((n, vehicle) => n + vehicle[key], 0);
  const economyTotals = { best: 112850, worst: -68250, median: 4890, winNet: 18570, lossNet: -12360,
    battles: sum('battles'), timed: sum('timed'), net: sum('net'), gross: sum('gross'),
    profitable: sum('profitable'), average: Math.round(sum('net') / sum('battles')),
    hourly: Math.round(sum('net') * 3600 / sum('seconds')), detailed: sum('battles'), ammo: sum('ammo'),
    repairs: sum('repairs'), consumables: sum('consumables'), unsplit: 0 };
  const activeDays = days.filter(d => d.startedAt > now - day * 30).reverse();
  if (activeDays.reduce((n, d) => n + d.netCredits, 0) !== economyTotals.net ||
      activeDays.reduce((n, d) => n + d.battles, 0) !== economyTotals.battles) {
    throw Error('The sample tank and daily earnings must agree.');
  }
  const readings = [{ at: activeDays[0].startedAt, credits: 0, net: 0, battles: 0 }];
  for (const [i, d] of activeDays.entries()) {
    const other = i === 9 ? -250000 : i === 15 ? 50000 : 0;
    readings.push({ at: d.endedAt, credits: readings.at(-1).credits + d.netCredits + other,
      net: d.netCredits, battles: d.battles });
  }
  const openingBalance = credits - readings.at(-1).credits;
  for (const r of readings) r.credits += openingBalance;
  window.api = {
    wgAccount: async () => ({ linked: true, expiresAt: now + day, snapshot }),
    creditGoals: async () => ({ vehicles, premiumBattleAt: null, plan: { goals: [{ id: 1, name: 'Centurion AX', target: 6100000 }],
      monitor: 1, opening: 0, since: 0, balance: credits, battles: 0, net: 0 } }),
    creditHistory: async () => ({ enabled: true, readings }),
    getAppVersion: async () => '1.17.0', getConfig: async () => cfg, getWhatsNew: async () => ({ show: false }), detectAllPlayers: async () => [],
    checkForUpdates: async () => null,
    scanReplays: async () => ({ added: 0, skipped: results.length, errors: 0, backfilled: 0 }),
    getTankList: async () => tanks,
    getSetupIcons: async () => icons,
    getTankDetails: async tankId => ({ tankId, tier: 8, type: 'mediumTank', nation: 'france',
      name: 'Bat.-Châtillon Bourrasque', isPremium: true, battles: 0 }),
    getSavedTankTips: async () => null,
    getLocalTankTips: async () => null,
    getPlayerInfo: async () => ({ accountId: 1, username: cfg.username, wn8: 1825, wnx: 2120,
      statistics: account }),
    getBattles: async (limit, offset = 0) => results.slice(offset, offset + limit),
    getBattlesCount: async () => results.length,
    getSessionReview: async query => review(query),
    getTodaySession: async () => review(),
    getWn8Lab: async () => ({ updatedAt, tanks: sample }),
    getLocalWeeklyReport: async () => coach,
    getReportHistory: async () => [],
    getEvidence: async selection => Array.isArray(selection)
      ? selection.map(id => reports.find(b => b.id === id)).filter(Boolean)
      : reports.filter(b => b.arenaId === selection),
    getSavedBattleDebrief: async () => null,
    getLocalBattleDebrief: async id => {
      const b = reports.find(b => b.arenaId === id);
      return { summary: `${b.tankName} · ${b.damage.toLocaleString('en-US')} damage and ${b.assist} assisted.`,
        wentWell: [], wentWrong: [], tips: b.lifeTime < 120 ? [opening.instruction] : [],
        generatedAt: now, model: 'local-v1' };
    },
    previewDrill: async goal => preview(goal),
    training: async (_owner, action) => {
      if (action.type === 'start') active = { id: 2, goal: action.goal, reference: action.reference,
        since: now + 1, finished: null, battles: [] };
      if (action.type === 'clear') active = null;
      return active;
    },
    drillHistory: async offset => ({ runs: [completed, previous].slice(offset, offset + 5), more: false }),
    getProgress: async () => [1770,1774,1769,1769,1772,1782,1790,1783,1799,1797,1809,1812,1820,1810,1815,1825]
      .map((wn8, i) => ({ id: i + 1, wn8, wnx: wn8 + 295, winRate: 100 * (account.wins - (15 - i) * 7) / (account.battles - (15 - i) * 12),
        takenAt: now - (15 - i) * day, battles: account.battles - (15 - i) * 12,
        rawDamage: account.damage_dealt - (15 - i) * 38400, rawXp: 7800000 + i * 8000, rawWins: account.wins - (15 - i) * 7,
        rawFrags: 14705 + i * 12, rawSurvived: account.survived_battles - (15 - i) * 4, rawSpotted: account.spotted - (15 - i) * 18, rawDroppedCp: 6512 + i * 4 })),
    getRecentStats: async () => ({ battles: 1000, wn8: 2017, wnx: 2245 }),
    getNews: async () => news,
    getEconomy: async () => ({ vehicles, totals: economyTotals, previous: null, tanks: vehicles, days: activeDays,
      tiers: [], damage: [], distribution: [] }),
    getSessions: async (limit = 30) => days.slice(0, limit),
    getTankRecentStats: async () => tanks.map((t, i) => {
      const [battles, wins, netCredits] = recent[i];
      return { tankId: t.tankId, tankName: t.name, tankKey: t.name, battles, reports: battles,
        wins, losses: battles - wins, draws: 0, winRate: wins * 100 / battles,
        avgDamage: t.avgDamage, avgKills: t.avgFrags, avgAssist: t.avgDamageAssisted,
        wn8: 2101 - i * 80, wnx: 2319 - i * 80, survivalRate: 43, hasExpectedValues: true,
        avgBlocked: t.avgDamageBlocked, netCredits,
        bestMastery: 4 - i % 3 };
    }),
  };
}
