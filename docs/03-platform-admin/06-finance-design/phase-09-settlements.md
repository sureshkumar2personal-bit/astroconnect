# Phase 09 — Settlements (Style & Layout Only)

- **Route:** `#/finance/settlements`
- **Component:** `platform-admin/src/pages/Finance/SettlementsPage.jsx`
- **Data:** Unchanged (`astroFinanceIndex` settlement batches and astrologer settlements).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Settlements") with settlement cycle/run controls.
- **KPI Strip:** Compact `.kpi` cards for next settlement run, total settled, pending approval, and astrologer count.
- **Astrologer Settlements Table:** `.tw` + `.tb` with `.id` batch/astrologer ID, astrologer, `.n` gross/commission/net columns, `.pill` status, and `.pager`. Clicking a row opens the detail drawer with `.recon` breakdown.
