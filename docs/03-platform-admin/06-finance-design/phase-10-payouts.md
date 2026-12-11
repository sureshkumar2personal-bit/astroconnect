# Phase 10 — Payouts (Style & Layout Only)

- **Route:** `#/finance/payouts`
- **Component:** `platform-admin/src/pages/Finance/PayoutRequestsPage.jsx`
- **Data:** Unchanged (`astroFinanceIndex` payout requests).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Payout Requests").
- **KPI Strip:** Compact `.kpi` cards for pending payouts, overdue (>3 working days, `.k-bad`), processed today, and total paid out.
- **Filter Bar (`.fb`):** Search, status chips (`.chips`), bank/UPI filter.
- **Payout Requests Table:** `.tw` + `.tb` with `.id` payout ID, astrologer, bank/UPI reference, `.n` amount, `.pill` status, age/SLA indicator, and `.pager`. Clicking a row opens the detail drawer with `.actbox` payout actions.
