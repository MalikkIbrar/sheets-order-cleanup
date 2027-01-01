/**
 * Order sheet cleanup for Google Sheets (demo with made-up data).
 * Reads the "Orders" tab, writes "Clean", "Problems" and "Summary" tabs.
 * The "Orders" tab is never changed.
 */

var HEADERS = ['Order ID', 'Date', 'Customer', 'Email', 'Amount'];

function cleanRows(rows) {
  var seen = {};
  var clean = [];
  var problems = [];
  rows.forEach(function (row, i) {
    var sheetRow = i + 2; // row 1 is the header
    if (row.every(function (c) { return String(c).trim() === ''; })) return;

    var id = String(row[0]).trim().toUpperCase();
    var date = parseDate(row[1]);
    var name = String(row[2]).trim().replace(/\s+/g, ' ')
      .toLowerCase().replace(/(^|[\s-])(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
    var email = String(row[3]).trim().toLowerCase();
    var amount = parseAmount(row[4]);

    var issues = [];
    if (!id) issues.push('missing order id');
    else if (seen[id]) issues.push('duplicate of row ' + seen[id]);
    if (!date) issues.push('bad date');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) issues.push('bad email');
    if (amount === null) issues.push('bad amount');

    if (issues.length) {
      problems.push([sheetRow, id, issues.join(', ')]);
    } else {
      seen[id] = sheetRow;
      clean.push([id, date, name, email, amount]);
    }
  });
  return { clean: clean, problems: problems };
}

/** Accepts a Date cell, YYYY-MM-DD, or DD/MM/YYYY. Returns YYYY-MM-DD or ''. */
function parseDate(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    if (isNaN(value.getTime())) return '';
    return isoDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  var text = String(value).trim();
  var m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return checkedDate(+m[1], +m[2], +m[3]);
  m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return checkedDate(+m[3], +m[2], +m[1]);
  return '';
}

function checkedDate(y, m, d) {
  var t = new Date(y, m - 1, d);
  if (t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return '';
  return isoDate(y, m, d);
}

function isoDate(y, m, d) {
  return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
}

/** "$1,200.50" -> 1200.5. Returns null for text, blanks and negatives. */
function parseAmount(value) {
  if (typeof value === 'number') return value >= 0 ? value : null;
  var text = String(value).replace(/[$\s]/g, '');
  // commas only as thousands separators and at most 2 decimals, so "12,50" or "1.200" is flagged, not guessed
  return /^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(text) ? Number(text.replace(/,/g, '')) : null;
}

/** One row per month: month, orders, total. */
function monthlySummary(clean) {
  var months = {};
  clean.forEach(function (r) {
    var key = r[1].slice(0, 7);
    months[key] = months[key] || { orders: 0, cents: 0 };
    months[key].orders += 1;
    months[key].cents += Math.round(r[4] * 100);
  });
  return Object.keys(months).sort().map(function (k) {
    return [k, months[k].orders, months[k].cents / 100];
  });
}

// ---- Google Sheets part ----

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Order tools')
    .addItem('Clean orders', 'runCleanup').addToUi();
}

function runCleanup() {
  var book = SpreadsheetApp.getActive();
  var source = book.getSheetByName('Orders');
  if (!source) throw new Error('Add a tab named "Orders" first.');
  var values = source.getDataRange().getValues().slice(1);
  var result = cleanRows(values);
  writeTab(book, 'Clean', HEADERS, result.clean);
  writeTab(book, 'Problems', ['Row in Orders', 'Order ID', 'Problem'], result.problems);
  writeTab(book, 'Summary', ['Month', 'Orders', 'Total'], monthlySummary(result.clean));
  book.toast(result.clean.length + ' clean, ' + result.problems.length + ' need a look');
}

function writeTab(book, name, header, rows) {
  var sheet = book.getSheetByName(name) || book.insertSheet(name);
  sheet.clear();
  var all = [header].concat(rows).map(function (r) {
    // keep text that starts with = + - @ from running as a formula
    return r.map(function (c) { return typeof c === 'string' && /^[=+\-@]/.test(c) ? "'" + c : c; });
  });
  sheet.getRange(1, 1, all.length, header.length).setValues(all);
}

if (typeof module !== 'undefined') {
  module.exports = { cleanRows: cleanRows, parseDate: parseDate, parseAmount: parseAmount, monthlySummary: monthlySummary };
}
