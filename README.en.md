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
| 🗺 **Interactive influence map** | 35 factors and 67 links inspired by Democracy 4: circle size is influence, line thickness is link strength, green and red show same-direction and opposite links. Click for details and a jump to the section; search, zoom and dragging are included. |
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

<img src="docs/assets/screenshots/map-ru-dark.png?v=2" alt="Turnover interactive influence map: 35 factors and 67 links" width="100%">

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
- **Verified:** 16 sections × all tabs × 3 products × 2 languages × 3 game states — 0 JavaScript errors and 0 findings in the final test run; the interactive influence map (35 nodes, 67 links) was separately tested in RU/EN, light and dark themes and at 1440/1280/1024/820/390 px widths.

## 🗺 Roadmap

- [ ] **v8 · Regulatory fixes:** 25% profit tax, 22% VAT, 1.0–1.5% land tax, statutory bankruptcy rules, overdraft limit of 3–5% of half-year revenue.
- [ ] **v8 · Calibration:** demand elasticities, diffusion speed, adstock, cost of capital, competitive dynamics.
- [ ] **Interface:** forecast scenarios and ranges, a “half-year wizard”, a training sandbox, a mobile-friendly layout for dense tables.
- [x] **Influence map:** an interactive Democracy 4-style graph — 35 factors, 67 links, live values, search, zoom and dragging.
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
