# Phase 11 — Commission Settings (Style & Layout Only)

- **Route:** `#/finance/commission-settings`
- **Component:** `platform-admin/src/pages/Finance/CommissionSettingsPage.jsx`
- **Data:** Unchanged (commission rates and platform rules).

## Layout & Style Spec
- Wrap page in `.fin-page`.
- **Header:** Cormorant Garamond `h1` ("Commission Settings").
- **Commission Rates Card:** `.card` with `.cfg` table (`td` padded `11px`), `.rule` badges, `.n` percentage columns, and inline edit/modal triggers (`.btn.sm`).
- **Rules Card:** `.card` with clean `.kvl` / `.note` callouts for undecided/special commission rules.
