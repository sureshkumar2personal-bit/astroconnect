# Phase 08 — Refunds (Style & Layout Only)

- **Route:** `#/finance/refunds`
- **Component:** `platform-admin/src/pages/Finance/RefundsPage.jsx`
- **Data:** Unchanged (refund records and review/approval state).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Refunds").
- **KPI Strip:** Compact `.kpi` cards for pending review, approved/credited, rejected, and total refunded amount.
- **Filter Bar (`.fb`):** Search, status chips (`.chips`), date range.
- **Refund Records Table:** `.tw` + `.tb` with `.id` refund/order ID, user, service, `.n` amount (`.a-rf`), `.pill` status, and `.pager`. Clicking a row opens the detail drawer with `.actbox` review actions.
