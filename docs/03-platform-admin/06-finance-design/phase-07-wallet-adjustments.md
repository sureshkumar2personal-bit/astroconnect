# Phase 07 — Wallet Adjustments (Style & Layout Only)

- **Route:** `#/finance/wallet-adjustments`
- **Component:** `platform-admin/src/pages/Finance/WalletAdjustmentsPage.jsx`
- **Data:** Unchanged (adjustment requests and approval state).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Wallet Adjustments") with primary action button (`.btn.pri`) for creating an adjustment.
- **KPI Strip:** Compact `.kpi` cards for pending, approved credits, approved debits, and rejected adjustments.
- **Adjustment Requests Table:** `.tw` + `.tb` with `.id`, user, credit/debit direction (`.a-cr` / `.a-dr`), `.n` amount, reason (`.trunc`), `.pill` status, and `.pager`. Clicking a row opens the detail drawer with `.actbox` approval controls.
