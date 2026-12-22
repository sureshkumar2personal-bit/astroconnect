# My Plans: payment details popup (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/perks/plans`.
- **Branch:** `user-side`

## 1. The problem

The **Payment history** window (from **All payments** and from the AstroConnect Plus **Payment History** button) listed each payment as one line of plain text (date, item, amount). It gave no way to see what the payment was for.

## 2. The change

1. The rows stay as they were, with a "›" at the right and a line "Tap a payment to see its full details." Each row is now a button.
2. Clicking a row opens a **Payment details** popup. **Back to payments** returns to the history list; **Close** closes it.
3. The popup always shows: Item, Type (Astrologer subscription, Offer purchase or AstroConnect Plus), Amount with "Paid ✓", Date and Reference. Then, by type:

| Type | Extra details |
| --- | --- |
| Astrologer subscription | Astrologer, Plan, Valid dates, Status, Auto-renew, Benefit questions |
| Offer purchase | Offer type, Astrologer, Includes, Valid for (days), Used (for example 2 of 5), Valid until / Expired on |
| AstroConnect Plus | Price per month, Includes, AutoPay (with UPI ••42), Next debit |

4. Not shown, because the app has no such data: an invoice or GST breakdown, a transaction ID, and a payment method for non-Plus payments. Nothing was invented.

## 3. Files changed (all under `user/src/pages/Perks/`)

- `Perks.jsx` (clickable rows and the Payment details popup)
- `Perks.css` (row button style)

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All payments → Career Clarity Pack (offer) | Offer type Question pack, astrologer, includes, valid for 30 days, used 2 of 5, valid until 11 Jan 2027 |
| Silver · Meenakshi Iyer (subscription) | Plan, valid dates, status Active, auto-renew Off, benefit questions 1 |
| AstroConnect Plus | ₹149 / month, includes, AutoPay On · UPI ••42, next debit |
| Quick Question (expired offer) | Used 1 of 1, "Expired on 1 Dec 2026" |
| Back to payments | Returns to the history list |

Not tested: phone width, light theme, the payments of the Gold and Karthik subscriptions, and the Plus-only history opened from the Platform subscription card (same popup).
