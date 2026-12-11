# 13. Perks and benefits

**Route(s):** `/perks`, `/perks/offers`, `/perks/benefits`, `/perks/contents`, `/perks/plans`, `?post=<id>` (open one post) · **Main code:** `user/src/pages/Perks/Perks.jsx`, `user/src/pages/Perks/perksData.js`, `user/src/data/perkStore.js`, `user/src/data/journalStore.js` (bookmarks)

## What it is for
One page with four tabs: buy astrologer offers and memberships (**Offers**), use what was bought (**My Benefits**), read astrologer posts (**Contents**), and manage subscriptions and AstroConnect Plus (**My Plans**).
Purchases, subscriptions and used questions are kept in the browser so they survive a reload.

## Where the user comes from
- Navbar / profile menu item **Perks & Benefits** (`/perks`, opens Offers).
- Home: "View my plans" (`/perks/plans`), "Ask your question" (`/perks/benefits`), "View All →" for posts (`/perks/contents`), offer ticker (`/perks`).
- Notifications: payments (`/perks/benefits?focus=pb-...`, `/perks/plans?focus=plus`), subscriptions (`/perks/plans?focus=SUB-...`), new posts (`/perks/contents...`).
- My Astrologers → **Manage Subscription** (`/perks/plans`).
- The URL part after `/perks/` picks the tab: `offers`, `benefits`, `contents`, `plans`. Anything else opens Offers.

## Screens and sections
- Page title **Perks & Benefits**; tab bar: **Offers · My Benefits · Contents · My Plans**.
- **Offers:** "Astrologer offers" (first offer shown large, others in a grid) and "Astrologer memberships" (one card per astrologer with Silver / Gold / Platinum).
- **My Benefits:** groups "Astrologer subscription benefits", "Platform subscription benefits", "Purchased offer benefits", then "Expired benefits".
- **Contents:** feed chips (Recommended / Following / My Subscriptions), category chips, post cards; a post opens a **Content** detail view with a "← Perks & Benefits" back button.
- **My Plans:** "Astrologer subscriptions" (active memberships), "Platform subscription" (AstroConnect Plus), "Subscription history" with filter chips and "All payments".
- Pop-up sheets (modals): Offer details, Confirm purchase, Success message, Ask a question, Benefit history, Plan (subscribe/upgrade/switch), Manage plan, Cancel plan, Subscription details, AutoPay on/off, Payment history.
- Toast at the bottom.

## Step-by-step flow

### Offers tab — buy an offer
1. Each offer card shows astrologer, type, optional badge (Popular / Limited offer), title, description, "<includes> · Valid N days", price, struck-out original price and "Save ₹X" when discounted.
2. **Details** opens the offer sheet: includes, "Valid N days from purchase", "Appears in My Benefits after purchase", price, a "Terms" fold, **Buy for ₹X** / **Close**.
3. **Buy** (or Buy for ₹X) opens **Confirm purchase**: Original price, Discount, Total, "Pay with UPI ••42".
4. **Confirm purchase** → saved as a purchase (question offers hold N questions; offers with 0 questions hold one consultation) and a payment record "OFR-…" is added.
5. Success sheet "Purchase successful" with **View My Benefits** / **Done**.

### Offers tab — astrologer memberships
1. Card per astrologer (Meenakshi Iyer, Arvind Nair, Karthik Subramanian): "30-day memberships · includes following".
2. Each tier shows price, number of benefit questions, which posts it opens, and a button:
   - **Current plan** (disabled) for the live tier,
   - **Upgrade** for a higher tier, **Switch** for a lower tier,
   - **Subscribe** when there is no live plan.
3. The button opens the Plan sheet: benefit questions (valid 7 days), Access, Billing "₹X / 30 days", "Pay with UPI ••42", and a note.
4. **Subscribe for ₹X** → new 30-day subscription; any live plan with the same astrologer is cancelled and replaced; the user now follows the astrologer on this page.
5. Success sheet "Subscription active" → **View My Plans** / **Done**.

### My Benefits tab
1. Benefits are built from:
   - each live astrologer subscription: "Subscriber predictions" (read posts) and "Benefit questions" (ask),
   - AstroConnect Plus (when on): "Ad-free reading" (applied automatically) and "Free horoscope report" (View report → `/kundli`),
   - each purchased offer: questions (ask) or a consultation (Book now → `/appt/book`).
2. Each card: name, status tag (Active / Used / Expired), source line, description, used-bar and "N included · U used · R remaining" when it has questions, "Valid until <date>" or "Expired on <date>", action button, and **History** when there is a log.
3. Expired cards are listed under "Expired benefits", dimmed.

### Using a benefit question (sendQuestion)
1. **Ask a question** is enabled only when the benefit is Active and has questions left.
2. The sheet shows "<benefit> · <astrologer> · N remaining", a text box (max 1,000 characters) with a counter.
3. **Send question** (disabled when empty or 0 left) → one question is used, the text is stored as a "BQ-…" question, toast "Question sent to <name>. N remaining. Track it in My Questions.", then the app opens `/text?open=<id>`.
4. Pack questions count against the purchase; subscription questions count against that subscription.

### Expiry
- Purchased offers: Expired when the validity date has passed; Used when all are used.
- Subscription benefits end with the subscription end date. Benefit question text says "Valid 7 days from receipt".
- Renewing an expired subscription resets its used benefit questions to 0.

### Contents tab
1. Pick a feed:
   - **Recommended:** all posts.
   - **Following:** posts from astrologers followed on this page or with a live subscription.
   - **My Subscriptions:** posts from astrologers with a live subscription.
2. Pick a category: All, Daily Predictions, Weekly Predictions, Monthly Predictions, Special Events.
3. Each card shows author, time, visibility tag, bookmark, title, preview, picture (blurred with 🔒 when locked), category tag, likes and comments count, **Like/Unlike**, **Comment**, **Share**, **Read more**.
4. Locked posts show a lock box with the reason and **Follow astrologer** or **View subscription plans** (goes to Offers and scrolls to that astrologer's membership card, toast "Choose a subscription plan").
5. Open a post (title, picture, Read more, Comment) → detail. Unlocked detail shows full text, event box (📅), and for some posts a Rasi grid (12 Rasis with one line each). Locked detail shows only the preview and lock box.
6. Comments (only when unlocked): list with **Reply**, input "Add a comment" / "Write a reply", **Post** or Enter.
7. Detail has **Report** instead of Read more.
8. Bookmark saves the post to Saved Astro Journals.

### My Plans tab
1. **Astrologer subscriptions:** a card per live plan: ID, astrologer, status, "<tier> membership", Price "₹X / 30 days", Valid dates, Auto-renew On/Off, "Benefit questions N of M left", what it includes; **Manage Plan** / **View Details**.
2. No live plan → empty card with **View Subscription Plans**.
3. **Manage plan:** Auto-renew switch, **Renew +30 days · ₹X**, **Upgrade to <tier>** (if higher exists), **Downgrade to <tier>** (if lower exists), **View details**, **Cancel plan**, **Close**.
4. **Renew:** while live, adds 30 days to the end date; when expired, starts 30 fresh days from today. A payment is recorded. Sheet "Plan renewed".
5. **Cancel plan:** confirm sheet → plan status Cancelled, end date = now, auto-renew off; toast. The user keeps following.
6. **AstroConnect Plus:** Active tag, Price "₹149 / month", AutoPay "On · UPI ••42" or "Off", "Next debit" or "Benefits end" date, Includes; **Payment History**, **Turn Off AutoPay** / **Turn On AutoPay** (each with a confirm sheet and success sheet).
7. **Subscription history:** chips All / Active / Expired / Cancelled; each row has **Manage** (live) or **Renew** (not live). **All payments** opens every payment, newest first.

## Flow diagram
```text
/perks ─ tabs ─┬─ Offers ─┬─ offer ─ Details ─ Buy ─ Confirm purchase ─> "Purchase successful" ─> My Benefits
               │          └─ membership tier ─ Subscribe/Upgrade/Switch ─> Plan sheet ─> "Subscription active" ─> My Plans
               ├─ My Benefits ─ Ask a question ─> Send ─> /text?open=BQ-…
               │               ├ Book now ─> /appt/book   ├ View report ─> /kundli   └ Read posts ─> Contents (My Subscriptions)
               ├─ Contents ─ feed + category ─> post ─┬─ unlocked ─> full text, comments, like, bookmark
               │                                      └─ locked ─> Follow astrologer | View subscription plans ─> Offers
               └─ My Plans ─ Manage ─> Renew | Upgrade | Downgrade | Details | Cancel ─> confirm
                             └ Plus ─> Payment History | AutoPay on/off ─> confirm ─> success
```

## Rules and limits
| Membership tier | Price / 30 days | Benefit questions | Posts unlocked |
|---|---|---|---|
| Silver | ₹199 | 1 | Subscribers Only + Silver |
| Gold | ₹449 | 3 | Subscribers Only + Silver, Gold |
| Platinum | ₹699 | 4 | Subscribers Only + Silver, Gold, Platinum |

- One live plan per astrologer. A new plan replaces the old one (old one becomes Cancelled).
- Benefit questions: "valid 7 days". Auto-renew is off by default.
- AstroConnect Plus: ₹149 / month, includes Ad-free reading and one Free horoscope report each month.

| Offer | Astrologer | Type | Includes | Price (orig) | Valid |
|---|---|---|---|---|---|
| Career Clarity Pack | Meenakshi Iyer | Question pack | 5 written questions | ₹499 (₹599) · Popular | 30 days |
| Marriage Compatibility Reading | Arvind Nair | Detailed report | Written report + 2 follow-up questions | ₹899 (₹999) · Limited offer | 45 days |
| Muhurtham Selection | Karthik Subramanian | Consultation | One 20-minute call + date shortlist | ₹699 | 15 days |
| Quick Question | Arvind Nair | Single question | 1 written question | ₹149 | 7 days |

| Post visibility | Who can read |
|---|---|
| Public (🌐) | Everyone |
| Followers Only (👥) | Followers (or anyone with a live subscription) |
| Subscribers Only (⭐) | Any live subscription with that astrologer |
| Silver (🥈) / Gold (🥇) / Platinum (💎) | Live subscription of that tier or higher |
| Any non-public post, subscription expired | Locked with "Subscription expired" |

| Status | Meaning |
|---|---|
| Active | Benefit/plan can be used now. |
| Used | All questions (or the consultation) used. |
| Expired | Validity / end date passed (subscription shown as Expired when Active but past end). |
| Cancelled | Plan cancelled by the user (or replaced). |

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Badge/Status label | Offer badge | Popular / Limited offer |
| Info/Indicator | Offer card | <includes> · Valid N days · Save ₹X |
| Info/Indicator | Offer details | Valid N days from purchase · Appears in My Benefits after purchase |
| Info/Indicator | Offer terms | Benefits must be used before the validity date. Fully used or expired benefits can’t be used again. |
| Confirmation dialog | Buy | Confirm purchase · Original price · Discount · Total · Pay with UPI ••42 · Confirm purchase / Cancel |
| Success | After buying | Purchase successful · <offer> is now in My Benefits. Valid until <date>. |
| Info/Indicator | Membership card | 30-day memberships · includes following |
| Badge/Status label | Tier button | Current plan / Upgrade / Switch / Subscribe |
| Info/Indicator | Plan sheet (no plan) | Subscribing also follows this astrologer. Auto-renew is off by default. |
| Warning | Plan sheet (has plan) | This replaces your current <tier> plan. |
| Success | Subscribed | Subscription active · <tier> with <name> runs until <date>. You’re now following them. |
| Badge/Status label | Benefit / plan status | Active / Used / Expired / Cancelled |
| Info/Indicator | Benefit questions | N included · U used · R remaining |
| Info/Indicator | Benefit dates | Valid until <date> / Expired on <date> |
| Info/Indicator | Subscription benefit text | Ask your astrologer directly. Valid 7 days from receipt. |
| Info/Indicator | Plus ad-free | Applied automatically |
| Info/Indicator | Disabled ask | This benefit has expired. / All questions have been used. |
| Info/Indicator | Disabled book | This benefit has expired. / Already used. |
| Empty state | No benefits | No active benefits · Purchase an offer or subscribe to an astrologer to get benefits. |
| Placeholder/Helper text | Ask box | Write your question for the astrologer. · 0 / 1,000 |
| Toast | Question sent | Question sent to <name>. N remaining. Track it in My Questions. |
| Info/Indicator | Benefit history | Subscription started / Purchased for ₹X / Question N submitted: <text> |
| Warning | Locked post title | 🔒 Followers only / Subscribers only / <tier> members and above / Subscription expired |
| Warning | Locked reason | Follow this astrologer to access this content. / Subscribe to access this exclusive content. / <tier> membership or above required. / Your subscription has expired. |
| Toast | Follow from lock | You’re now following <name> |
| Toast | View plans from lock | Choose a subscription plan |
| Empty state | Feed empty (Following) | Nothing here yet · Follow an astrologer to see their posts here. |
| Empty state | Feed empty (other) | Nothing here yet · Subscribe to an astrologer to see their exclusive posts here. |
| Toast | Bookmark | Saved to Saved Astro Journals / Removed from Saved Astro Journals |
| Toast | Share | Link copied to clipboard |
| Toast | Report | Thanks, we’ve received your report |
| Toast | Comment posted | Comment posted |
| Placeholder/Helper text | Comment input | Add a comment / Write a reply |
| Info/Indicator | Post footer | ♥ N · 💬 N · ♡ Like / ♥ Unlike |
| Empty state | No live plan | No active astrologer subscription · Subscribe to unlock exclusive content and benefit questions. |
| Empty state | Plus off | No platform subscription · AstroConnect Plus is not active on this account. |
| Empty state | History filter empty | No subscriptions in this view. |
| Success | Renewed | Plan renewed · <tier> with <name> now runs until <date>. |
| Confirmation dialog | Cancel plan | Cancel <tier> plan? · Access to <tier> content and your remaining benefit questions with <name> ends now. You will keep following them. · Cancel plan / Keep plan |
| Toast | Plan cancelled | Plan cancelled. Locked posts are now restricted |
| Confirmation dialog | AutoPay off | Turn off AutoPay? · Your Plus benefits stay active until <date>. After that the plan ends unless you renew it. |
| Success | AutoPay off | AutoPay turned off · Your Plus benefits stay active until <date>. |
| Confirmation dialog | AutoPay on | Turn on AutoPay? · ₹149 will be debited by UPI on <date> and each month after. |
| Success | AutoPay on | AutoPay is on · Next debit on <date>. |
| Info/Indicator | Payments sheet title | AstroConnect Plus payments / Payment history |
| Info/Indicator | Plus AutoPay | On · UPI ••42 / Off |

## Links to other flows
- [Home dashboard](02-home-dashboard.md)
- [Text questions](06-text-questions.md) (benefit questions open `/text?open=…`)
- [Appointments](07-appointments.md) (Book now)
- [Kundli and birth profiles](17-kundli-birth-profiles.md) (View report)
- [My Astrologers](14-my-astrologers.md) (Manage Subscription)
- [Astrologer profile](05-astrologer-profile.md) (another subscribe flow)
- [Saved journals](20-saved-journals.md) (post bookmarks)
- [Wallet](12-wallet.md)
- [Activity and notifications](16-activity-and-notifications.md)

## Demo / not connected yet
- All offers, posts, comments, likes counts, Rasi lines and prices are sample data. Post pictures are generated SVG art.
- No real payment: every purchase says "Pay with UPI ••42" and succeeds at once. Wallet is not charged.
- Only three astrologers appear (Meenakshi Iyer, Arvind Nair, Karthik Subramanian).
- First visit seeds: 3 purchases (one used, one active, one expired), 3 subscriptions (Silver active, Gold expired, Silver cancelled), Plus on with AutoPay, and 8 payments. Stored in localStorage key `ac-perks-v2`.
- **Separate subscription data:** these subscriptions (perkStore) are not the same as the subscriptions in AppContext (used by the astrologer profile, My Astrologers, Explore). Subscribing here does not mark the astrologer as subscribed elsewhere.
- Follows, likes and comments on this page are page-only state; they are lost when the page is left. Follows here start from AppContext follows but are not written back.
- Auto-renew and AutoPay are flags only; nothing renews or debits automatically.
- Share, Report and "Link copied" do nothing real. "Free horoscope report" just opens `/kundli`.
