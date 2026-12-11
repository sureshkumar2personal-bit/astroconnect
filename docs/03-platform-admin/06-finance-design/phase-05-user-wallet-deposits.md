# Phase 05 — User Wallet Deposits (Style & Layout Only)

- **Route:** `#/finance/user-wallet-deposits`
- **Component:** `platform-admin/src/pages/Finance/TransactionsPage.jsx` (Deposits mode)
- **Data:** Unchanged (`walletIndex` deposit records).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("User Wallet Deposits").
- **KPI Strip:** Compact `.kpi` cards for total deposits, successful, pending, and failed/reversed counts.
- **Filter Bar (`.fb`):** Search, status chips (`.chips`), date range inputs.
- **Deposits Table:** `.tw` + `.tb` with `.id` transaction ID, user, payment method, `.n` amount, `.pill` status, timestamp, and `.pager`. Clicking a row opens the detail drawer.
