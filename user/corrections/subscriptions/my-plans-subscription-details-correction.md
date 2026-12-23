# My Plans: fuller "View Details" for astrologer subscriptions (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/perks/plans`.
- **Branch:** `user-side`

## 1. The problem

On Perks & Benefits → **My Plans**, **View Details** on an astrologer subscription showed only ID, astrologer, plan, price, start, end, auto-renew and status. It did not say what the plan includes.

## 2. The change

The "Subscription details" window (also opened from **Manage Plan → View details**) now shows a short summary that fits without scrolling:

| Section | Content |
| --- | --- |
| Header | Astrologer name and subscription ID |
| Summary | **Plan** (tier and price / 30 days), **Valid** (start – end), **Status** ("Active · 20 days left" for an active plan), **Auto-renew** |
| What's included | **Benefit questions** (N of M left) and **Posts unlocked** (the post tiers it opens, for example "Silver & Subscribers Only", and how many of this astrologer's posts that is) |
| Payments | The payments for this subscription |

A first, longer version (separate ID, Start and End rows, a Compare plans table and a note on extra paid questions) was simplified at the user's request: the comparison table and the rows that repeat the card were removed. Upgrade and Downgrade stay in **Manage Plan**.

Only data already in the app and the confirmed tier rules (D-31: Silver 1, Gold 3, Platinum 4 benefit questions) are used. No other perks (priority replies, discounts and so on) were added, because no confirmed rule says plans include them.

## 2b. Second change: all upgrade and downgrade choices in Manage Plan

The **Manage plan** window offered only the next tier up and the next tier down. It now lists every other tier, upgrades first (lowest first), then downgrades (highest first):

| Current plan | Buttons shown |
| --- | --- |
| Silver | Upgrade to Gold, Upgrade to Platinum |
| Gold | Upgrade to Platinum, Downgrade to Silver |
| Platinum | Downgrade to Gold, Downgrade to Silver |

Each button opens the existing plan window for that tier; confirming replaces the current plan. No new pricing or proration rule was added.

## 3. Files changed (all under `user/src/pages/Perks/`)

- `Perks.jsx` (the "Subscription details" window, and the Manage plan buttons in 2b)
- `Perks.css` (section heading style)

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| My Plans → View Details (Meenakshi Iyer, Silver) | Header "Meenakshi Iyer · SUB-20481"; Plan 🥈 Silver · ₹199 / 30 days; Valid 11 Dec 2026 – 10 Jan 2027; Status Active · 20 days left; Auto-renew Off; Benefit questions 1 of 1 left; Posts unlocked Silver & Subscribers Only · 2 posts; one payment |
| Window size | About 476 px high, no scrolling |
| Close | Closes the window |

| Manage Plan on Silver | Renew, Upgrade to Gold, Upgrade to Platinum, View details, Cancel plan |
| Upgrade to Platinum → Subscribe | "Subscription active", Platinum until 20 Jan 2027 |
| Manage Plan on Platinum | Renew, Downgrade to Gold, Downgrade to Silver, View details, Cancel plan |
| Downgrade to Gold → Subscribe, then Manage Plan | Renew, Upgrade to Platinum, Downgrade to Silver, View details, Cancel plan |
| Demo data restored afterwards | Silver plan again (browser storage `ac-perks-v2` cleared) |

Not tested: phone width; an expired or cancelled subscription's details (no "Days left" line is shown for those).


## 2c. Later change: Package and payment period (2026-12-23)

The user asked to add and remove content in View Details (a voice note: the package gives questions on offer, daily or weekly predictions, monthly predictions, special occasion predictions and live access; keep auto-renew; show the period of payments; keep offers; "only what the package includes").

1. **"What's included" is now "Package"** and lists only what the plan includes: Benefit questions (D-31: Silver 1, Gold 3, Platinum 4, "X of Y left"), Daily & weekly predictions, Monthly predictions, Special occasion predictions (each: this astrologer's posts the plan opens, as a count, or "None yet"), and Live access.
2. **Live access** counts this astrologer's live sessions for subscribers, or for this tier or below (D-50: the astrologer chooses the audience). With no such live in the sample data it says "Subscriber live sessions, when scheduled".
3. **Removed:** the single "Posts unlocked" line (replaced by the three prediction lines).
4. **Payments:** each payment also shows the period it covers, for example "Covers 12 Dec 2026 – 11 Jan 2027".
5. **Kept:** Plan, Valid, Status, Auto-renew (in the top group), and Offers from this astrologer ("Sold separately").

No new per-tier rules were invented: only the question counts and the existing post and live audiences are used.

**Files:** `user/src/pages/Perks/Perks.jsx`, `Perks.css`.

**Test results (Orca browser):** build passed. Silver: 1 of 1 questions, Daily & weekly "None yet" (the sample weekly post is Followers Only, not a plan benefit), Monthly 1 post, Special occasion 1 post, Live access text, payment period 12 Dec 2026 – 11 Jan 2027, offers shown, the dialog fits on screen. Platinum (bought through Manage plan): 4 of 4 questions, period 22 Dec 2026 – 21 Jan 2027. The demo data was restored afterwards. Not tested: Gold, a phone width, and an astrologer who has tier-specific posts or lives (the sample has none for Meenakshi Iyer).

## 2d. Later change: days left and Payments removed from the dialog (2026-12-23)

1. **Status** shows only the state ("Active", "Expired"), without "· 20 days left". The Valid row above it shows the end date.
2. The **Payments** section (and the payment period added in 2c) is removed from this dialog. Payment history stays on My Plans (the clickable list and the Payment details popup).

**Reason:** the user asked to remove both.

**Files:** `user/src/pages/Perks/Perks.jsx` (the old unused "posts unlocked" count was cleaned up as well).

**Test results (Orca browser):** build passed. Dialog reads Plan, Valid, Status "Active", Auto-renew, Package (5 rows), Offers from this astrologer, Close; no Payments heading; the dialog is 603 px tall. Not tested: an expired plan, a phone width.

## 2e. Later change: a bought offer shows its benefits (2026-12-23)

**Problem:** in Subscription details, "Offers from this astrologer" always showed the price and **View offer**, even after the user had bought the offer.

**Change:** an offer that was already bought now shows a "Purchased" box instead: when and for how much it was bought, **What you get** (for example 5 written questions), **Questions left** ("5 of 5"), **Valid until**, and an **Ask a question** button that opens the question form for that pack. When the pack is used up or has expired it shows "Used" or "Expired" with a **Buy again** button. Offers not bought are unchanged (price and View offer). The newest matching purchase is shown; older seeded purchases (no offer id) are matched by name and astrologer.

**Where:** this dialog only. The Offers tab cards still show Buy for an offer already owned (the user chose to change the dialog only).

**Files:** `user/src/pages/Perks/Perks.jsx`, `Perks.css`.

**Test results (Orca browser):** build passed. After a ₹499 purchase through the Offers tab, View Details shows "Purchased 22 Dec 2026 · ₹499 / What you get 5 written questions / Questions left 5 of 5 / Valid until 21 Jan 2027 / Ask a question"; Ask a question opens the form for "Career Clarity Pack · 5 left". My test purchase was removed afterwards; two earlier Career Clarity Pack purchases (made in this browser before my test) remain in its saved data. Not tested: sending a question and watching "4 of 5", the Used / Expired / Buy again states, the older seeded purchase on its own (3 of 5 left), a phone width.

## 2f. Later change: question offers valid 7 days (D-07) (2026-12-23)

**Question (user):** why does the Career Clarity Pack show "Valid until 21 Jan 2027"? The 30 days came from sample data, not from a rule. D-07 (`docs/01-user-app/06_TEXT_QUESTION_SERVICE.md`) says a purchased question slot must be used by the earlier of 7 days from purchase and the campaign expiry date, and unused slots expire with no refund.

**Decision (user):** follow D-07; leave Muhurtham Selection at 15 days.

**Change:**
1. Career Clarity Pack and Marriage Compatibility Reading are valid **7 days** from purchase (were 30 and 45). Quick Question was already 7. Muhurtham Selection (a consultation, not a question slot) stays 15 days. The offer card, the offer page, My Benefits and "Valid until" in the dialog follow.
2. The offer page adds "Unused questions expire after 7 days, with no refund" for offers with questions.
3. The sample (seeded) Career Clarity Pack purchase is now bought 5 days ago, valid 7 days, so it stays active with 2 days left and 3 of 5 questions left.
4. The sample has **no campaign end date**, so only the 7 days apply. If campaigns get an end date later, "valid until" must be the earlier of the two.

**Files:** `user/src/pages/Perks/perksData.js`, `user/src/data/perkStore.js` (the seeded purchase), `user/src/pages/Perks/Perks.jsx` (the one-line note).

**Test results (Orca browser, saved demo data cleared first):** build passed. Offer cards: 7, 7, 15, 7 days. Offer page shows "Valid 7 days from purchase" and the expiry line. Seeded purchase in View Details: "Purchased 17 Dec 2026 · 3 of 5 · Valid until 24 Dec 2026". After buying on 22 Dec: "Valid until 29 Dec 2026". My test purchase was cleared afterwards. Not tested: the Expired state after 7 days pass, a phone width. Purchases already saved in a browser before this change keep their old 30-day dates until the saved demo data (`ac-perks-v2`) is cleared.

## 2g. Later change: details only, no usage, no offers (2026-12-23)

**Request (user):** in the Subscription details dialog, remove the offers (no Buy now, Ask a question, View offer) and remove the "Offers from this astrologer" section. Benefit questions, daily/weekly, monthly and special occasion predictions show **details only**: no usage, no "unlocked", no "left".

**Change (`user/src/pages/Perks/Perks.jsx`):** the "Offers from this astrologer" section (and the purchased-offer box from 2d) is removed. This replaces 2c (counts) and 2e (offers). Package now reads:
- Benefit questions: "N question(s) to this astrologer, valid 7 days from receipt" (1 Silver, 3 Gold, 4 Platinum, D-31)
- Daily & weekly predictions: "Daily and weekly predictions shared for subscribers"
- Monthly predictions: "Monthly predictions shared for subscribers"
- Special occasion predictions: "Predictions for festivals and special events, shared for subscribers"
- Live access: "Subscriber live sessions, free to join. The astrologer chooses who can join." (D-50)

The post and live counting code and its imports were removed. Offers stay on the Offers tab and bought offers stay in My Benefits.

**Tested (Orca):** build passes; Silver dialog shows the five rows above, only a Close button, no "left", "unlocked", offers text or sideways scroll. **Not tested:** Gold and Platinum text after this change (the browser tab stopped answering; the text is the same lookup of the plan's question count), phone width.

## 2h. Later change: new open layout (2026-12-23)

**Request (user, with a picture):** use the layout and spacing of the picture with our own content, less text, not crowded.

**Change:** the dialog is 560 px wide with sections split by thin lines: title and status; astrologer photo, name and specialization; price and plan; Plan Benefits with ticks; Start Date, Valid Until, Auto-renew, Amount Paid in two columns; Subscription ID and Close. "Valid Until" reads "Next Renewal" when auto-renew is on, and "Ended On" for an ended plan. The benefits are the same five as in 2g with shorter text. The picture's Unlimited Chat, Priority Consultation and Special Discounts are not used, because no approved rule gives them.

**Files:** `user/src/pages/Perks/SubDetails.jsx`, `SubDetails.css` (new), `Perks.jsx`.

**Tested (Orca, on a copy of the demo data):** build passes; Silver, Gold and Platinum show 1, 3 and 4 questions; auto-renew on and off; Close; light and dark; 390 px. No sideways scroll. It fits a tall window; on a phone or a shorter window it scrolls inside. Expired and Cancelled were loaded by the test, because View Details is offered only for active plans. **Not tested:** tablet width, screen reader.

**Renamed the same day:** "Special Occasion Predictions" is now "Special Event Predictions" ("Festivals, full moon and new moon"), to match the Special Events category in Contents. Seen in the dialog at 390 px, on one line.
