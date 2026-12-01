<p align="center">
  <img src="./assets/survey.svg" alt="Survey of work, 2024 to 2026: a topographic map of five public projects in build order. CropMate, Dec 2024. FoodRescue AI, Jan 2026. CivicSankalp, Mar 2026. PixelFix, Mar 2026. SecureBank, Jul 2026. Each hill has one contour ring per 10 commits." width="100%">
</p>

I'm Onkar, a Computer Science (AI & ML) student. I like taking an idea from a rough problem statement to something people can use, across applied machine learning, full-stack apps and security-minded backends, and understanding the trade-offs along the way.

<a href="https://www.linkedin.com/in/onkar-haribhau-damale">LinkedIn</a> &nbsp;·&nbsp; <a href="https://github.com/onkardamal?tab=repositories">All repositories</a>

<sub>How to read the map: each marker is a public project, joined in the order it was started. Every contour ring stands for 10 commits on its main branch, counted across all contributors. Data from the GitHub API, November 2026.</sub>

<img src="./assets/divider.svg" alt="" width="100%">

## Field notes

<p align="center"><a href="https://github.com/onkardamal/crop-mate"><img src="./assets/fig-crop-mate.svg" alt="Figure 01, CropMate: applied machine learning. Python, Flask, scikit-learn. 35 commits." width="600"></a></p>

Flask app that recommends one of 22 crops from soil nutrients and climate readings with a Random Forest model, plus crop comparison, a profitability calculator and a seasonal calendar. The README documents which data is sample data and which third-party location services the app calls.

[CropMate repository](https://github.com/onkardamal/crop-mate) · Builds on an initial model, notebook, dataset and Flask app by [@Chando0185](https://github.com/Chando0185).

<p align="center"><a href="https://github.com/onkardamal/foodrescue-ai"><img src="./assets/fig-foodrescue-ai.svg" alt="Figure 02, FoodRescue AI: AI and sustainability. TypeScript, React, Gemini. 145 commits." width="600"></a></p>

Food-inventory and donation demo (SaveBite): expiry tracking, an NGO map, donations gated on food-safety rules, and optional Gemini features for food scanning and recipes, served from a server-side endpoint so the API key never reaches the browser. Available in English, Hindi and Marathi.

[FoodRescue AI repository](https://github.com/onkardamal/foodrescue-ai) · [Live demo](https://savebite-alpha.vercel.app) · Built with [@Shyamsundar-eng](https://github.com/Shyamsundar-eng) and [@Trupti-Varma](https://github.com/Trupti-Varma).

<p align="center"><a href="https://github.com/onkardamal/CivicSankalp"><img src="./assets/fig-civicsankalp.svg" alt="Figure 03, CivicSankalp: civic tech and mobile. TypeScript, Expo, PostgreSQL. 52 commits." width="600"></a></p>

Citizen app (Expo, mobile and web) for reporting local infrastructure issues with GPS, category and photo, plus an admin web dashboard on the same Express API. Optional AI triage behind one provider interface (Gemini, OpenAI, Azure OpenAI or a mock).

[CivicSankalp repository](https://github.com/onkardamal/CivicSankalp)

<p align="center"><a href="https://github.com/onkardamal/PixelFix"><img src="./assets/fig-pixelfix.svg" alt="Figure 04, PixelFix: UI/UX and frontend. HTML, CSS, JavaScript. 8 commits." width="600"></a></p>

Independent front-end redesign of the NCES EduLocator in plain HTML, CSS and JavaScript: search with autocomplete, a state tile map, three result views, side-by-side comparison and CSV export, all on a 75-record sample. A design exercise, not an official NCES or government site.

[PixelFix repository](https://github.com/onkardamal/PixelFix) · [Live demo](https://pixel-fix.vercel.app)

<p align="center"><a href="https://github.com/onkardamal/TallyBrewers"><img src="./assets/fig-tallybrewers.svg" alt="Figure 05, SecureBank: authentication and security. Java, Spring Boot, React. 33 commits." width="600"></a></p>

Passkey (WebAuthn) sign-in service with a React client: hashed, rotating refresh tokens, CSRF protection and rate limiting. The service refuses to start with a missing or weak JWT signing key, and unit tests cover that check. A personal project, not a certified banking product.

[SecureBank repository](https://github.com/onkardamal/TallyBrewers) · [Live demo](https://securebank-pink.vercel.app) · UI redesign and cross-device and step-up sign-in contributed by Rahul.

<img src="./assets/divider.svg" alt="" width="100%">

## Tools and materials

| Focus | Technologies |
| --- | --- |
| Languages | TypeScript, JavaScript, Java, Python, SQL, HTML/CSS |
| Interfaces | React, React Native (Expo), Vite, Tailwind CSS, Leaflet |
| Backend | Spring Boot, Express, Flask, REST and OpenAPI |
| AI and data | scikit-learn, pandas, NumPy, Gemini and OpenAI APIs |
| Infrastructure and testing | PostgreSQL, Drizzle ORM, Flyway, Firebase, Docker, JUnit, Playwright, GitHub Actions, Vercel |

## Outside the code

- Founder & President, **HackerRank Campus Crew (HCC)**, DKTE
- **HackerRank Ambassador**
- **Google Student Ambassador**, 2026
- **B.Tech CSE (AI & ML)**, Honors with Research
