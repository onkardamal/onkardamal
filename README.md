<p align="center">
  <img src="./assets/header.svg" alt="Onkar Damale. Builds intelligent systems people can actually use. Release notes, 2024 to 2026: 273 commits across 5 public projects. SecureBank, version 2026.07.18, 33 commits. PixelFix, version 2026.03.26, 8 commits. CivicSankalp, version 2026.03.23, 52 commits. FoodRescue AI, version 2026.01.04, 145 commits. CropMate, version 2024.12.27, 35 commits." width="100%">
</p>

I'm Onkar, a Computer Science (AI & ML) student. I take ideas from a rough problem statement to something people can use, across applied machine learning, full-stack apps and security-minded backends.

This profile is kept as release notes. Each public project is a release, versioned by the date its repository was created, newest first.

<a href="https://www.linkedin.com/in/onkar-haribhau-damale">LinkedIn</a> &nbsp;·&nbsp; <a href="https://github.com/onkardamal?tab=repositories">All repositories</a>

<img src="./assets/divider.svg" alt="" width="100%">

## Releases

<a href="https://github.com/onkardamal/TallyBrewers"><img src="./assets/release-securebank.svg" alt="Release 05, version 2026.07.18: SecureBank. Auth & Security. Java · Spring Boot · React. 33 commits." width="100%"></a>

**Added**

- Passkey (WebAuthn) sign-in service with a React client.

**Security**

- Hashed, rotating refresh tokens, CSRF protection and rate limiting.
- The service refuses to start with a missing or weak JWT signing key, and unit tests cover that check.

**Notes**

- A personal project, not a certified banking product.

**Credits** · UI redesign and cross-device and step-up sign-in contributed by Rahul.

[Repository](https://github.com/onkardamal/TallyBrewers) · [Live demo](https://securebank-pink.vercel.app)

<a href="https://github.com/onkardamal/PixelFix"><img src="./assets/release-pixelfix.svg" alt="Release 04, version 2026.03.26: PixelFix. UI/UX · Frontend. HTML · CSS · JavaScript. 8 commits." width="100%"></a>

**Added**

- Independent front-end redesign of the NCES EduLocator in plain HTML, CSS and JavaScript.
- Search with autocomplete, a state tile map, three result views, side-by-side comparison and CSV export.

**Notes**

- Runs on a 75-record sample. A design exercise, not an official NCES or government site.

[Repository](https://github.com/onkardamal/PixelFix) · [Live demo](https://pixel-fix.vercel.app)

<a href="https://github.com/onkardamal/CivicSankalp"><img src="./assets/release-civicsankalp.svg" alt="Release 03, version 2026.03.23: CivicSankalp. Civic tech · Mobile. TypeScript · Expo · PostgreSQL. 52 commits." width="100%"></a>

**Added**

- Citizen app (Expo, mobile and web) for reporting local infrastructure issues with GPS, category and photo.
- Admin web dashboard on the same Express API.
- Optional AI triage behind one provider interface: Gemini, OpenAI, Azure OpenAI or a mock.

[Repository](https://github.com/onkardamal/CivicSankalp)

<a href="https://github.com/onkardamal/foodrescue-ai"><img src="./assets/release-foodrescue.svg" alt="Release 02, version 2026.01.04: FoodRescue AI. AI · Sustainability. TypeScript · React · Gemini. 145 commits." width="100%"></a>

**Added**

- Food-inventory and donation demo (SaveBite): expiry tracking, an NGO map, and donations gated on food-safety rules.
- Optional Gemini features for food scanning and recipes.
- Available in English, Hindi and Marathi.

**Security**

- Gemini calls go through a server-side endpoint, so the API key never reaches the browser.

**Credits** · Built with [@Shyamsundar-eng](https://github.com/Shyamsundar-eng) and [@Trupti-Varma](https://github.com/Trupti-Varma).

[Repository](https://github.com/onkardamal/foodrescue-ai) · [Live demo](https://savebite-alpha.vercel.app)

<a href="https://github.com/onkardamal/crop-mate"><img src="./assets/release-cropmate.svg" alt="Release 01, version 2024.12.27: CropMate. Applied ML. Python · Flask · scikit-learn. 35 commits." width="100%"></a>

**Added**

- Flask app that recommends one of 22 crops from soil nutrients and climate readings with a Random Forest model.
- Crop comparison, a profitability calculator and a seasonal calendar.

**Notes**

- The README documents which data is sample data and which third-party location services the app calls.

**Credits** · Builds on an initial model, notebook, dataset and Flask app by [@Chando0185](https://github.com/Chando0185).

[Repository](https://github.com/onkardamal/crop-mate)

<img src="./assets/divider.svg" alt="" width="100%">

## Maintained alongside

- Founder & President, **HackerRank Campus Crew (HCC)**, DKTE
- **HackerRank Ambassador**
- **Google Student Ambassador**, 2026
- **B.Tech CSE (AI & ML)**, Honors with Research

## Dependencies

| Focus | Technologies |
| --- | --- |
| Languages | TypeScript, JavaScript, Java, Python, SQL, HTML/CSS |
| Interfaces | React, React Native (Expo), Vite, Tailwind CSS, Leaflet |
| Backend | Spring Boot, Express, Flask, REST and OpenAPI |
| AI and data | scikit-learn, pandas, NumPy, Gemini and OpenAI APIs |
| Infrastructure and testing | PostgreSQL, Drizzle ORM, Flyway, Firebase, Docker, JUnit, Playwright, GitHub Actions, Vercel |

<sub>Versions are repository creation dates. Commit counts are commits on each main branch across all contributors, including merges, and each tick on a release plate is one commit. Data from the GitHub API, November 2026.</sub>
