# Finance Management — Design Decisions (Style & Layout Only)

Source reference: `/home/seechan3/Downloads/AstroConnect Finance Management.html`

## Core Principle
**Style and layout only.** Keep all existing records, data sources (`walletIndex`, `astroFinanceIndex`, `revenueData`), labels, and content unchanged. Apply the calm, exact reconciled-ledger visual system from the HTML reference across all 12 Finance screens in `platform-admin`.

## Design Tokens
- **Light theme (Ivory + Gold):**
  - `--fin-bg: #fbf6ec`, `--fin-bg2: #f3e9d6`, `--fin-panel: #fffdf8`, `--fin-soft: #fffaf1`
  - `--fin-line: #e7dcc6`, `--fin-line2: #f1e9d9`, `--fin-row: #fdf6e8`
  - `--fin-gold: #c9962e`, `--fin-gold-d: #a8781c`, `--fin-gold-s: #f6ead0`
  - `--fin-ink: #2b2118`, `--fin-ink2: #5d4f40`, `--fin-ink3: #7a6a57`
- **Dark theme (Olive Night):**
  - `--fin-bg: #1d2418`, `--fin-bg2: #242c1e`, `--fin-panel: #2a3324`, `--fin-soft: #313b2a`
  - `--fin-line: #3f4a36`, `--fin-line2: #36402d`, `--fin-row: #313b2a`
  - `--fin-gold: #c9a44c`, `--fin-gold-d: #e0c070`, `--fin-gold-s: #3a3924`
  - `--fin-ink: #f3efe3`, `--fin-ink2: #d3ccb9`, `--fin-ink3: #a8a08b`
- **Semantic Status Tokens:**
  - `ok` (`#2f6b3a` / `#9ccf9c`), `warn` (`#94590f` / `#e6bf6a`), `info` (`#36586b` / `#9cc0d3`), `bad` (`#a3341f` / `#ec9580`), `plum` (`#6a4a7a` / `#cfaede`)

## Typography & Numeric Formatting
- **Headings:** `'Cormorant Garamond', Georgia, serif` (700 weight, `34px/1.05` for page `h1`, `24px/1.1` for drawer `h2` and modal `h3`)
- **Body & Figures:** `'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif` (`14px/1.5`)
- **Numbers:** `font-variant-numeric: tabular-nums; white-space: nowrap` on all KPI values, table numeric cells (`.n`), and flow/ledger amounts.
- **IDs:** Monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`, `12px`).

## Layout Primitives
1. **Page Header (`.ph`):** Title (`h1`), subtitle (`p`), and right-aligned action controls/segmented toggles.
2. **KPI Strip (`.kpis`):** Auto-fill grid (`repeat(auto-fill, minmax(172px, 1fr))`, `10px` gap). Each `.kpi` card has a colored status dot (`.kl i`), `tabular-nums` value (`.kv`), and subtitle (`.ks`).
3. **Card Grid (`.g`, `.g2`, `.g3`, `.g21`):** `14px` gap, `1px solid var(--fin-line)`, `12px` radius, `16px` padding.
4. **Filter Bar & Chips (`.fb`, `.chips`, `.chip`):** Pill-shaped filter chips with counts, inline select/date/search inputs (`36px` height, `8px` radius).
5. **Tables (`.tw`, `.tb`):** `10px` bordered wrapper, sticky/tinted header (`var(--fin-bg)`), subtle row dividers (`var(--fin-line2)`), hover highlight (`var(--fin-row)`), right-aligned numeric columns (`.n`), responsive stacked layout below `600px`.
6. **Status Pills (`.pill`):** `999px` radius with `6px` leading dot (`currentColor`), semantic `.t-ok`, `.t-warn`, `.t-info`, `.t-bad`, `.t-plum`, `.t-mute`, `.t-gold`.
7. **Split-Panel Detail Drawer (`#dw`, `.dp`):** Right-anchored `min(640px, 100%)` drawer with `.hero` summary, `.kvl` key-value list, `.recon` reconciliation box, and `.tl` vertical timeline.

## Screen Mapping (12 Phases)
| Phase | Platform Admin Screen | Route |
|---|---|---|
| 01 | Wallet Overview | `#/finance/wallet-overview` |
| 02 | Service Revenue | `#/finance/service-revenue` |
| 03 | Platform Commission | `#/finance/platform-commission` |
| 04 | Astrologer Earnings | `#/finance/astrologer-earnings` |
| 05 | User Wallet Deposits | `#/finance/user-wallet-deposits` |
| 06 | Payment Transactions | `#/finance/payment-transactions` |
| 07 | Wallet Adjustments | `#/finance/wallet-adjustments` |
| 08 | Refunds | `#/finance/refunds` |
| 09 | Settlements | `#/finance/settlements` |
| 10 | Payouts | `#/finance/payouts` |
| 11 | Commission Settings | `#/finance/commission-settings` |
| 12 | Financial Reports | `#/finance/financial-reports` |
