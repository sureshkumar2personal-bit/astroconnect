# AS-01 · Redesign the entire Analytics section

- **Status:** Completed (2026-12-24)
- **Section:** Analytics
- **Source:** Correction sheet (Astrologer Side Corrections)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** The Analytics page was long and hard to scan, with too many sections at once.

**Fix:** A simplified dashboard: a sticky period bar (Daily / Weekly / Monthly / Custom, always compared with the previous period), then three sections (Profile, Performance, Growth). On a phone, section tabs show one section at a time. A Save / Export button prints the report.

## 2. Analysis (what the app already has)

- Page: `src/pages/AnalyticsPage.jsx` (route `#/analytics`).
- Sections: `src/components/analytics/` — `AnalyticsFilters.jsx` (period bar), `AnalyticsProfile.jsx`, `AnalyticsService.jsx`, `AnalyticsGrowth.jsx`, plus charts, tables and metric tiles.
- Figures are counted from each module's own records (`src/lib/analytics.js`, `src/data/mockAnalytics.js`).
- Since AS-05, earnings records come from the Earnings & Wallet records (`analyticsTx()` in `src/data/earningsWalletModel.js`).
- `AnalyticsEarnings.jsx` (gross revenue by service) exists but is not shown on the page.

## 3. Correction checklist

5 of 7 done.

- [x] Period bar with Daily / Weekly / Monthly / Custom and previous-period comparison
- [x] Profile, Performance and Growth sections
- [x] Section tabs on phone
- [x] Save / Export (print) button
- [x] Earnings records shared with Earnings & Wallet (AS-05)
- [ ] Decide whether the Gross revenue by service section (`AnalyticsEarnings.jsx`) should be shown or deleted
- [ ] Team check on desktop and phone, light and dark
