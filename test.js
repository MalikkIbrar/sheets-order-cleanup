// Run: node test.js
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const box = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(__dirname + '/Code.gs', 'utf8'), box);
const { cleanRows, parseDate, parseAmount, monthlySummary } = box.module.exports;
const plain = (v) => JSON.parse(JSON.stringify(v));

const rows = [
  [' a-101 ', '2026-11-03', 'sara   KHAN', 'Sara@Example.com ', '$1,200.50'],
  ['A-101', '2026-11-03', 'Sara Khan', 'sara@example.com', '1200.50'],
  ['A-102', '31/02/2026', 'Omar Ali', 'omar@example.com', '50'],
  ['A-103', '05/12/2026', 'Lee Wong', 'lee-at-example.com', 'ten'],
  ['', '', '', '', ''],
  ['A-104', '05/12/2026', 'mary-jane doe', 'mj@example.com', 0.1],
  ['A-105', '2026-12-06', 'Ali Raza', 'ali@example.com', 0.2],
];
const { clean, problems } = cleanRows(rows);

assert.deepStrictEqual(plain(clean[0]), ['A-101', '2026-11-03', 'Sara Khan', 'sara@example.com', 1200.5]);
assert.strictEqual(clean[1][2], 'Mary-Jane Doe');
assert.strictEqual(clean.length, 3);
assert.deepStrictEqual(plain(problems), [
  [3, 'A-101', 'duplicate of row 2'],
  [4, 'A-102', 'bad date'],
  [5, 'A-103', 'bad email, bad amount'],
]);
assert.strictEqual(parseDate('nonsense'), '');
assert.strictEqual(parseAmount('-5'), null);
assert.deepStrictEqual(plain(monthlySummary(clean)), [['2026-11', 1, 1200.5], ['2026-12', 2, 0.3]]);
console.log('all tests passed');
