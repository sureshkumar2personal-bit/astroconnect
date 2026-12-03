# Phase 01 — Wallet Overview (Style & Layout Only)

- **Route:** `#/finance/wallet-overview`
- **Component:** `platform-admin/src/pages/Finance/WalletOverviewPage.jsx`
- **Data:** Unchanged (`walletIndex` aggregates and recent wallet transactions).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Wallet Overview").
- **KPI Strip (`.u-stats` / `.kpis`):** 5 compact `.kpi` cards with colored dot indicators (`Total User Wallet Balance`, `Successful Deposits`, `Total Wallet Credits`, `Refunds Credited`, `Total Wallet Debits`) using `tabular-nums`.
- **Two-Column Grid (`.g2`):**
  - Left card: **Credits and Debits** — flow/reconciliation rows (`.flow` / `.fr`) with dashed `.eq` total row.
  - Right card: **Not Affecting Balances** — clean `dl` key-value list (`.kvl`) for pending/failed/reversed deposits and direct UPI/card payments.
- **Recent Wallet Transactions:** `.feed` list with status dot, transaction ID (`.id`), user name, status pill, signed amount (`.a-cr` / `.a-dr`), and timestamp. Clicking a row opens the existing detail drawer.
