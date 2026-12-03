# Phase 03 — Platform Commission (Style & Layout Only)

- **Route:** `#/finance/platform-commission`
- **Component:** `platform-admin/src/pages/Finance/PlatformCommissionPage.jsx`
- **Data:** Unchanged (commission rates and commission-by-service records).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Platform Commission").
- **Commission Rates Card:** `.card` with `.ch` header and `.tb` table showing approved commission rates per service type, `.rule` badges, and `.n` percentage/amount columns.
- **Commission by Service Card:** `.card` with `.flow` / `.split` bars showing gross → platform commission → astrologer net split, plus filterable `.tw` table.
