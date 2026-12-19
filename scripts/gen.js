// Onkar Damale profile cards: self-contained animated SVGs, one set per theme.
//
// Each card embeds its own subsetted fonts (OFL: Space Grotesk, JetBrains Mono,
// Instrument Serif), its own CSS keyframes and, for the hero, the public GitHub
// avatar as a data URI. No scripts, no links, no external requests.
// Motion is CSS only and stops under prefers-reduced-motion; the static frame
// (animations off) is the finished card.
//
// Usage: node gen.js <profileRepoDir>
// Data:  data/calendar.json (public contribution calendar, via parse-cal.js)
//        plus the verified project facts below (GitHub API, Nov 2026).
'use strict';
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const subsetFont = require('subset-font');

const REPO = process.argv[2];
if (!REPO) { console.error('usage: node gen.js <profileRepoDir>'); process.exit(1); }
const HERE = __dirname;
const CAL = JSON.parse(fs.readFileSync(path.join(HERE, 'data/calendar.json'), 'utf8'));
const LIVE_STATS = JSON.parse(fs.readFileSync(path.join(HERE, 'data/stats.json'), 'utf8')); // fetch-LIVE_STATS.js
const AVATAR = fs.readFileSync(path.join(HERE, 'avatar.jpg')).toString('base64');

// ------------------------------------------------------------------ palettes
const PAL = {
  dark: {
    canvas: '#0F0D0B', surface: '#161310', chip: '#1E1A16', border: '#2B251F',
    ink: '#F6F1EA', muted: '#ABA196', faint: '#3B332B', accent: '#FF6A33',
    heat: ['#211C17', '#4D2213', '#8C3514', '#D24A18', '#FF7A45'], glow: 0.14,
  },
  light: {
    canvas: '#F4F1EA', surface: '#FBF9F4', chip: '#EFEAE0', border: '#E2DACC',
    ink: '#16120F', muted: '#655D54', faint: '#CFC6B8', accent: '#C23A0C',
    heat: ['#EBE5DA', '#F8CDB8', '#F29A72', '#E0622F', '#C23A0C'], glow: 0.10,
  },
};
function lum(h) {
  return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
}
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
for (const [n, p] of Object.entries(PAL)) {
  for (const [fg, min] of [['ink', 7], ['muted', 4.5], ['accent', 4.5]]) {
    const c = contrast(p[fg], p.surface);
    if (c < min) throw new Error(`${n}.${fg} contrast ${c.toFixed(2)} < ${min}`);
  }
}

// ------------------------------------------------------------------ fonts
const FONTS = {
  sans5: { file: 'grotesk-500.woff', fam: 'OD Grotesk', weight: 500, style: 'normal' },
  sans7: { file: 'grotesk-700.woff', fam: 'OD Grotesk', weight: 700, style: 'normal' },
  mono4: { file: 'mono-400.woff', fam: 'OD Mono', weight: 400, style: 'normal' },
  mono7: { file: 'mono-700.woff', fam: 'OD Mono', weight: 700, style: 'normal' },
  serif: { file: 'serif-italic.woff', fam: 'OD Serif', weight: 400, style: 'italic' },
};
for (const f of Object.values(FONTS)) {
  f.buf = fs.readFileSync(path.join(HERE, 'fonts', f.file));
  f.ot = opentype.parse(f.buf.buffer.slice(f.buf.byteOffset, f.buf.byteOffset + f.buf.byteLength));
}
const measure = (k, size, s, track = 0) => FONTS[k].ot.getAdvanceWidth(s, size) + track * Math.max(0, s.length - 1);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FALLBACK = { sans5: "'Segoe UI',Arial,sans-serif", sans7: "'Segoe UI',Arial,sans-serif", mono4: 'Consolas,monospace', mono7: 'Consolas,monospace', serif: 'Georgia,serif' };

// ------------------------------------------------------------------ motion
const MOTION = `
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes blink{0%,45%{opacity:1}55%,100%{opacity:0}}
@keyframes breathe{0%,100%{opacity:.5}50%{opacity:1}}
.r{animation:rise .8s cubic-bezier(.2,.7,.3,1) both}
.f{animation:fade .9s ease-out both}
.g{animation:grow 1.1s cubic-bezier(.2,.7,.3,1) both;transform-box:fill-box;transform-origin:left center}
.caret{animation:blink 1.1s steps(1,end) infinite}
.breathe{animation:breathe 5s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// ------------------------------------------------------------------ card builder
class Card {
  constructor(w, h, title, theme) {
    Object.assign(this, { w, h, title, p: PAL[theme], theme, parts: [], used: {}, issues: [] });
  }
  add(s) { this.parts.push(s); return this; }
  motion(el, cls, delay, style = '') {
    if (!cls) return el;
    return `<g class="${cls}" style="${delay != null ? `animation-delay:${delay}s;` : ''}${style}">${el}</g>`;
  }
  fit(s, k, size, maxw, track = 0, where = '') {
    const w = measure(k, size, s, track);
    if (w > maxw + 0.5) this.issues.push(`OVERFLOW ${this.title} ${where}: "${s}" ${w.toFixed(0)} > ${maxw}`);
    return w;
  }
  text(x, y, s, k, size, fill, o = {}) {
    (this.used[k] = this.used[k] || new Set());
    for (const ch of s) this.used[k].add(ch);
    if (o.max) this.fit(s, k, size, o.max, o.track || 0, o.where || '');
    const f = FONTS[k];
    const el = `<text x="${x}" y="${y}" font-family="'${f.fam}',${FALLBACK[k]}" font-size="${size}" font-weight="${f.weight}" font-style="${f.style}" fill="${fill}"${o.track ? ` letter-spacing="${o.track}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(s)}</text>`;
    return this.add(this.motion(el, o.m, o.d));
  }
  wrap(s, k, size, maxw) {
    const out = []; let cur = '';
    for (const w of s.split(' ')) {
      const t = cur ? `${cur} ${w}` : w;
      if (!cur || measure(k, size, t) <= maxw) cur = t; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    return out;
  }
  rect(x, y, w, h, fill, o = {}) {
    const el = `<rect x="${x}" y="${y}" width="${w}" height="${h}"${o.rx != null ? ` rx="${o.rx}"` : ''} fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1}"` : ''}${o.op != null ? ` fill-opacity="${o.op}"` : ''}/>`;
    return this.add(this.motion(el, o.m, o.d));
  }
  chip(x, y, label, o = {}) {
    const p = this.p, k = o.k || 'mono4', size = o.size || 13, padX = o.padX || 14, h = o.h || 34;
    const dot = o.dot ? 16 : 0;
    const w = Math.round(measure(k, size, label, o.track || 0) + padX * 2 + dot);
    const g = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${p.chip}" stroke="${p.border}"/>`];
    if (o.dot) g.push(`<circle cx="${x + padX + 3}" cy="${y + h / 2}" r="3" fill="${o.dotFill || p.accent}"/>`);
    (this.used[k] = this.used[k] || new Set()); for (const ch of label) this.used[k].add(ch);
    const f = FONTS[k];
    g.push(`<text x="${x + padX + dot}" y="${y + h / 2 + size * 0.36}" font-family="'${f.fam}',${FALLBACK[k]}" font-size="${size}" font-weight="${f.weight}" fill="${o.fill || p.ink}"${o.track ? ` letter-spacing="${o.track}"` : ''}>${esc(label)}</text>`);
    this.add(this.motion(g.join(''), o.m, o.d));
    return w;
  }
  frame(o = {}) {
    const p = this.p;
    this.parts.unshift(
      `<rect x="0" y="0" width="${this.w}" height="${this.h}" fill="${p.canvas}"/>`,
      `<rect x="1" y="1" width="${this.w - 2}" height="${this.h - 2}" rx="18" fill="${o.fill || p.surface}" stroke="${p.border}"/>`,
    );
    return this;
  }
  async svg() {
    const faces = [];
    for (const [k, set] of Object.entries(this.used)) {
      const f = FONTS[k];
      const b = await subsetFont(f.buf, [...set].join(''), { targetFormat: 'woff2' });
      faces.push(`@font-face{font-family:'${f.fam}';font-weight:${f.weight};font-style:${f.style};src:url(data:font/woff2;base64,${b.toString('base64')}) format('woff2')}`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.title)}"><title>${esc(this.title)}</title><style>${faces.join('')}${MOTION}</style>${this.parts.join('')}</svg>\n`;
  }
}

// ------------------------------------------------------------------ data
// Order is the layout: the first two get wide feature cards.
const PROJECTS = [
  { n: 'FoodRescue AI', repo: 'foodrescue-ai', tag: 'AI · SUSTAINABILITY', stack: ['TypeScript', 'React', 'Gemini'], c: 145, url: 'savebite-alpha.vercel.app',
    d: 'SaveBite tracks food before it expires, then routes it to NGOs on a map, with donations gated by food-safety rules. Gemini scans food and suggests recipes through a server-side endpoint. In English, Hindi and Marathi.' },
  { n: 'CivicSankalp', repo: 'CivicSankalp', tag: 'CIVIC TECH · MOBILE', stack: ['TypeScript', 'Expo', 'PostgreSQL'], c: 52, url: null,
    d: 'Citizens report local infrastructure issues with GPS, a category and a photo, from one Expo app on mobile and web. Admins work the queue on a web dashboard over the same Express API, with optional AI triage.' },
  { n: 'CropMate', repo: 'crop-mate', tag: 'APPLIED ML', stack: ['Python', 'Flask', 'scikit-learn'], c: 35, url: null,
    d: 'Recommends one of 22 crops from soil and climate readings with a Random Forest model, plus crop comparison and a profitability calculator.' },
  { n: 'SecureBank', repo: 'TallyBrewers', tag: 'AUTH & SECURITY', stack: ['Java', 'Spring Boot', 'React'], c: 33, url: 'securebank-pink.vercel.app',
    d: 'Passkey (WebAuthn) sign-in with rotating refresh tokens, CSRF protection and rate limiting.' },
  { n: 'PixelFix', repo: 'PixelFix', tag: 'UI/UX · FRONTEND', stack: ['HTML', 'CSS', 'JavaScript'], c: 8, url: 'pixel-fix.vercel.app',
    d: 'Independent redesign of the NCES EduLocator: autocomplete, a state tile map, comparison and CSV export.' },
];
PROJECTS.forEach(p => { if (LIVE_STATS.commits[p.repo] > 0) p.c = LIVE_STATS.commits[p.repo]; });
const TOTAL_COMMITS = PROJECTS.reduce((a, p) => a + p.c, 0);
const LIVE = PROJECTS.filter(p => p.url).length;
const STACK = [
  ['LANGUAGES', ['TypeScript', 'JavaScript', 'Java', 'Python', 'SQL', 'HTML/CSS']],
  ['INTERFACES', ['React', 'React Native', 'Expo', 'Vite', 'Tailwind CSS', 'Leaflet']],
  ['BACKEND', ['Spring Boot', 'Express', 'Flask', 'REST', 'OpenAPI']],
  ['AI & DATA', ['scikit-learn', 'pandas', 'NumPy', 'Gemini API', 'OpenAI API']],
  ['INFRA & TEST', ['PostgreSQL', 'Drizzle', 'Flyway', 'Firebase', 'Docker', 'JUnit', 'Playwright', 'GitHub Actions', 'Vercel']],
];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmtDate = iso => { const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const SNAP = fmtDate(CAL.days.at(-1).date);

// ------------------------------------------------------------------ cards
function hero(t) {
  const c = new Card(1200, 340, 'Onkar Damale. I make machines useful before they get ideas of their own. B.Tech CSE (AI & ML), Honors with Research. Founder & President of HackerRank Campus Crew, HackerRank Ambassador, Google Student Ambassador 2026.', t);
  const p = c.p;
  c.add(`<defs><radialGradient id="gl" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 0) scale(720 340)"><stop offset="0" stop-color="${p.accent}" stop-opacity="${p.glow}"/><stop offset="1" stop-color="${p.accent}" stop-opacity="0"/></radialGradient><clipPath id="av"><circle cx="1010" cy="170" r="112"/></clipPath></defs>`);
  c.rect(1, 1, 1198, 338, 'url(#gl)', { rx: 18, m: 'breathe' });
  const eyebrow = 'B.TECH CSE (AI & ML) · HONORS WITH RESEARCH';
  c.text(64, 78, eyebrow, 'mono4', 14, p.accent, { track: 2.6, max: 640, m: 'f', d: 0.05 });
  const ew = measure('mono4', 14, eyebrow, 2.6);
  c.rect(64 + ew + 10, 64, 9, 17, p.accent, { rx: 1 }); c.parts[c.parts.length - 1] = `<g class="caret">${c.parts.at(-1)}</g>`;
  c.text(64, 168, 'Onkar Damale', 'sans7', 82, p.ink, { track: -2.5, max: 760, m: 'r', d: 0.15 });
  c.text(66, 212, 'I make machines useful before they get ideas of their own.', 'sans5', 22, p.muted, { max: 760, m: 'r', d: 0.3 });
  c.rect(66, 234, 140, 4, p.accent, { rx: 2, m: 'g', d: 0.5 });
  let x = 64;
  ['HCC · FOUNDER & PRESIDENT', 'HACKERRANK AMBASSADOR', "GOOGLE STUDENT AMBASSADOR '26"].forEach((l, i) => {
    x += c.chip(x, 262, l, { size: 12, track: 0.8, dot: true, dotFill: i === 1 ? p.ink : p.accent, m: 'r', d: 0.6 + i * 0.1 }) + 10;
  });
  if (x > 860) c.issues.push(`OVERFLOW hero chips end at ${x}`);
  // avatar with ring and a slowly turning accent arc
  c.add(`<g class="f" style="animation-delay:.2s"><circle cx="1010" cy="170" r="128" fill="none" stroke="${p.border}" stroke-width="2"/><image x="898" y="58" width="224" height="224" clip-path="url(#av)" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${AVATAR}"/><circle cx="1010" cy="170" r="112" fill="none" stroke="${p.border}"/></g>`);
  c.add(`<g style="animation:spin 40s linear infinite;transform-origin:1010px 170px"><path d="M1010 42 A128 128 0 0 1 1138 170" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/><circle cx="1138" cy="170" r="5" fill="${p.accent}"/></g>`);
  return c.frame();
}

function graph(t) {
  const c = new Card(1200, 392, `Contribution graph, last 12 months: ${CAL.total} contributions, longest streak ${CAL.longest} days, busiest day ${CAL.best.count} contributions on ${fmtDate(CAL.best.date)}, ${CAL.active} active days. Snapshot ${SNAP}.`, t);
  const p = c.p;
  c.text(48, 58, 'CONTRIBUTIONS · LAST 12 MONTHS', 'mono4', 13, p.accent, { track: 2.6, m: 'f' });
  c.text(1152, 58, `SNAPSHOT · ${SNAP}`, 'mono4', 12, p.muted, { track: 2.2, anchor: 'end', m: 'f' });
  // weeks start on Sunday, as on GitHub
  const days = CAL.days, first = new Date(days[0].date + 'T00:00:00Z').getUTCDay();
  const cols = Math.ceil((days.length + first) / 7), cell = 16, gap = 4, step = cell + gap;
  const gx = Math.round((1200 - cols * step + gap) / 2), gy = 106;
  const byCol = {}; let bx = 0, by = 0;
  days.forEach((d, i) => {
    const k = i + first, col = Math.floor(k / 7), row = k % 7, x = gx + col * step, y = gy + row * step;
    (byCol[col] = byCol[col] || []).push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${p.heat[d.level]}"/>`);
    if (d.date === CAL.best.date) { bx = x; by = y; }
    if (row === 0 && +d.date.slice(8) <= 7) c.text(x, gy - 12, MONTHS[+d.date.slice(5, 7) - 1], 'mono4', 11, p.muted, { track: 1.2, m: 'f', d: 0.1 });
  });
  for (const [col, cells] of Object.entries(byCol)) c.add(`<g class="f" style="animation-delay:${(0.15 + col * 0.018).toFixed(3)}s">${cells.join('')}</g>`);
  // circle the busiest day; the same mark labels it in the stats row
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${p.ink}" stroke-width="2"/>`;
  c.add(`<g class="f" style="animation-delay:1.3s">${ring(bx + cell / 2, by + cell / 2, 14)}</g>`);
  const ly = gy + 7 * step + 14;
  c.text(1152 - 5 * 20 - 50, ly + 11, 'LESS', 'mono4', 11, p.muted, { track: 1.2, anchor: 'end' });
  p.heat.forEach((h, i) => c.rect(1152 - 5 * 20 - 42 + i * 20, ly, 16, 16, h, { rx: 3.5 }));
  c.text(1152, ly + 12, 'MORE', 'mono4', 11, p.muted, { track: 1.2, anchor: 'end' });
  c.rect(48, 290, 1104, 1, p.border);
  const stats = [['TOTAL', CAL.total.toLocaleString('en')], ['LONGEST STREAK', `${CAL.longest} days`], ['BUSIEST DAY', `${CAL.best.count} on ${fmtDate(CAL.best.date).replace(/ \d{4}$/, '').replace(/[A-Z]{3}/, m => m[0] + m.slice(1).toLowerCase())}`], ['ACTIVE DAYS', String(CAL.active)]];
  stats.forEach(([k, v], i) => {
    const x = 48 + i * 276;
    c.text(x, 326, k, 'mono4', 11, p.muted, { track: 2.2, m: 'r', d: 0.8 + i * 0.08 });
    if (k === 'BUSIEST DAY') c.add(ring(x + measure('mono4', 11, k, 2.2) + 14, 322, 6).replace('stroke-width="2"', 'stroke-width="1.6"'));
    c.text(x, 362, v, 'sans7', 26, p.ink, { track: -0.4, max: 260, m: 'r', d: 0.85 + i * 0.08 });
  });
  return c.frame();
}

function stat(t, i, label, value, cap1, cap2, title) {
  const c = new Card(400, 260, title, t); const p = c.p;
  c.rect(32, 30, 48, 4, p.accent, { rx: 2, m: 'g', d: 0.1 + i * 0.1 });
  c.text(32, 70, label, 'mono4', 12, p.muted, { track: 2.6, m: 'f', d: 0.15 + i * 0.1 });
  c.text(30, 150, value, 'sans7', 68, p.ink, { track: -2, max: 336, m: 'r', d: 0.25 + i * 0.1 });
  c.rect(32, 178, 336, 1, p.border);
  c.text(32, 208, cap1, 'sans5', 17, p.ink, { max: 336, m: 'r', d: 0.35 + i * 0.1 });
  c.text(32, 232, cap2, 'sans5', 14, p.muted, { max: 336, m: 'r', d: 0.4 + i * 0.1 });
  return c.frame();
}

function title(t, label, right, name = 'title') {
  const c = new Card(1200, 110, label, t); const p = c.p;
  c.text(48, 68, label, 'sans7', 34, p.ink, { track: -0.8, m: 'r' });
  const tw = measure('sans7', 34, label, -0.8), rw = measure('mono4', 12, right, 2.6);
  c.rect(48 + tw + 28, 56, 1152 - rw - 28 - (48 + tw + 28), 1, p.border, { m: 'g', d: 0.2 });
  c.text(1152, 61, right, 'mono4', 12, p.accent, { track: 2.6, anchor: 'end', m: 'f', d: 0.3 });
  return c.frame({ fill: p.canvas });
}

// Public repos and orgs outside this account, plus one private repo by request
// (name and PR count only). GitHub search, signed in, Dec 2026.
const TOTAL_PRS = LIVE_STATS.prs; // all pull requests authored, own repos included
const CONTRIB = [
  { name: 'HCC-platform', owner: 'HCC-DKTE-Organization', logo: 'hcc.png', private: true, what: 'The HCC community platform: redesign, self-hosting and a Next.js security patch.', metric: `${LIVE_STATS.merged['HCC-platform']} MERGED PRS`, href: 'https://github.com/HCC-DKTE-Organization' },
  { name: 'WealthVault-AI', owner: 'aaryaakhandwani', mono: 'WV', what: 'FastAPI backend: risk, portfolio and finance engines, OIDC auth and tenant-safe Postgres.', metric: `${LIVE_STATS.merged['WealthVault-AI']} MERGED PRS`, href: 'https://github.com/aaryaakhandwani/WealthVault-AI' },
  { name: 'acoustic-reef', owner: 'mo-farooq', mono: 'AR', what: 'Safer inference for AI coral-reef health monitoring.', metric: `${LIVE_STATS.merged['acoustic-reef']} MERGED PRS`, href: 'https://github.com/mo-farooq/acoustic-reef' },
];
function contrib(t, k, i) {
  const c = new Card(400, 210, `${k.name} (${k.owner}): ${k.what} ${k.metric}.`, t); const p = c.p, d = 0.1 + i * 0.1;
  const cx = 62, cy = 70, r = 30;
  if (k.logo) {
    const b64 = fs.readFileSync(path.join(HERE, 'logos', k.logo)).toString('base64');
    c.add(`<defs><clipPath id="lg"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs><g class="f" style="animation-delay:${d}s"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF"/><image x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#lg)" href="data:image/png;base64,${b64}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.border}" stroke-width="2"/></g>`);
  } else {
    c.add(`<g class="f" style="animation-delay:${d}s"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.chip}" stroke="${p.border}" stroke-width="2"/></g>`);
    c.text(cx, cy + 7, k.mono, 'sans7', 20, p.accent, { anchor: 'middle', track: -0.4, m: 'f', d });
  }
  c.text(108, 66, k.name, 'sans7', 21, p.ink, { track: -0.4, max: 260, m: 'r', d: d + 0.05 });
  c.text(108, 90, k.owner, 'mono4', 12, p.muted, { max: k.private ? 180 : 260, m: 'r', d: d + 0.08 });
  if (k.private) c.chip(368 - Math.round(measure('mono4', 10, 'PRIVATE', 1.4) + 20), 76, 'PRIVATE', { size: 10, h: 20, padX: 10, track: 1.4, fill: p.muted, m: 'f', d: d + 0.08 });
  const wl = c.wrap(k.what, 'sans5', 15, 336);
  if (wl.length > 2) c.issues.push(`TOO LONG contrib ${k.name}: ${wl.length} lines`);
  wl.forEach((l, j) => c.text(32, 136 + j * 22, l, 'sans5', 15, p.muted, { max: 336, m: 'r', d: d + 0.12 }));
  c.text(32, 186, k.metric, 'mono4', 12, p.accent, { track: 1.6, m: 'f', d: d + 0.2 });
  c.text(368, 186, '→', 'mono4', 14, p.muted, { anchor: 'end', m: 'f', d: d + 0.2 });
  return c.frame();
}

function repoCard(t, pr, i, w) {
  const H = 344, wide = w > 400;
  const c = new Card(w, H, `${pr.n}. ${pr.tag}. ${pr.d} ${pr.stack.join(', ')}. ${pr.c} commits${pr.url ? `, live at ${pr.url}` : ''}.`, t); const p = c.p;
  const inner = w - 64, d = 0.1 + (wide ? i : i - 2) * 0.1;
  c.text(32, 50, `0${i + 1} · ${pr.tag}`, 'mono4', 12, p.accent, { track: 2, max: inner - 70, m: 'f', d });
  const tag = pr.url ? 'LIVE' : 'REPO';
  c.text(w - 32, 50, tag, 'mono4', 11, pr.url ? p.accent : p.muted, { track: 2.4, anchor: 'end', m: 'f', d });
  if (pr.url) c.add(`<circle cx="${w - 32 - measure('mono4', 11, tag, 2.4) - 12}" cy="46" r="4" fill="${p.accent}" class="breathe"/>`);
  c.text(32, 104, pr.n, 'sans7', wide ? 38 : 30, p.ink, { track: wide ? -1 : -0.6, max: inner, m: 'r', d: d + 0.05 });
  const fs_ = wide ? 18 : 16, lh = wide ? 27 : 24;
  const lines = c.wrap(pr.d, 'sans5', fs_, inner);
  if (lines.length > 4) c.issues.push(`TOO LONG ${pr.n}: ${lines.length} lines`);
  lines.forEach((l, j) => c.text(32, 142 + j * lh, l, 'sans5', fs_, p.muted, { max: inner, m: 'r', d: d + 0.1 }));
  let x = 32;
  pr.stack.forEach((s, j) => { x += c.chip(x, 240, s, { size: 12, h: 30, padX: 11, m: 'r', d: d + 0.2 + j * 0.04 }) + 6; });
  if (x > w - 32) c.issues.push(`OVERFLOW chips ${pr.n}`);
  // commit bar on a shared scale: the largest project fills its card
  const bw = Math.max(6, Math.round(inner * pr.c / 145));
  c.rect(32, 292, inner, 4, p.chip, { rx: 2 });
  c.rect(32, 292, bw, 4, p.accent, { rx: 2, m: 'g', d: d + 0.3 });
  const foot = `${pr.c} COMMITS`;
  c.text(32, 322, foot, 'mono4', 12, p.accent, { track: 1.4, m: 'f', d: d + 0.3 });
  const lw = measure('mono4', 12, foot, 1.4);
  c.text(w - 32, 322, pr.url || 'github', 'mono4', 12, p.muted, { anchor: 'end', max: inner - lw - 16, where: 'url', m: 'f', d: d + 0.3 });
  return c.frame();
}

function stack(t) {
  const c = new Card(1200, 330, `Stack. ${STACK.map(([k, v]) => `${k}: ${v.join(', ')}`).join('. ')}.`, t); const p = c.p;
  c.text(48, 58, 'STACK', 'mono4', 13, p.accent, { track: 2.6, m: 'f' });
  STACK.forEach(([k, items], r) => {
    const y = 88 + r * 46;
    c.text(48, y + 22, k, 'mono4', 12, r % 2 ? p.muted : p.accent, { track: 1.8, m: 'f', d: 0.1 + r * 0.08 });
    let x = 230;
    items.forEach((it, j) => { x += c.chip(x, y, it, { size: 13, m: 'r', d: 0.15 + r * 0.08 + j * 0.03 }) + 8; });
    if (x > 1160) c.issues.push(`OVERFLOW stack row ${k} ends at ${x}`);
  });
  return c.frame();
}

function quote(t) {
  const c = new Card(1200, 170, 'Hand me a messy problem, get back a deploy link. Say hello on LinkedIn.', t); const p = c.p;
  c.rect(576, 32, 48, 4, p.accent, { rx: 2, m: 'g' });
  c.text(600, 98, 'Hand me a messy problem. Get back a deploy link.', 'serif', 40, p.ink, { anchor: 'middle', max: 1100, m: 'r', d: 0.1 });
  c.text(600, 136, 'SAY HELLO ON LINKEDIN  →', 'mono4', 12, p.muted, { anchor: 'middle', track: 3, m: 'f', d: 0.3 });
  return c.frame({ fill: p.canvas });
}

// ------------------------------------------------------------------ build
const STATS = [
  ['SHIPPED', String(PROJECTS.length).padStart(2, '0'), 'public projects', 'since December 2024', `Shipped: ${PROJECTS.length} public projects since December 2024.`],
  ['COMMITTED', String(TOTAL_COMMITS), 'commits on main', 'across all five, every contributor', `Committed: ${TOTAL_COMMITS} commits on main across all five projects.`],
  ['LIVE', String(LIVE).padStart(2, '0'), 'demos you can open', 'FoodRescue AI, SecureBank, PixelFix', `Live: ${LIVE} demos you can open.`],
];
const FILES = t => [
  ['hero', hero(t)], ['graph', graph(t)],
  ...STATS.map((s, i) => [`stat-${i + 1}`, stat(t, i, s[0], s[1], s[2], s[3], s[4])]),
  ['title', title(t, "What I've shipped", `0${PROJECTS.length} PUBLIC PROJECTS`)],
  ...PROJECTS.map((pr, i) => [`repo-0${i + 1}`, repoCard(t, pr, i, i < 2 ? 600 : 400)]),
  ['title-2', title(t, 'Contributed to', `${CONTRIB.length} REPOS · ${TOTAL_PRS} PULL REQUESTS`)],
  ...CONTRIB.map((k, i) => [`contrib-0${i + 1}`, contrib(t, k, i)]),
  ['stack', stack(t)], ['quote', quote(t)],
];

function unsafe(svg) {
  // Only two kinds of embedded data are allowed: woff2 fonts and the jpeg avatar.
  const body = svg.replace('xmlns="http://www.w3.org/2000/svg"', '')
    .replace(/data:(font\/woff2|image\/jpeg|image\/png);base64,[A-Za-z0-9+/=]+/g, 'OKDATA');
  return /<script|<foreignObject|<use|<a[\s>]|javascript:|https?:|\/\/|\bon[a-z]+=|xlink:|@import/i.test(body) || /data:/.test(body)
    || /href="(?!OKDATA")/.test(body) || /url\((?!#|OKDATA)/.test(body);
}

(async () => {
  const issues = [], sizes = [];
  for (const t of ['dark', 'light']) {
    const dir = path.join(REPO, 'cards', t);
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, card] of FILES(t)) {
      issues.push(...card.issues);
      const svg = await card.svg();
      if (unsafe(svg)) {
        const b = svg.replace('xmlns="http://www.w3.org/2000/svg"', '').replace(/data:(font\/woff2|image\/jpeg|image\/png);base64,[A-Za-z0-9+/=]+/g, 'OKDATA');
        const m = b.match(/<script|<foreignObject|<use|<a[\s>]|javascript:|https?:|\/\/|\bon[a-z]+=|xlink:|@import|href="(?!OKDATA")|url\((?!#|OKDATA)/i) || b.match(/data:/);
        throw new Error(`unsafe SVG: ${t}/${name} near "${b.slice(Math.max(0, m.index - 40), m.index + 40)}"`);
      }
      fs.writeFileSync(path.join(dir, `${name}.svg`), svg, 'utf8');
      sizes.push(`${t}/${name} ${(svg.length / 1024).toFixed(0)}KB`);
    }
  }
  if (issues.length) { console.error(issues.join('\n')); process.exit(2); }
  console.log(sizes.join('  '));
})();
