<div align="center">

<img src="docs/assets/banner.svg" alt="Turnover (Оборот) — turn-based business simulator of a manufacturing corporation" width="100%">

<br><br>

[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![Version v7.0](https://img.shields.io/badge/Version-v7.0-5b8cff?style=for-the-badge)](#)
[![Single file](https://img.shields.io/badge/Single_file-HTML_%C2%B7_856_KB-8b6cff?style=for-the-badge&logo=html5&logoColor=white)](oborot-simulator-v7.html)
[![Dependencies: 0](https://img.shields.io/badge/Dependencies-0-22d3ee?style=for-the-badge)](#)
[![Languages: RU / EN](https://img.shields.io/badge/Languages-RU_%2F_EN-f59e0b?style=for-the-badge&logo=googletranslate&logoColor=white)](#)

<br>

<a href="https://k-eer.github.io/oborot/oborot-simulator-v7.html"><img src="https://img.shields.io/badge/%E2%96%B6_Play_online--4f7dff?style=for-the-badge" alt="Play online" height="44"></a>
&nbsp;
<a href="https://k-eer.github.io/oborot/"><img src="https://img.shields.io/badge/Project_site--0b1224?style=for-the-badge&logo=githubpages&logoColor=white" alt="Project site" height="44"></a>
&nbsp;
<a href="docs/analysis-ru.md"><img src="https://img.shields.io/badge/Analytical_report-80_KB-8b6cff?style=for-the-badge&logo=readme&logoColor=white" alt="Analytical report (in Russian)" height="44"></a>

<br><br>

[Русский](README.md) · **English**

</div>

---

> **Turnover** (Russian: **Оборот**, *Oborot*) is an open-source turn-based business simulator of a manufacturing corporation. You run a company against AI competitors: marketing, production, R&D, people, procurement, logistics, finance and strategy. Each turn is a half-year, and a game lasts 6–12 half-years.
>
> **The name** works two ways: *oborot* means both a company's turnover and a turn of events; one move covers a half-year.
>
> **License — [MIT](LICENSE):** open source, free to use, modify and distribute.

<img src="docs/assets/screenshots/overview-ru-light.png" alt="Turnover company overview — Russian interface, light theme" width="100%">

<p align="center"><sub>Company overview: KPIs, “Where to start”, business environment, live forecast and warnings on the right</sub></p>

## ✨ Why Turnover

| Capability | What it gives you |
|---|---|
| 📈 **Live forecast** | The revenue → gross profit → EBITDA → net profit bridge recalculates on every change, next to closing cash, liquidity, credit rating, staffing and output → sales. |
| 🗺 **Interactive influence map** | 37 factors and 71 links inspired by Democracy 4: circle size is influence, line thickness is link strength, green and red show same-direction and opposite links. Click for details and a jump to the section; search, zoom and dragging are included. |
| 🧭 **Forecast-versus-actual debrief** | After each turn: forecast / actual / deviation, the period’s events, the focus for the next half-year and your forecast accuracy across the game (MAPE for revenue, EBITDA and net profit). |
| ⚠️ **Warnings with a “Fix →” link** | Worker shortage, cash gap, loan covenants, advertising entry barrier — every warning leads straight to the field that needs attention. |
| ↩️ **Reversible decisions** | Changed fields are highlighted; any decision of the half-year reverts with ↺ or “Revert all”. |
| ⌨️ **Ctrl+K command palette** | Sections, tabs, measures, research and terms — all reachable from the keyboard. |
| 🌍 **RU / EN, light and dark themes** | Full localization: numbers, units and periods. Three themes (light, dark, auto) and two interface modes — full and simplified. |
| 🎬 **Three starting products** | Smartphone, laptop or server: the choice recalculates the line, inventory, staff, ad budget and the whole trajectory of the game. |
| 🔬 **Scientific model** | MCI, Bass diffusion, ADBUDG and adstock, Wright experience curve, CAPM with the Hamada adjustment, Altman Z′-score, Taylor rule, Lintner payout model, safety stock, Incoterms 2020. |

## 🎮 How a half-year works

```mermaid
flowchart LR
    A["01 · Overview<br/>KPIs, focus, environment"] --> B["02 · Decisions<br/>8 sections + forecast"]
    B --> C["03 · End of period<br/>pre-flight check"]
    C --> D["04 · Debrief<br/>forecast vs actual"]
    D -->|"next half-year"| A
```

1. **Overview** — KPIs with trends, period focus, business environment, events and competitors.
2. **Decisions** — eight functional sections: marketing, production, R&D and capex, people, procurement, logistics, finance, strategy.
3. **End of period** — a pre-flight check shows the consequences; competitors move and the market allocates demand.
4. **Debrief** — forecast versus actual, deviations, period events and the focus for the next half-year.

## 🗺 Influence map

An interactive map of factors, decisions and results — inspired by the influence screen of **Democracy 4**.

<img src="docs/assets/screenshots/map-ru-dark.png?v=2" alt="Turnover interactive influence map: 37 factors and 71 links" width="100%">

- **Circle = influence.** A node’s radius equals the sum of all its link strengths: Product appeal, Net profit and Demand and sales are the largest hubs.
- **Line = link strength.** Line thickness is the strength of influence, chevrons show the direction, colour shows the sign: green is a same-direction link, red is opposite, dashed grey depends on conditions.
- **Live data.** Badges on nodes show current values: revenue, EBITDA, net profit, cash, price, demand, unit cost, rating. The map recalculates after every turn.
- **From insight to action.** Clicking a circle opens a panel with a description, incoming and outgoing links (strength in percent) and an “Open this section in the game” button.
- **Navigation.** Search across factors, filter by five groups, zoom with the wheel and buttons, drag the background and the circles anywhere on the map without limits, keyboard focus and Esc.

<sub>Screenshot: dark theme, Russian interface. In the game the map lives under <b>Knowledge → Influence map</b>; the reference tables (model chains, scientific models, decisions and the measure catalogue) remain below it.</sub>

<details>
<summary><b>Detail panel: clicking “Net profit”</b></summary>
<br>

![Detail panel of the selected factor](docs/assets/screenshots/map-selected-ru-dark.png?v=2)

</details>

## 🧪 Model version 8: what was rebuilt

The model was rebuilt on scientific frameworks and verified by automated tests: `tests/verify_v8.mjs` (10 checks), `verify-models.mjs` (17 checks) and `tests/verify_spec.mjs` (8 mandatory specification checks) — all passing.

| Area | What changed |
|---|---|
| **Demand** | A mixed logit with three consumer classes (budget, mid, premium) replaces plain MCI: a cheap rival hurts budget players more, and a concave value function adds the pain of paying in a downturn. |
| **Advertising** | Normalised adstock by three instrument classes (brand 0.28 / mid 0.12 / performance 0.04) replaces a single λ, with brand-to-digital synergy and a calibrated Hill curve: the ad elasticity of share is 0.046 instead of 0.194. |
| **Macro** | An IS curve and non-linear Inv-L NKPC with threshold attention to inflation, an inertial Taylor rule, a GARCH(1,1) stock market with Student-t tails, and the excess bond premium. |
| **New markets** | A generalised Norton–Bass model: the replacement rate follows industry reliability and the growth of average properties; above 25% penetration demand leaks from the mature smartphone market. |
| **Public procurement** | A scoring auction replaces the probability lottery: points for price, quality, access to government customers and reputation for past shortfalls, with a quality threshold for admission. |
| **Experience and costs** | Organisational forgetting (depreciation plus turnover), efficiency wages, and a structured management index WMS (1–5): up to +12% to productivity and up to −20% to defects. |
| **Safety stock** | A formula with sales autocorrelation and lead-time spread: SS = z·√(L·σ²·(1+ρ)/(1−ρ) + μ²·σ_L²); the recommendation shows the contribution of ρ and of supply failures. |
| **Valuation and capital** | The Miles–Ezzell formula with empirical debt beta, dynamic ERP, an internally consistent DCF (real terminal growth ≈ 1.5% at any inflation), a dynamic P/E, and an inertial hurdle rate for projects. |
| **Credit** | A hybrid limit based on annual EBITDA and collateral, hybrid default risk (naive Merton DTD + Z′), and procyclical PD and LGD (Frye–Jacobs) inside the bank rate. |
| **Company capital** | Share buybacks (up to 15% of market capitalisation per half-year) and the cost of WIP safety stock — an asset rather than a free option. |

### Model updates (2024–2026 specification)

| Area | What changed |
|---|---|
| **Taxes** | Interest deduction cap of 30% EBITDA with a safe harbour (3 × the inflation index for the period), netting of interest income and carry-forward of disallowed interest; tax is never negative. |
| **Goodwill** | Impairment under IAS 36: goodwill is written off when recoverable value falls below 92% of book equity, and at least 25% of the remainder when trailing annual EBITDA is negative. |
| **Safety stock** | The exact integral of the AR(1) process (Ornstein–Uhlenbeck) with a correction for the uncertainty of the ρ estimate (Prak, Teunter & Syntetos). |
| **Reference price** | Loss aversion follows Brown, Imai, Vieider & Camerer (JEL 2024): λ = 1.955. |
| **Credit and stress** | Staged rate premia: a covenant breach +3.0 pp, a waiver +2.0 pp, a DIP facility of 0.35 × collateral at +5.3 pp. |
| **Corporate finance** | A sticky hurdle rate (revised 0.75/0.25 when the deviation exceeds 3 pp or once every two years), projects valued over 5 years with indexed cash flows, a dynamic DLOM of 10–26%, and a realistic PEAD. |
| **Macro** | A Pfäuti Kalman filter on expectations with memory (the “last mile” of disinflation); a separate quarterly calibration delivers the same annual figures as the semi-annual one (inflation 6.8–7.6% in both modes). |
| **Advertising** | Quarterly advertising pauses, smooth cannibalisation of SEO × contextual ads, an R&D-moderated Hill ceiling, and a +7.5% organic spillover for display and social media advertising. |
| **Public procurement** | ALB screening of abnormally low bids, with a warning to the player. |
| **Labour market** | Remote work: IT turnover −28%, management turnover −4%, overheads −8%, plus an adaptation penalty for new engineers without a talent pool. |
| **Supply chain** | The system-wide industry shock is tied to the geopolitical environment; WMS additionally cuts defects and breakdowns in a crisis. |
| **Step invariance** | All periodic flows, timers and reporting are rescaled for a 3- or 6-month step, so annual figures are comparable across both modes. |
| **Marketing → Promotion** | A two-panel tool map: on the left a “budget share × effect share” ranking by yield per 1 RUB m (with the Hill response gain per click) or a quadrant “cost (log scale) × yield” map with the Pareto frontier; on the right an always-visible Hill saturation curve with three zones, a ghost preview point and a budget diagnosis with a “Keep top for segment” button. |

Nine critical v7 bugs were fixed along the way (double-counted deposit penalty, valuation lag, doubled dNWC, wrong ROIC and TSR, cashless M&A, double-counted culture, starting capital, neutral rate) plus four more found during the rework: revenue booked on unshipped units, output rounded up, lost materials cost, and a cash-gap remainder below 0.5 RUB m. The accounting identity “assets = liabilities + equity” now holds within 0.01 RUB m in every scenario.

## 🧩 Starting products

| Product | Market, units | Price, RUB k | Gross margin, RUB k | H1 revenue forecast | H1 net profit |
|---|---:|---:|---:|---:|---:|
| 📱 **Smartphone** | 197,000 | 45 | 28 | RUB 828m | +RUB 16m |
| 💻 **Laptop** | 51,000 | 140 | 71 | RUB 1,075m | +RUB 91m |
| 🖥️ **Server** | 11,300 | 650 | 249 | RUB 1,247m | −RUB 16m |

- **Smartphone** — a big market with thin margins: a fight for share against five competitors.
- **Laptop** — a mid-sized market with high margins; competitors arrive later, giving a chance for early leadership.
- **Server** — a narrow market with a premium price; the start is loss-making, and profit requires a precise output plan and a price above the base.

## 🖼 Screenshots

| Overview · RU · light theme | Marketing → Pricing · EN · dark theme |
|:---:|:---:|
| ![Company overview](docs/assets/screenshots/overview-ru-light.png) | ![Marketing, Pricing tab, English interface, dark theme](docs/assets/screenshots/marketing-en-dark.png) |

<details>
<summary><b>More screenshots: half-year debrief, Ctrl+K search, new game, tablet layout</b></summary>
<br>

| Half-year debrief | Ctrl+K command palette |
|:---:|:---:|
| ![Half-year debrief: forecast versus actual](docs/assets/screenshots/debrief-ru-light.png) | ![Ctrl+K command palette](docs/assets/screenshots/palette-ru-light.png) |

| New game | Tablet layout |
|:---:|:---:|
| ![New game: choosing a starting product](docs/assets/screenshots/dialog-ru-light.png) | ![Tablet layout](docs/assets/screenshots/tablet-ru-light.png) |

</details>

## 🚀 Quick start

| Way | What to do |
|---|---|
| 🌐 **Online** | Open [k-eer.github.io/oborot/oborot-simulator-v7.html](https://k-eer.github.io/oborot/oborot-simulator-v7.html) — the game starts right in your browser. |
| 💾 **Download** | Grab [oborot-simulator-v7.html](oborot-simulator-v7.html) (~856 KB) and open it with a double-click. No internet needed. |
| 🛠️ **From the repository** | Clone the project and open the game file or start a local server (see below). |

```bash
git clone https://github.com/k-eer/oborot.git
cd oborot
# open oborot-simulator-v7.html in your browser — or start a local server:
python -m http.server 8080
# site: http://localhost:8080/index.html · game: http://localhost:8080/oborot-simulator-v7.html
```

- **Browser:** any modern browser — Chrome, Edge, Firefox, Safari. No build step required.
- **Saves:** the game autosaves to `localStorage`; the menu offers JSON export and import. Saves from the previous version (v6 format) open in v7.
- **Scenario:** enter a scenario number in the new-game dialog to get the same market and events on every run.

## 🗂 Repository layout

```text
oborot/
├── index.html                    # project website for GitHub Pages: RU/EN, two themes, gallery
├── oborot-simulator-v7.html      # the game — one self-contained HTML file (~856 KB)
├── docs/
│   ├── analysis-ru.md            # analytical report: model, UX, game loop, v8 plan (in Russian)
│   └── assets/                   # banner, logo, OG cover, screenshots
├── tests/
│   ├── lib.mjs                   # loads the game in Node.js via vm (no dependencies)
│   ├── verify_v8.mjs             # 10 model autotests
│   └── verify_spec.mjs           # 8 mandatory specification checks
├── verify-models.mjs             # 17 model autotests (GARCH, quarterly mode, credit)
├── LICENSE                       # MIT License
├── README.md                     # Russian documentation
├── README.en.md                  # this file
├── .nojekyll                     # disables Jekyll on GitHub Pages
└── .gitignore
```

## 🔬 Scientific backbone

| Area | What is reproduced |
|---|---|
| **Demand and marketing** | MCI multiplicative attraction model, Bass diffusion, ADBUDG, adstock, Wright experience curve, 20 promotion tools |
| **Finance and valuation** | CAPM with the Hamada adjustment, Altman Z′-score, Taylor rule, Lintner payout model, fair-value valuation, TSR and economic profit |
| **Operations and logistics** | Safety stock z·σ·√L, warehouse class, carrier tariffs, Incoterms 2020, defect chain |

📊 A detailed audit of the economic model, interface and game loop is available in the **[analytical report](docs/analysis-ru.md)** (in Russian): 250+ sources, 23 real-world cases, the rationale for the v7 redesign and a step-by-step v8 calibration plan.

## 🛠 Tech stack

- **Pure HTML + CSS + JavaScript** — no frameworks, no build step, no dependencies.
- **One self-contained file**, `oborot-simulator-v7.html` — no external fonts, scripts or network requests; works offline.
- **Project website** — a static `index.html` with a bilingual interface, dark and light themes and a screenshot gallery, published on GitHub Pages.
- **Verified:** 16 sections × 60 tabs × 3 products × 2 languages × 3 game states — 0 JavaScript errors; the interactive influence map (37 nodes, 71 links) was separately tested in RU/EN, light and dark themes and at 1440/1280/1024/820/390 px widths; the model is covered by 35 automated tests (`tests/verify_v8.mjs`, `verify-models.mjs`, `tests/verify_spec.mjs`), including the balance across 390 games; the new Promotion tab was checked in a browser across RU/EN × 6-month/3-month modes, in light and dark themes and at a width of 390 px.

## 🗺 Roadmap

- [ ] **v8 · Regulatory fixes:** 25% profit tax, 22% VAT, 1.0–1.5% land tax, statutory bankruptcy rules, overdraft limit of 3–5% of half-year revenue.
- [ ] **v8 · Calibration:** demand elasticities, diffusion speed, adstock, cost of capital, competitive dynamics.
- [ ] **Interface:** forecast scenarios and ranges, a “half-year wizard”, a training sandbox, a mobile-friendly layout for dense tables.
- [x] **Influence map:** an interactive Democracy 4-style graph — 37 factors, 71 links, live values, search, zoom and dragging.
- [x] **v7:** redesigned interface, live forecast, period debrief, three starting products, RU/EN, themes.

Ideas and bug reports are welcome in [Issues](https://github.com/k-eer/oborot/issues).

## 📄 License

This project is released under the open **[MIT License](LICENSE)**.

You are free to use, copy, modify, merge, publish, distribute and sell copies of the game — provided the copyright notice and the license text are preserved. The software is provided “as is”, without warranty of any kind.

<div align="center">
<br>

[🌐 Project site](https://k-eer.github.io/oborot/) · [🎮 Play](https://k-eer.github.io/oborot/oborot-simulator-v7.html) · [📊 Analytical report](docs/analysis-ru.md) · [🇷🇺 Русский README](README.md)

<sub>© 2026 Оборот (Turnover) · MIT License · built with pure HTML, CSS and JavaScript</sub>

</div>
