# Phase 04 — Astrologer Earnings (Style & Layout Only)

- **Route:** `#/finance/astrologer-earnings`
- **Component:** `platform-admin/src/pages/Finance/AstrologerEarningsPage.jsx`
- **Data:** Unchanged (`astroFinanceIndex` earnings records).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Astrologer Earnings").
- **KPI Strip:** Compact `.kpi` cards for gross earnings, platform commission deducted, net payable, and settled amounts.
- **Filter Bar (`.fb`):** Search input, Service Type select, Earnings Status select/chips (`.chips`).
- **Earnings Records Table:** `.tw` + `.tb` with monospace `.id`, astrologer name, `.n` right-aligned gross/commission/net columns, `.pill` status, and `.pager` pagination. Clicking a row opens the detail drawer.
