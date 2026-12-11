# Phase 06 — Payment Transactions (Style & Layout Only)

- **Route:** `#/finance/payment-transactions`
- **Component:** `platform-admin/src/pages/Finance/TransactionsPage.jsx` (All Transactions mode)
- **Data:** Unchanged (`walletIndex` payment transactions).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Payment Transactions").
- **KPI Strip:** Compact `.kpi` cards for total volume, successful, pending, and failed transactions.
- **Filter Bar (`.fb`):** Search, type/method/status filters, `.chips` quick-filters.
- **Transactions Table:** `.tw` + `.tb` with `.id` reference, party, type, `.n` signed amount, `.pill` status, timestamp, and `.pager`. Clicking a row opens the detail drawer with `.recon` and `.tl` timeline.
