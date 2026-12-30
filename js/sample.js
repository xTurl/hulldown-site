globalThis.sampleSession = [
  ['E 50 M', 'Mines', 1420, false], ['Leopard 1', 'Karelia', 2680, true],
  ['E 50 M', 'Paris', 2135, true], ['T-100 LT', 'Cliff', 920, false],
  ['Leopard 1', 'Lakeville', 3420, true], ['IS-7', 'Himmelsdorf', 4275, true],
  ['IS-7', 'Fjords', 1890, false], ['E 50 M', 'Murovanka', 2760, true],
  ['E 50 M', 'Glacier', 2240, true], ['T-100 LT', 'Steppes', 1260, false],
  ['IS-7', 'Malinovka', 3180, true], ['Leopard 1', 'Redshire', 4420, true],
].map((row, i) => [...row, 405 + 97 * (i % 6)]);

// Average damage from the previous 30 battles in each tank.
globalThis.sampleAverages = { 'E 50 M': 2472, 'Leopard 1': 2716, 'IS-7': 2650, 'T-100 LT': 1436 };
