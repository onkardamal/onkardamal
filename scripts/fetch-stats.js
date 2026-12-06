// Fetches the numbers that used to be hard-coded (commits per project, merged PRs per
// contributed repo, total PRs authored) with the GitHub CLI. If anything fails it
// keeps the previous data/stats.json so a flaky run never blanks the profile.
// Usage: node fetch-stats.js   (needs `gh` signed in, or GH_TOKEN set)
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'data/stats.json');
const USER = 'onkardamal';
const gh = (...a) => JSON.parse(execFileSync('gh', ['api', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
const search = q => gh(`search/issues?q=${encodeURIComponent(q)}&per_page=1`).total_count;

try {
  const commits = {};
  for (const r of ['foodrescue-ai', 'CivicSankalp', 'crop-mate', 'TallyBrewers', 'PixelFix']) {
    const q = `{repository(owner:"${USER}",name:"${r}"){defaultBranchRef{target{...on Commit{history{totalCount}}}}}}`;
    commits[r] = gh('graphql', '-f', `query=${q}`).data.repository.defaultBranchRef.target.history.totalCount;
  }
  const merged = {};
  for (const [k, repo] of [['HCC-platform', 'HCC-DKTE-Organization/HCC-platform'], ['WealthVault-AI', 'aaryaakhandwani/WealthVault-AI'], ['acoustic-reef', 'mo-farooq/acoustic-reef']])
    merged[k] = search(`repo:${repo} author:${USER} type:pr is:merged`);
  const prs = search(`author:${USER} type:pr`);
  if (Object.values(commits).some(n => !(n > 0)) || Object.values(merged).some(n => !(n >= 0)) || !(prs > 0)) throw new Error('implausible values');
  fs.writeFileSync(OUT, JSON.stringify({ commits, merged, prs }, null, 2) + '\n');
  console.log('stats ok', JSON.stringify({ commits, merged, prs }));
} catch (e) {
  console.error('fetch-stats failed, keeping previous stats.json:', String(e.stderr || e.message).trim().slice(0, 300));
  if (!fs.existsSync(OUT)) process.exit(1);
}
