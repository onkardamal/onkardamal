// Parse GitHub's public (signed-out) contribution calendar into data/calendar.json.
// Usage: node scripts/parse-cal.js <calendar.html>
// Refuses to write anything if the page looks partial, so a bad fetch never
// overwrites good data.
const fs = require('fs'), path = require('path');
const input = process.argv[2];
if (!input) { console.error('usage: node parse-cal.js <calendar.html>'); process.exit(1); }
const h = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '');
const days = {};
for (const m of h.matchAll(/<td[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*id="([^"]+)"[^>]*data-level="(\d)"/g)) days[m[2]] = { date: m[1], level: +m[3], count: 0 };
for (const m of h.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
  const d = days[m[1]]; if (!d) continue;
  const n = m[2].match(/^(\d+) contribution/); d.count = n ? +n[1] : 0;
}
const list = Object.values(days).sort((a, b) => a.date.localeCompare(b.date));
if (list.length < 360 || list.length > 372) { console.error(`unexpected day count: ${list.length}`); process.exit(1); }
const total = list.reduce((a, d) => a + d.count, 0);
const headline = h.match(/(\d[\d,]*)\s+contributions\s+in the last year/);
if (headline && +headline[1].replace(/,/g, '') !== total) { console.error(`total mismatch: page says ${headline[1]}, days sum to ${total}`); process.exit(1); }
let lon = 0, r = 0; for (const d of list) { r = d.count ? r + 1 : 0; lon = Math.max(lon, r); }
const best = list.reduce((a, b) => (b.count > a.count ? b : a));
const active = list.filter(d => d.count).length;
const out = { source: 'https://github.com/users/onkardamal/contributions (signed out)', total, longest: lon, best, active, days: list };
const dir = path.join(__dirname, 'data');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'calendar.json'), JSON.stringify(out));
console.log(JSON.stringify({ n: list.length, first: list[0].date, last: list.at(-1).date, total, longest: lon, best, active }));
