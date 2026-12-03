# Phase 02 — Service Revenue (Style & Layout Only)

- **Route:** `#/finance/service-revenue`
- **Component:** `platform-admin/src/pages/Finance/ServiceRevenuePage.jsx`
- **Data:** Unchanged (`revenueData` / service revenue records).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Service Revenue") with date/granularity controls (`.seg`).
- **KPI Strip:** Compact `.kpi` cards for gross revenue, completed services, and average order value.
- **Charts & Breakdown:** `.g21` / `.g2` card grid featuring **Revenue by Service** horizontal bar/donut breakdown (`.hr` / `.lg`) with service color tokens (`--c-tq`, `--c-appt`, `--c-call`, `--c-chat`, `--c-live`) and `tabular-nums` totals.
- **Records Table:** `.tw` + `.tb` with `.n` right-aligned currency columns and `.pill` status badges.
