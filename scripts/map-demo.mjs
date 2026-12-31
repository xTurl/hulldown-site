// Only the final bilingual report screenshots go into the gallery. Use the app's
// local terrain reader and coach with a fictional route for the last sample battle.
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

function health(max, ...readings) {
  return { max, readings: readings.map(([time, hp]) => ({ time, hp })) };
}

// Two scenes from the fictional Redshire battle. Sample each sighting
// separately so the timeline leaves the gaps between them visible.
function redshireTeams(size) {
  function tank(name, tankType, bearing, hp, ...sightings) {
    const samples = [];
    for (const path of sightings) {
      for (let i = 1; i < path.length; i++) {
        const [start, x, y] = path[i - 1], [end, u, v] = path[i];
        for (let time = start; time < end; time += .25) {
          const part = (time - start) / (end - start);
          samples.push({ time, x: (x + (u - x) * part) / size, y: (y + (v - y) * part) / size, gunBearing: bearing });
        }
      }
    }
    return { name, tankType, samples, health: hp };
  }
  const allies = [
    { ...tank('STB-1', 'mediumTank', 350, health(2000, [190, 1520], [232, 1060]),
      [[190, 545, 580], [221, 605, 556], [239, 580, 535], [272, 580, 535]]), platoon: true },
    tank('IS-7', 'heavyTank', 25, health(2400, [190, 1640]), [[190, 760, 665], [221, 808, 534], [272, 875, 510]]),
    tank('Grille 15', 'AT-SPG', 20, health(1800, [190, 1800]), [[190, 325, 713], [272, 340, 700]]),
    tank('T-100 LT', 'lightTank', 70, health(1500, [190, 538]), [[190, 225, 406], [221, 246, 275], [272, 325, 280]]),
    tank('Object 277', 'heavyTank', 330, health(2200, [190, 913], [240, 529]), [[190, 905, 560], [221, 910, 430], [272, 925, 435]]),
    tank('Leopard 1', 'mediumTank', 46, health(1850, [190, 1440]), [[190, 320, 520], [272, 385, 391]]),
    tank('T92 HMC', 'SPG', 10, health(500, [190, 500]), [[190, 550, 895], [272, 550, 895]]),
    tank('T110E3', 'AT-SPG', 355, health(2050, [190, 2050]), [[190, 731, 745], [272, 775, 660]]),
  ];
  const contacts = [
    tank('Object 277', 'heavyTank', 171, health(2200, [166, 2200], [206, 1473], [237, 1024]),
      [[166, 600, 144], [187, 630, 225]], [[206, 644, 240], [272, 639, 292]]),
    tank('E 50 M', 'mediumTank', 157, health(2050, [43, 2050], [144, 1546], [196, 801], [214, 412]),
      [[43, 489, 251], [55, 422, 207]], [[144, 318, 318], [166, 362, 151]],
      [[196, 285, 155], [204, 349, 112], [212, 444, 132], [221, 515, 236], [236, 510, 319]]),
    tank('T30', 'AT-SPG', 198, health(1650, [193, 1295]), [[193, 788, 126], [272, 790, 131]]),
    tank('IS-7', 'heavyTank', 202, health(2400, [205, 2010]), [[205, 889, 262], [235, 876, 307]]),
    tank('Bat.-Chât. 25 t', 'mediumTank', 235, health(1800, [211, 870]), [[211, 404, 321], [231, 278, 161]]),
    tank('T110E5', 'heavyTank', 155, health(2200, [241, 1805]), [[241, 487, 166], [270, 540, 162]]),
  ];
  return { allies, contacts };
}

export function redshireDemo(gameDir) {
  const app = resolve(process.env.HULLDOWN_SOURCE || fileURLToPath(new URL('../../Hulldown', import.meta.url)));
  const require = createRequire(join(app, 'package.json'));
  const load = require('jiti').createJiti(import.meta.url, { fsCache: false });
  const { withMap } = load(join(app, 'src/main/services/spatial/map-files.ts'));
  const { localSetupIcons } = load(join(app, 'src/main/services/game-icons.ts'));
  const { ridgeAt } = load(join(app, 'src/main/services/spatial/analysis.ts'));
  const { battleLesson } = load(join(app, 'src/main/coach/replay-coach.ts'));
  const { translator } = load(join(app, 'src/shared/i18n/index.ts'));

  // Time in seconds, metres from the left and top edges, optional firing bearing.
  const path = [
    [0, 372, 893], [5, 335, 864], [10, 300, 815], [14, 277, 762], [18, 272, 715],
    [23, 282, 666], [29, 309, 623], [34, 353, 603], [42, 379, 569, 15],
    [52, 382, 573, 5], [63, 408, 561, 33], [68, 397, 596], [75, 339, 617],
    [80, 282, 606], [86, 244, 575], [96, 235, 526, 347], [107, 238, 520, 340],
    [112, 228, 548], [119, 195, 526], [128, 178, 453, 5], [139, 186, 426, 20],
    [145, 172, 419], [153, 182, 365], [160, 222, 322], [165, 295, 308],
    [177, 354, 334, 67], [182, 390, 356], [190, 463, 409], [198, 531, 445],
    [213, 568, 454, 0], [221, 603, 460], [235, 610, 430, 318], [239, 612, 441],
    [245, 657, 429], [254, 681, 383, 344], [262, 682, 396], [273, 745, 362],
    [280, 787, 303, 317], [290, 793, 300, 320], [300, 742, 273], [308, 711, 212],
    [322, 673, 174, 277], [332, 630, 161, 265], [341, 582, 156],
  ];
  const context = {
    unseen: 465,
    moments: [
      { kind: 'kill', time: 108, name: 'T-100 LT', allies: 13, enemies: 11 },
      { kind: 'kill', time: 236, name: 'E 50 M', allies: 9, enemies: 6 },
      { kind: 'kill', time: 333, name: 'T30', allies: 7, enemies: 0 },
    ],
    opponents: [
      { name: 'Object 277', taken: 935, incoming: 2, dealt: 0, hits: 0, pens: 0 },
      { name: 'IS-7', taken: 465, incoming: 1, dealt: 731, hits: 3, pens: 2 },
      { name: 'E 50 M', taken: 0, dealt: 1546, hits: 4, pens: 4 },
      { name: 'T30', taken: 0, dealt: 1295, hits: 4, pens: 4 },
      { name: 'T-100 LT', taken: 0, dealt: 848, hits: 2, pens: 2 },
    ],
  };
  const reports = {};
  for (const lang of ['en', 'pl']) {
    const text = translator(lang);
    const lesson = battleLesson(text, { damage: 4420, assist: 890, hits: 13, pens: 12 },
      { exposure: { unseen: 465, maxHp: 1850 } }, context, true);
    reports[lang] = {
      rowId: 12, context, lesson, tips: [lesson.next], wentWrong: [],
      wentWell: [text('{0} damage vs your previous {1} games in this tank ({2} average).',
        text.signed(4420 - 2716), 30, text.integer(2716))],
      shooting: [
        { kind: 'accuracy', count: 13, total: 15, previous: { percent: 76.2, battles: 30 } },
        { kind: 'penetration', count: 12, total: 13, previous: { percent: 81.4, battles: 30 } },
      ],
    };
  }
  // withMap resolves res/packages relative to this path. No replay is read.
  return withMap(join(gameDir, 'replays'), '34_redshire', ({ bounds, background, zoomBackground, elevation }) => {
    assert(background && elevation, 'Redshire map and terrain required');
    const { left, top, size } = bounds;
    const route = path.map(([time, x, y]) => ({ time, x: x / size, y: y / size }));
    const shots = path.flatMap(([time, u, v, bearing], i) => {
      if (bearing == null) return [];
      const x = left + u, z = top - v, h = elevation(x, z);
      const angle = bearing * Math.PI / 180;
      const ridge = ridgeAt(elevation, [time, x, h, z],
        [time, x, h + 2, z, 1300 * Math.sin(angle), 0, 1300 * Math.cos(angle)]);
      return [{ ...route[i], bearing, ridge, lost: 0 }];
    });
    const incoming = [[68, 0, 470], [119, 0, 465], [262, 1, 465]].map(([time, index, lost]) => ({
      ...route.find(p => p.time === time), lost, name: context.opponents[index].name, tankId: index + 1,
    }));
    assert(shots.length === 15 && shots[9].ridge, 'Check the firing position after a map update');
    route.find(p => p.time === 221).gunBearing = 338;
    const map = { status: 'ready', size, route: [route], shots, shotsVerified: true, incoming, olderMap: false,
      health: health(1850, [0, 1850], [68, 1380], [119, 915], [262, 450]),
      ...redshireTeams(size) };
    const { replayTimeline } = load(join(app, 'src/shared/utils/replay-timeline.ts'));
    const { focus } = replayTimeline(map);
    assert(focus.support?.hit?.time === 262 && focus.maneuver, 'Expected a retreat before the IS-7 hit');
    return { map, icons: localSetupIcons(join(gameDir, 'replays')), rgba: Buffer.from(background).toString('base64'),
      zoom: zoomBackground && Buffer.from(zoomBackground).toString('base64'), reports };
  });
}
