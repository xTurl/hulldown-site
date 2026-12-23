// Runs in the Vue renderer in place of Electron's preload. All content is fictional.
export function setupDemo(session) {
  const cfg = { accountId: 1, username: 'DemoCommander', region: 'EU', replaysDir: 'demo', aiEnabled: true, autoRefresh: true, hasClaudeApiKey: false };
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
      survivalRate: 31 + i % 4 * 3.2, avgXp: Math.round(avgDamage * 0.31) };
  });
  const results = session.map(([tankName,mapName,damage,win], i) => {
    const tank = tanks.find(t => t.name === tankName);
    const wn8 = Math.round(damage * 0.86);
    return { id: i + 1, accountId: 1, arenaId: String(i + 1), playedAt: now - (12 - i) * 425000,
      tankName, tankKey: tankName, tankId: tank.tankId, tankType: tank.type, mapName,
      result: win ? 'win' : 'loss', damage, wn8, wnx: wn8 + 202, battleType: 'Random',
      source: i === 10 ? 'report' : 'replay', abandoned: i === 10, statsEstimated: false,
      assist: 405 + 97 * (i % 6), kills: Math.floor(damage / 1350), survived: win && i % 3 !== 1,
      netCredits: win ? damage * 6 : -7321, xp: Math.round(damage / 3), achievements: [],
      markOfMastery: i === 11 ? 3 : 0, marksOnGun: 1, duration: 341, shots: 15, hits: 13, pens: 12 };
  }).reverse();
  const sum = key => results.reduce((total, b) => total + Number(b[key]), 0);
  const wins = results.filter(b => b.result === 'win').length;
  const n = results.length;
  const figures = { battles: n, rated: n, wn8: 2146, wnx: 2370, wins, losses: n - wins, winRate: wins * 100 / n,
    avgDamage: Math.round(sum('damage') / n), avgAssist: Math.round(sum('assist') / n),
    avgFrags: sum('kills') / n, avgSpots: 1.75, survivalRate: sum('survived') * 100 / n,
    tankCount: 4, totalNetCredits: sum('netCredits') };
  const history = [68,91,-23,34,152,47,19,-54,130,38,77,-29,66,103,30,-12,71,121,35,-77,23,85,42,137,-34,51,13,87,48]
    .map((net, i) => {
      const battles = 5 + Math.abs(net) % 12;
      return { battles, wins: Math.round(battles * (0.51 + net / 900)), netCredits: net * 1000,
        avgDamage: 2034 + net * 5, avgKills: 0.97 + net / 231, wn8: 1786 + net * 5, wnx: 1985 + net * 4 };
    });
  const days = [figures, ...history].map((s, i) => {
    const end = now - i * day;
    const net = i ? s.netCredits : figures.totalNetCredits;
    return { ...s, sessionNum: i + 1, day: new Date(end).toISOString().slice(0, 10),
      endedAt: end, startedAt: end - s.battles * 425000, rated: s.battles,
      avgKills: s.avgKills ?? s.avgFrags, winRate: s.wins * 100 / s.battles, netCredits: net,
      grossCredits: s.battles * 46800 + net, totalRepairs: s.battles * 13100 };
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
    generatedAt: now, periodStartMs: now - 7 * day, periodEndMs: now, model: 'Demo',
    summary: 'Your Leopard 1 had the strongest finish of the week. In the T-100 LT, watch how often you lose hit points before the first flank opens up.',
    oneThingToFix: 'Before taking your first shot, pick a route back into cover. After the battle, check whether you survived long enough to use it.',
    focusTanks: [{ tankName: 'Leopard 1', delta: '+214 WN8', reason: 'Keep using the second line to support the first push.' }],
    restTanks: [{ tankName: 'T-100 LT', delta: '-180 WN8', reason: 'Review your opening spots before the next run.' }],
    mapPlaybook: [{ mapName: 'Redshire', winRate: 62.5, tip: 'Use the ridge and move after firing.' }],
    mapsToAvoid: [], commonMistakes: [{ pattern: 'Early trades', evidence: 'Two early exits on Steppes.', fix: 'Keep an escape route open.' }],
    highlightBattle: { arenaId: '12', tankName: 'Leopard 1', mapName: 'Redshire', result: 'win', damage: 4420, frags: 3 }
  };
  window.api = new Proxy({
    getConfig: async () => cfg, getWhatsNew: async () => ({ show: false }), detectAllPlayers: async () => [],
    scanReplays: async () => ({ added: 0 }), getTankList: async () => tanks,
    getPlayerInfo: async () => ({ ...cfg, statistics: { battles: 14215, wins: 7892, survived_battles: 4982 }, wn8: 1825, wnx: 2120 }),
    getBattles: async (limit, offset = 0) => results.slice(offset, offset + limit), getBattlesCount: async () => n,
    getTodaySession: async () => ({ tanks: tanks.slice(0,4).map(({name}) => ({key:name,name})), total: n, combined: figures, reports: figures }),
    getProgress: async () => [1770,1774,1769,1769,1772,1782,1790,1783,1799,1797,1809,1812,1820,1810,1815,1825]
      .map((wn8,i) => ({ wn8, wnx: wn8 + 295, winRate: 55.5, takenAt: now - (15 - i) * day })),
    getRecentStats: async () => ({ battles: 1000, wn8: 2017, wnx: 2245 }),
    getCachedWeeklyReport: async () => coach, getWeeklyReport: async () => coach, getNews: async () => news,
    getEconomy: async () => [...days].reverse(), getSessions: async () => days,
    getTankRecentStats: async () => tanks.map((t, i) => ({
      tankName: t.name, tankKey: t.name, battles: 28 - i * 2, wins: 16 - i, winRate: (16-i) * 100 / (28-i*2),
      avgDamage: t.avgDamage, avgKills: t.avgFrags, avgAssist: t.avgDamageAssisted,
      avgBlocked: t.avgDamageBlocked, netCredits: [157387,-34505,65421,2536,403256,192326,13567,3476,-46207,37623,3602,-810][i],
      bestMastery: 4 - i % 3
    }))
  }, { get: (target, method) => target[method] ?? (async () => null) });
}
