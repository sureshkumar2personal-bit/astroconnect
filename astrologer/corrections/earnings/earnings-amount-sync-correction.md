# AS-05 · Earnings amounts match across pages

- **Status:** Completed (2026-12-24)
- **Section:** Earnings
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Home → Earnings Overview showed different amounts from Earnings & Wallet → Service-wise Earnings.

**Fix:** Root cause: Home used fixed amounts, Earnings & Wallet treated 26 Nov as "today" while the app uses 20 Nov, and Analytics used a third list. Now Home tiles, the header chip and Analytics all derive from the Earnings & Wallet records, with "today" aligned to the app date.

## 2. Analysis (what the app already has)

- Records and rules: `src/data/earningsWalletModel.js` (`earningsSummary()`, `analyticsTx()`).
- Home tiles: `src/data/mockHome.js` (no fixed amounts any more).
- Checked: Home Today ₹1,421 = today's transactions; This Month ₹58,005.40 = Service-wise total; service amounts add up.

## 3. Correction checklist

2 of 4 done.

- [x] One data source for Home, header chip, Earnings & Wallet and Analytics
- [x] Net vs gross vs wallet balance kept separate
- [ ] Decide whether Help & Support / Transaction Details sample transactions should move to the same records
- [ ] Team check
