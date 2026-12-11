# AstroConnect User App — Flow Documents

These files describe how the **User App works today** (current code on `user-side`), one flow per file.
Each file has the same sections: what it is for, entry points, screens, step-by-step flow, a flow diagram,
rules and limits, **messages shown to the user** (warnings, info/indicator lines, success, errors, empty states,
confirmations, toasts, status labels, helper text — copied exactly from the code), links, and what is demo-only.

Source of truth: the code under `user/src` (and `gateway/src` for login). Nothing here is planned behaviour.

## Flows

| # | File | Flow | In one line |
|---|---|---|---|
| 01 | [01-login-and-session.md](01-login-and-session.md) | Login & session | Gateway login: role tabs, sign in/up, social and phone-OTP demo, theme, redirect to `/user` |
| 02 | [02-home-dashboard.md](02-home-dashboard.md) | Home dashboard | Greeting card, Today's Astrology, Needs Your Attention (3), updates, guidance cards, astrologers available now |
| 03 | [03-navbar-and-navigation.md](03-navbar-and-navigation.md) | Navbar & navigation | Desktop/tablet/phone navbar, More and ⋮ menus, theme, bell, hide-on-scroll, notification row highlight |
| 04 | [04-explore-astrologers.md](04-explore-astrologers.md) | Explore astrologers | Search, categories, filters, sort, Subscribed / Following / Popular lists, Call Now / Chat Now |
| 05 | [05-astrologer-profile.md](05-astrologer-profile.md) | Astrologer profile | One astrologer's details, reviews, posts, follow/save/subscribe, service entry points |
| 06 | [06-text-questions.md](06-text-questions.md) | Text questions | Campaigns, buy slots, ask (write → preview → submit), answers, rating, disputes, refunds |
| 07 | [07-appointments.md](07-appointments.md) | Appointments | Book, list/calendar, join call, reschedule, cancel, refunds, rating |
| 08 | [08-instant-call.md](08-instant-call.md) | Instant call | List → details → request (30 s) → pay → live call panel → end → rate |
| 09 | [09-instant-chat.md](09-instant-chat.md) | Instant chat | Same request/pay steps, chat window, attachments, extend/end, 24 h transcript |
| 10 | [10-instant-history.md](10-instant-history.md) | Call & chat history | Filters, record details, statuses, refunds, transcript |
| 11 | [11-live-sessions.md](11-live-sessions.md) | Live sessions | Live now, upcoming, audience rules, join, follow/subscribe/upgrade, remind me |
| 12 | [12-wallet.md](12-wallet.md) | Wallet | Balance, add money, withdraw, transactions and filters, statuses |
| 13 | [13-perks-and-benefits.md](13-perks-and-benefits.md) | Perks & benefits | Offers, My Benefits, Contents (posts), My Plans (subscriptions, AstroConnect Plus) |
| 14 | [14-my-astrologers.md](14-my-astrologers.md) | My astrologers | Following, Subscribed, Saved, Recommended |
| 15 | [15-remedy-tracker.md](15-remedy-tracker.md) | Remedy tracker | Remedy list, day-by-day progress, photo proof, completion |
| 16 | [16-activity-and-notifications.md](16-activity-and-notifications.md) | Activity & notifications | Activity feed, notifications, priorities, read/unread, open → highlighted row |
| 17 | [17-kundli-birth-profiles.md](17-kundli-birth-profiles.md) | Kundli & birth profiles | Profiles (self/family/other), documents, charts, sharing history |
| 18 | [18-profile-and-settings.md](18-profile-and-settings.md) | Profile & settings | Edit profile, security, privacy, notification/reminder prefs, language, deactivate/delete |
| 19 | [19-help-and-support.md](19-help-and-support.md) | Help & support | FAQs, new ticket, ticket conversation, statuses, reopen |
| 20 | [20-saved-journals.md](20-saved-journals.md) | Saved journals | Posts saved from Perks › Contents |

## How the flows connect

```text
Login (01) ──► Home (02) ──┬─► Explore (04) ──► Astrologer profile (05)
                           │        │                 │
                           │        ├─► Instant call (08) / chat (09) ──► History (10)
                           │        ├─► Appointments (07)
                           │        └─► Text questions (06)
                           ├─► Live (11)
                           ├─► Wallet (12) ◄── payments & refunds from 06–09, 13
                           ├─► Perks & benefits (13) ──► Saved journals (20)
                           ├─► My astrologers (14)
                           ├─► Remedy tracker (15) ◄── remedies after sessions
                           ├─► Activity & notifications (16) ──► opens any flow with the row highlighted
                           ├─► Kundli (17) ──► birth details used by 06–09
                           ├─► Profile & settings (18)
                           └─► Help & support (19)
Navbar (03) is on every screen.
```

## Things found in the code while writing these files

These are current inconsistencies or unfinished parts (not fixed here, only noted):

- **Login (01):** for User and Astrologer, any non-empty email and password signs you in. "Remember me" does nothing. Phone OTP verifies the code but does not sign you in.
- **Two data sources in several places:**
  - The Wallet page has its own balance (₹2,500) and transactions, separate from the app's wallet (₹500) that purchases and refunds use.
  - The Appointments page has its own wallet and bookings.
  - `/text` (`askEngine.js`) and `/answer` use different question data and labels.
  - Perks keeps its own subscriptions, separate from the ones in AppContext.
- **Instant call/chat (08–10):**
  - Extend uses fixed package prices, not the astrologer's rate.
  - UPI/card payments are not recorded anywhere.
  - The refund page never gets data.
  - History is sample data only: calls and chats finished in the app don't appear there.
  - The astrologer profile still opens the older `/session` flow.
- **Text questions (06):** the dispute sheet says support reviews it, but the timeline says the astrologer answers.
- **Appointments (07):** the 12-hour cancel rule is only checked from Activity, not on the Appointments page.
- **Activity & notifications (16):**
  - The My Activity type tabs and the Notifications read/unread filter are built but never shown.
  - `/notifs` is not linked from anywhere.
  - Notification preferences don't change which notifications appear.
- **Live (11):** upcoming lives use fixed dates (28 Nov – 1 Dec 2026), which are already past.
- **Profile & Kundli (17–18):**
  - Saving the profile shows two toasts.
  - Photo "Change" doesn't open a file picker.
  - Kundli profiles and documents are lost on reload.
- **Unused code:** Add Money sheet and PDF statement on the Wallet page, old remedy "Mark Completed" dialog, old Edit Profile page.

Each file's **Demo / not connected yet** section has the details.
