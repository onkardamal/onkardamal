// Write the profile README. Cards come in dark and light sets; <picture> picks
// the one matching the reader's GitHub theme. Rows must stay on one line with no
// whitespace between cards, or the 33.333% / 50% widths wrap.
const fs = require('fs'), path = require('path');
const repo = process.argv[2];
const CAL = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/calendar.json'), 'utf8'));
const LIVE_STATS = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/stats.json'), 'utf8'));
const C = LIVE_STATS.commits;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = iso => { const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const pic = (name, width, alt) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="./cards/dark/${name}.svg"><img src="./cards/light/${name}.svg" width="${width}" alt="${alt}"></picture>`;
const link = (href, inner) => `<a href="${href}">${inner}</a>`;
const gh = r => `https://github.com/onkardamal/${r}`;

const rows = [
  link('https://www.linkedin.com/in/onkar-haribhau-damale', pic('hero', '100%', 'Onkar Damale. I make machines useful before they get ideas of their own. B.Tech CSE (AI and ML), Honors with Research. Founder and President of HackerRank Campus Crew at DKTE, HackerRank Ambassador, Google Student Ambassador 2026.')),
  pic('graph', '100%', `Contribution graph for the last 12 months: ${CAL.total} contributions, longest streak ${CAL.longest} days, busiest day ${CAL.best.count} contributions on ${longDate(CAL.best.date)}, ${CAL.active} active days. Snapshot ${longDate(CAL.days.at(-1).date)}.`),
  [pic('stat-1', '33.333%', 'Shipped: 5 public projects since December 2024.'),
   pic('stat-2', '33.333%', `Committed: ${Object.values(C).reduce((a, b) => a + b, 0)} commits on main across all five projects.`),
   pic('stat-3', '33.333%', 'Live: 3 demos you can open.')].join(''),
  pic('title', '100%', "What I've shipped: 5 public projects."),
  [link(gh('foodrescue-ai'), pic('repo-01', '50%', `FoodRescue AI: tracks food before it expires and routes it to NGOs, with Gemini food scanning. TypeScript, React, Gemini. ${C['foodrescue-ai']} commits, live demo.`)),
   link(gh('CivicSankalp'), pic('repo-02', '50%', `CivicSankalp: citizens report local infrastructure issues with GPS and photos; admins triage on a web dashboard. TypeScript, Expo, PostgreSQL. ${C.CivicSankalp} commits.`))].join(''),
  [link(gh('crop-mate'), pic('repo-03', '33.333%', `CropMate: recommends one of 22 crops with a Random Forest model. Python, Flask, scikit-learn. ${C['crop-mate']} commits.`)),
   link(gh('TallyBrewers'), pic('repo-04', '33.333%', `SecureBank: passkey sign-in with rotating refresh tokens, CSRF protection and rate limiting. Java, Spring Boot, React. ${C.TallyBrewers} commits, live demo.`)),
   link(gh('PixelFix'), pic('repo-05', '33.333%', `PixelFix: independent redesign of the NCES EduLocator. HTML, CSS, JavaScript. ${C.PixelFix} commits, live demo.`))].join(''),
  pic('title-2', '100%', `Contributed to: 3 repositories, ${LIVE_STATS.prs} pull requests.`),
  [link('https://github.com/HCC-DKTE-Organization', pic('contrib-01', '33.333%', `HCC-platform, a private repository of HCC-DKTE-Organization: redesign, self-hosting and a Next.js security patch. ${LIVE_STATS.merged['HCC-platform']} merged pull requests.`)),
   link('https://github.com/aaryaakhandwani/WealthVault-AI', pic('contrib-02', '33.333%', `WealthVault-AI by aaryaakhandwani: FastAPI backend: risk, portfolio and finance engines, OIDC auth and tenant-safe Postgres. ${LIVE_STATS.merged['WealthVault-AI']} merged pull requests.`)),
   link('https://github.com/mo-farooq/acoustic-reef', pic('contrib-03', '33.333%', `acoustic-reef by mo-farooq: safer inference for AI coral-reef health monitoring. ${LIVE_STATS.merged['acoustic-reef']} merged pull requests.`))].join(''),
  pic('stack', '100%', 'Stack. Languages: TypeScript, JavaScript, Java, Python, SQL, HTML/CSS. Interfaces: React, React Native, Expo, Vite, Tailwind CSS, Leaflet. Backend: Spring Boot, Express, Flask, REST, OpenAPI. AI and data: scikit-learn, pandas, NumPy, Gemini API, OpenAI API. Infra and testing: PostgreSQL, Drizzle, Flyway, Firebase, Docker, JUnit, Playwright, GitHub Actions, Vercel.'),
  link('https://www.linkedin.com/in/onkar-haribhau-damale', pic('quote', '100%', 'Hand me a messy problem. Get back a deploy link. Say hello on LinkedIn.')),
];

const md = `<!-- Cards in ./cards/{dark,light} are self-contained SVGs with their own subsetted
     fonts (SIL OFL), CSS keyframes and no external requests. Regenerated weekly by
     .github/workflows/refresh-cards.yml (scripts/gen.js). Do not edit by hand.
     Keep each row on one line with no whitespace between cards. -->
<div align="center">
${rows.join('<br>\n')}
</div>
`;
fs.writeFileSync(path.join(repo, 'README.md'), md, 'utf8');
console.log('ok', md.length);
