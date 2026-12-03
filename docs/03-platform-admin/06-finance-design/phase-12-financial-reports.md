# Phase 12 — Financial Reports (Style & Layout Only)

- **Route:** `#/finance/financial-reports`
- **Component:** `platform-admin/src/pages/Finance/FinancialReportsPage.jsx`
- **Data:** Unchanged (report datasets and exportable records).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Financial Reports") with export buttons (`.btn`) and report type selector (`.seg`).
- **Summary Card:** `.card` with `.kpis` / `.recon` summary metrics for the selected report.
- **Records Card:** `.card` with `.fb` date/service filters, `.tw` + `.tb` data table with `.n` numeric columns, and `.pager` pagination.
