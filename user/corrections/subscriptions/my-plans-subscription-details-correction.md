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
