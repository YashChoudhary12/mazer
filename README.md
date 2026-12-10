# NexusHub — Front-End Skill Assessment

> **Candidate:** Yash Chaudhary
> **Roll No.:** 23B3033
> **Task:** Front-End customization of the Mazer Bootstrap 5 admin template
> **Base template:** [zuramai/mazer](https://github.com/zuramai/mazer) (MIT License)

---

## 📸 At a glance

**NexusHub** is a fully-customized analytics dashboard built on top of the Mazer Bootstrap 5 template. Every KPI tile, chart, table, and feed on the dashboard is rendered at runtime from a single `data.json` file via the Fetch API — nothing is hard-coded.

| Area | Mazer (original) | NexusHub (this fork) |
|---|---|---|
| Brand | Generic "Mazer" | **NexusHub** — violet → teal gradient identity |
| Primary palette | Flat blue `#435ebe` | Violet `#7c3aed` + Teal `#06b6d4` gradient |
| Dashboard data | All values hard-coded in HTML | **100% rendered from `data.json` via `fetch()`** |
| Sidebar | Component showcase | Restructured around a real app (Dashboard, Analytics, Products, Customers, Orders) |
| New pages | — | **Analytics, Products, Customers, Orders, About** (5 new pages) |
| Interactivity | Static tables | **Live search + filters** on Products, Customers, Orders |
| Cards | Plain shadow boxes | Rounded, soft-shadow, hover-lift, gradient stat icons |
| Dark mode | Supported | Supported + re-tuned to the new palette |

---

## 🧭 What was built

### 1. Brand identity — "NexusHub"
- New wordmark with gradient fill (CSS `background-clip: text`) in the sidebar header.
- Custom color palette in `src/assets/scss/_variables.scss`:
  - `$blue` → `#7c3aed` (violet)
  - `$teal` → `#06b6d4` (cyan)
  - `$body-bg` → `#f5f3ff` (soft lavender)
  - Headings shifted to `#1e1b4b` for better hierarchy.
- New SCSS module `src/assets/scss/_nexushub.scss` layers brand styles on top of Mazer (so the upstream Mazer SCSS stays untouched — makes future upstream pulls trivial).

### 2. Data layer (`nexus-data.js`)
A tiny shared data layer:
- Fetches `assets/static/data/data.json` once per page load.
- Exposes a `Promise` on `window.NexusData` that every page awaits.
- Switching to a real REST endpoint is a **one-line change** (the `ENDPOINT` constant).
- Exposes `window.NexusUtils` with `currency()`, `number()`, `esc()` (HTML-escape), and `trendPill()` helpers used across pages.

### 3. Data-driven Dashboard (`index.html` + `nexus-dashboard.js`)
Everything on the dashboard is generated from JSON:
- **4 KPI tiles** (Revenue, Customers, Orders, Conversion) with gradient icons and up/down trend pills.
- **Revenue Trend** — ApexCharts area chart, this-year vs last-year.
- **Revenue by Region** — ApexCharts donut.
- **Traffic Sources** — bar list with percentage progress.
- **Device Breakdown** — ApexCharts pie (Desktop / Mobile / Tablet).
- **Recent Activity** — avatar-based activity feed.
- **Recent Orders** — table with status pills.
- **Top Products** — list with revenue and growth deltas.
- Greeting is time-aware ("Good morning/afternoon/evening, Yash").

### 4. Four new pages

| Page | File | Highlights |
|---|---|---|
| **Analytics** | `analytics.html` + `nexus-analytics.js` | Weekly-visits bar chart, device donut, revenue line chart, traffic list, region bar chart — all from JSON |
| **Products** | `products.html` + `nexus-products.js` | Live search across name / SKU / category; star-ratings; status pills |
| **Customers** | `customers.html` + `nexus-customers.js` | Auto-computed KPIs (total, active, trial, LTV), search + status filter |
| **Orders** | `orders.html` + `nexus-orders.js` | Status filter buttons (All / Completed / Processing / Cancelled) with auto-computed gross volume |
| **About** | `about.html` | Project overview, tech used, data source explanation |

### 5. UI/UX polish
- **Reusable `.nexus-pill`** component — status badges in 5 variants (success / warning / danger / info / primary).
- **`.nexus-stat-card`** — gradient-icon KPI card used throughout.
- **`.btn-nexus`** — gradient CTA button with hover lift.
- **`.nexus-skeleton`** — animated shimmer skeletons while the fetch resolves.
- **Dark mode** — re-tuned colors, card backgrounds, borders, and sidebar active state for the new palette.

### 6. Responsive by design
Every new page uses Bootstrap 5's grid (`col-12 col-lg-X col-md-X`) so layouts collapse cleanly from desktop → tablet → mobile. The sidebar converts to a burger menu on screens `< xl`.

---

## 📂 Project structure (new/changed files)

```
src/
├── assets/
│   ├── scss/
│   │   ├── _variables.scss        [MODIFIED]  new palette, body bg, headings
│   │   ├── _nexushub.scss         [NEW]       brand overrides, components
│   │   └── app.scss               [MODIFIED]  imports _nexushub.scss
│   └── static/
│       ├── data/
│       │   └── data.json          [NEW]       the single source of truth
│       └── js/pages/
│           ├── nexus-data.js      [NEW]       shared fetch layer
│           ├── nexus-dashboard.js [NEW]       renders index.html
│           ├── nexus-analytics.js [NEW]       renders analytics.html
│           ├── nexus-products.js  [NEW]       renders products.html
│           ├── nexus-customers.js [NEW]       renders customers.html
│           └── nexus-orders.js    [NEW]       renders orders.html
├── layouts/
│   └── sidebar.html               [MODIFIED]  logo → NexusHub wordmark
├── partials/
│   └── footer.html                [MODIFIED]  new brand + attribution
├── index.html                     [REWRITTEN] data-driven dashboard
├── analytics.html                 [NEW]
├── products.html                  [NEW]
├── customers.html                 [NEW]
├── orders.html                    [NEW]
├── about.html                     [NEW]
└── sidebar-items.json             [MODIFIED]  restructured menu

vite.config.js                     [MODIFIED]  web_title → "NexusHub — …"
```

---

## 🚀 Setup & run

### Prerequisites
- Node.js 18+ and npm

### Install
```bash
git clone https://github.com/<your-username>/mazer-custom.git
cd mazer-custom
npm install --legacy-peer-deps --ignore-scripts
```
> **Note:** `--legacy-peer-deps` is needed because some of Mazer's upstream plugins pin older Vite peers.
> `--ignore-scripts` skips an optional post-install from `summernote` that fails in sandboxes without husky.

### Development
```bash
npx vite        # live-reload dev server on http://localhost:5173
```

### Production build
```bash
npx vite build  # outputs the static site to ./dist/
```

### Preview the build
```bash
cd dist
python3 -m http.server 8080
# open http://localhost:8080/index.html
```

---

## 🔧 How the data binding works

Every data-driven page follows the same pattern:

1. **HTML** ships with skeleton placeholders (`<span class="nexus-skeleton">`) so the page never looks empty before the fetch resolves.
2. **`nexus-data.js`** fires one `fetch('assets/static/data/data.json')` and caches the result on `window.__NEXUS_DATA__`.
3. **Page renderer** (e.g. `nexus-dashboard.js`) does `const data = await window.NexusData;` and templates the markup from the parsed object.

**Switching to a real REST API** — change exactly one line:
```js
// src/assets/static/js/pages/nexus-data.js
const ENDPOINT = "https://api.your-backend.com/v1/dashboard";
```
Everything downstream keeps working unchanged.

---

## 🎨 Design decisions & rationale

| Decision | Why |
|---|---|
| New SCSS module instead of editing `_mazer.scss` | Keeps upstream Mazer intact → future `git pull` from the original repo stays merge-friendly. |
| Single `data.json` instead of multiple files | Mirrors a real "GET /dashboard-summary" API response. One fetch, no waterfalls. |
| Vanilla ES6 — no React/Vue | Matches Mazer's existing stack. Avoided adding a build-time framework that would have needed a reworked toolchain. |
| HTML-escape every templated string (`esc()`) | Even for demo data, treating JSON as untrusted is correct by default. |
| Skeleton loaders | Perceived-performance polish. First paint is never a bare table. |
| Status pills instead of `badge`s | More compact, better dark-mode contrast, consistent across tables. |
| Charts via ApexCharts | Already in Mazer's dependency tree — no bundle-size cost. |

---

## ✅ Deliverables (per the task brief)

- [x] Forked/customized Mazer repo (this repo).
- [x] UI adapted to a new brand/theme (NexusHub violet-teal).
- [x] Components displaying data from JSON — every dashboard widget + all new pages.
- [x] Fully functional and visually consistent across pages.
- [x] All code committed with clear, logical messages.
- [x] This README explains changes, setup, and the logic.

---

## 📝 Attribution

Built on top of [**Mazer**](https://github.com/zuramai/mazer) by [@zuramai](https://github.com/zuramai) — MIT License preserved.

Customization work by **Yash Chaudhary (23B3033)** for the Front-End Skill Assessment.
