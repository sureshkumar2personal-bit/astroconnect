# 8. Instant Call

**Route(s):** `/services/call`, `/services/instant/details`, `/services/instant/request`, `/services/instant/pay`, `/services/instant/waiting`, `/services/instant/refund`, `/session` (ended page and older flow) · **Main code:** `user/src/pages/InstantList/InstantList.jsx`, `user/src/pages/Instant/InstantRow.jsx`, `user/src/pages/Instant/InstantContext.jsx`, `user/src/pages/Instant/InstantDetails.jsx`, `user/src/pages/Instant/InstantRequest.jsx`, `user/src/pages/Instant/InstantPay.jsx`, `user/src/pages/Instant/InstantWaiting.jsx`, `user/src/pages/Instant/InstantSession.jsx`, `user/src/pages/Instant/InstantRefund.jsx`, `user/src/pages/Instant/instantUtils.js`, `user/src/data/instantRates.js`, `user/src/context/AppContext.jsx` (`instantPay`, `instantStartSess`, `instantExtend`, `instantRefund`, `finishSess`, `endNow`), `user/src/pages/Session/Session.jsx`

## What it is for
The user talks to an astrologer right now by voice. The user picks an available astrologer, fills birth details, sends a request, pays a prepaid package after the astrologer accepts, and then the call runs in a floating panel. If the astrologer is busy, the user can join a free waiting list or turn on a free alert.

## Where the user comes from
- Services page: "Instant Call" card (`/services/call`).
- Tabs on the Instant page: "Instant Call", "Instant Chat", "History".
- Notifications / Activity for calls link to `/services/history?h=call` (see [Instant History](10-instant-history.md)).
- Astrologer profile: "Instant Call" service still opens the older `/session` page (`go('session',{kind:'Call'})` in `AppContext.jsx`).

## Screens and sections
- **Instant Call & Chat list** (`InstantList.jsx`)
  - "← Services" back button, title "Instant Call & Chat", tabs Instant Call / Instant Chat / History.
  - Line "N available · N busy" and wallet balance with "Recharge" link (opens wallet top-up).
  - Waiting-list banner when the user is on a waiting list, with "View status".
  - Search box, "Filters" button (opens the Explore filters drawer without the availability group), Sort select.
  - "Available Astrologers" section: rows with photo (opens profile), name, badges (Following, plan tier, New), specialization, rating, languages, "Consulted before", price "₹X/min · min 5 min = ₹Y", and "Call Now" button.
  - "Busy Astrologers" section (shown only if any): note text, rows with 3 waiting-list boxes, places text, "Notify me" / "Notify me on" button ("Free alert"), and "Join Waiting List" ("Pay when your turn starts") / "List full" / "View status".
- **Your Consultation Details** (`InstantDetails.jsx`): Birth details card (Full name, Date of birth, Time of birth "If known", Place of birth "Optional", "Fill from my profile" link); Horoscope card (Optional upload, sample chart, Preview / Replace / Remove); footer with astrologer, Back and "Send Request" (or "Continue" for waiting list).
- **Request page** (`InstantRequest.jsx`): waiting state with 30 s countdown and "Cancel request"; Accepted state; Declined / Expired state.
- **Booking & Payment** (`InstantPay.jsx`): Prepaid package options (5 / 10 / 15 min), Payment method (AstroConnect Wallet, UPI, Saved card), Summary, "Your details" with Edit, sticky bar with "Confirm Payment & Start Call".
- **Join Waiting List** (same page, waiting-list mode): free-join info, Summary, "Join Waiting List" button.
- **Waiting list status** (`InstantWaiting.jsx`): position "#N", rows, "Leave Waiting List" with confirm dialog; when ready: "Pass" / "Accept & continue".
- **Live call panel** (`InstantSession.jsx`, shown over any page):
  - Compact box: avatar, name, status "On call, m:ss", expand and minimise buttons, "Prepaid N min, ₹X", time left, progress bar, buttons Mute/Unmute, Speaker, Extend, End.
  - Minimised pill: name and "On call · m:ss left"; click to reopen.
  - Expanded panel: side bar with "Booking details" (Service, Amount paid, Prepaid duration, Session started, Remaining), "Horoscope files", "Birth details" (Shared), "About the astrologer"; main area with Duration, Remaining, big Mute / Speaker / Extend / End buttons, collapse and minimise, and card "Your birth details".
  - Extend dialog and End dialog.
- **Session ended** (`/session`, `Session.jsx`): summary, amount paid, note, "Rate this consultation (required)", "Submit Platform complaint" (only when the astrologer ended early), "Start another".

## Step-by-step flow
1. User opens `/services/call`. Astrologers with status Online are under "Available Astrologers". Astrologers marked busy in sample data are under "Busy Astrologers". Offline astrologers are not listed.
2. User can search (name, specialization, expertise, topic, language), filter, and sort (Recommended, Highest rated, Most experienced, Most followed). Recommended puts followed/subscribed astrologers first, then by rating.
3. **Available astrologer:** user taps "Call Now". A booking starts (5 min by default) and the app opens Details.
4. On Details the user fills name and date of birth (required). "Fill from my profile" copies the active birth profile. Horoscope upload is optional; "No file handy? Use a sample chart" adds a fake file.
5. "Send Request" validates. On success it opens the Request page.
6. Request page counts down 30 s. Outcome depends on sample astrologer behaviour:
   - Accept (most astrologers): after about 4 s shows "accepted". User taps "Continue to Payment".
   - Decline (astrologer id 1): after about 4 s shows "declined".
   - No answer (astrologer id 5, "ignore"): after 30 s shows "did not respond".
   - User can tap "Cancel request" any time while waiting (goes back to the list, no toast).
   - On decline/expiry: "Choose another astrologer" (back to list) or "Try again" (restarts the 30 s).
7. Booking & Payment: user picks 5, 10 or 15 min. Price = astrologer's rate × minutes. User picks a method. Wallet is disabled if the balance is lower than the package price; then UPI is chosen by default.
8. User taps "Confirm Payment & Start Call". A "Confirming payment…" dialog shows for about 1.3 s.
   - Wallet: amount is taken from the wallet and a wallet transaction is added. If the wallet is short, the wallet top-up dialog opens (amount rounded up to the next ₹100, minimum ₹100) and toast "Add money to continue".
   - UPI / Saved card: nothing is really charged; the flow just continues.
   - Test failure (only with `?dev=1`): red alert "Payment failed".
9. Toast "Payment successful. Connecting you to <name>…". The live call starts and the user is sent back to `/services/call`. The floating call panel shows in compact mode.
10. During the call the user can mute, turn speaker off, expand, collapse, minimise, extend, or end.
11. **Extend:** dialog with +5 / +10 / +15 min. "Extend N min · ₹X" charges the wallet and adds the time. If the wallet is short, the top-up dialog opens with toast "Add money to extend".
12. **End early:** "End" opens a confirm dialog. "End Call" ends the call with toast "Session ended early - no refund for early termination".
13. **Time runs out:** the call ends by itself with message "Your session ended - the package time is over".
14. When the call ends, the app goes to `/session`: "Session ended" card. The rating dialog opens by itself if the call is not rated yet. A record is added to Activity and a remedy is added to the Remedy Tracker.
15. "Start another" clears the session and goes back to `/services/call`.
16. **Busy astrologer:** "Notify me" toggles a free alert (only a toast; no real alert is sent). "Join Waiting List" opens Details (mode waiting list) → "Continue" → Join Waiting List page → "Join Waiting List" (free) → Waiting status page.
17. On the Waiting page the user sees "#N". "Leave Waiting List" asks for confirmation. When the turn comes (only through the dev control "Move queue forward"), the page shows "<name> is ready for you" with "Pass" or "Accept & continue". Accept opens Booking & Payment (5 min default) and continues from step 7.

## Flow diagram
```text
/services/call
  ├─ Available → [Call Now] → Details → [Send Request] → Request (30 s)
  │      ├─ Accepted (~4 s) → [Continue to Payment] → Booking & Payment
  │      │       ├─ [Confirm Payment] → wallet short? → Top-up dialog (stop)
  │      │       ├─ dev failure → "Payment failed" alert (stay)
  │      │       └─ success → Live call panel (compact / expanded / minimised)
  │      │               ├─ [Extend] → +5/10/15 min (wallet)
  │      │               ├─ [End] → confirm → ended early (no refund)
  │      │               └─ time over → ended
  │      │                        └─ /session "Session ended" → Rating → Activity + Remedy
  │      ├─ Declined (~4 s) → [Try again] / [Choose another astrologer]
  │      ├─ No reply (30 s) → Expired → [Try again] / [Choose another astrologer]
  │      └─ [Cancel request] → back to list
  └─ Busy → [Notify me] (toast only)
         └─ [Join Waiting List] → Details → [Continue] → Join Waiting List (₹0)
                 → Waiting (#N) ─ [Leave] → confirm → back to list
                        └─ ready → [Pass] → back to list
                                 └─ [Accept & continue] → Booking & Payment → ...
```

## Rules and limits
| Rule | Value |
| --- | --- |
| Time for astrologer to accept | 30 seconds (`REQUEST_SECONDS`) |
| Sample accept / decline time | about 4 seconds |
| Packages | 5, 10, 15 min (`PACKAGE_MINS`) |
| Minimum prepaid | 5 min (`MIN_PREPAID`) |
| Package price | astrologer call rate × minutes (`pkgPrice`) |
| Call rates (sample) | ₹20 to ₹60 per minute, set per astrologer in `instantRates.js` (e.g. id 0 = ₹42, id 9 = ₹60, id 18 = ₹20) |
| Extension options | +5, +10, +15 min at fixed prices from `PKGS.Call`: ₹149, ₹279, ₹399 |
| Extension payment | wallet only (through `charge`) |
| Waiting list size | max 3 people per astrologer, Call and Chat together (`WAIT_LIMIT`) |
| Waiting list cost | free; pay only when your turn starts |
| One waiting list at a time | "Join Waiting List" is disabled while you are already on any list |
| Ending early | no refund |
| Horoscope file | PDF, JPG, PNG or WEBP, up to 5 MB |
| Required details | Full name (at least 2 characters), date of birth (not in the future) |
| Sample astrologer behaviour (`REQ_BEHAVIOR`) | id 1 decline, id 5 no answer, ids 3, 14, 15, 16, 17, 18 busy, others accept |
| Default payment method | Wallet if balance covers the price, otherwise UPI |
| Wallet top-up amount | shortfall rounded up to ₹100, minimum ₹100 |

Request status meanings:
| Status | Meaning |
| --- | --- |
| Waiting | Request sent, countdown running, nothing charged |
| Accepted | Astrologer accepted; user can pay |
| Declined | Astrologer said no; nothing charged |
| Expired | No reply in 30 seconds; nothing charged |

Session end reasons (`how`): `time` = package time ended; `user` = user ended early; `astro` = astrologer ended early (only simulated on the older `/session` page).

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Info/Indicator | List intro (Call) | Talk to an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes. |
| Info/Indicator | List counts | N available · N busy |
| Info/Indicator | Busy section note | **Join Waiting List** holds your place in line. It is free to wait and you pay only when your turn starts. **Notify me** is a free alert: it does not hold a place. |
| Info/Indicator | Waiting banner | You’re #N in line for <name> / <name> is ready for you; Instant Call waiting list · free to wait |
| Info/Indicator | Busy row | N waiting for a call · N places left (· You’re #N) |
| Warning | Busy row, list full | Waiting list full (3 of 3). Try Notify me. |
| Badge/Status label | Row badges | Following · <tier> · New · Consulted before |
| Badge/Status label | Busy row button | List full · Pay when your turn starts · Free alert · Notify me on |
| Placeholder/Helper text | Search | Search name, specialization, expertise, topic or language |
| Empty state | No available match | No astrologers match. Clear search and filters |
| Empty state | Unknown service | This service was not found |
| Toast | Notify me on | We will notify you when <name> is available |
| Toast | Notify me off | Notification cancelled for <name> |
| Toast | Waiting list full when starting | The waiting list for <name> is full |
| Error | Name missing | Enter your full name. |
| Error | DOB missing | Enter your date of birth. |
| Error | DOB in future | Date of birth can’t be in the future. |
| Error | Wrong file type | Choose a PDF, JPG, PNG or WEBP file. |
| Error | File too big | That file is larger than 5 MB. |
| Placeholder/Helper text | Upload box | Upload your horoscope · PDF, JPG, PNG or WEBP, up to 5 MB. Optional: you can continue without one. |
| Placeholder/Helper text | Sample link | No file handy? Use a sample chart |
| Info/Indicator | Upload progress | Uploading… N% / Uploaded, PDF/Image, <size> |
| Info/Indicator | Privacy note | Shared only with <name> for this consultation. |
| Placeholder/Helper text | Place of birth | City, State |
| Info/Indicator | Sample preview | Sample birth chart |
| Info/Indicator | Request waiting | Waiting for <name> to accept · Ns left to accept |
| Info/Indicator | Request waiting | If they accept, you pay the prepaid package (minimum 5 min = ₹X) and the call starts. You are not charged yet. |
| Success | Accepted | <name> accepted your request · Pay for your prepaid package (₹X/min, minimum 5 min) to start. |
| Error | Declined | <name> declined your request · You have not been charged. |
| Error | Expired | <name> did not respond · There was no reply within 30 seconds, so the request expired. You have not been charged. |
| Badge/Status label | Package option | Minimum |
| Placeholder/Helper text | Wallet method | Balance ₹X, not enough for this package |
| Placeholder/Helper text | UPI / card | Pay with any UPI app · Visa ending 2290 |
| Info/Indicator | Processing dialog | Confirming payment… · Please don’t close this page. |
| Error | Payment failed (dev) | Payment failed · No money was taken. Your call hasn’t started. Try again or choose another method. |
| Toast | Wallet short | Add money to continue |
| Toast | Payment ok | Payment successful. Connecting you to <name>… |
| Info/Indicator | Waiting-list pay page | No charge for waiting. Nothing is taken from you now. When <name> becomes free, you are offered your turn and can accept or pass. If you leave before it starts, there is no charge. Your wallet needs at least ₹X to start (5 min minimum). |
| Toast | Joined list | You joined the waiting list. You pay only when your turn starts. |
| Confirmation dialog | List filled at join | That waiting list just filled · <name>’s waiting list now has 3 people. No money was taken. |
| Info/Indicator | Waiting page | Your place in line #N · The astrologer is with another user. We will offer you the spot when they are free. |
| Info/Indicator | Waiting page | Waiting is free. You pay only when your consultation starts. Leave at any time with no charge. |
| Confirmation dialog | Leave list | Leave the waiting list? · Your place is released. Nothing has been charged. (Stay in list / Leave Waiting List) |
| Toast | Left list | You left the waiting list. Nothing was charged. |
| Info/Indicator | Your turn | <name> is ready for you · It is your turn. Accept to continue to payment and start your call. If you pass, the next person in line is offered the spot. |
| Toast | Passed | You passed. The next person in line will be offered the spot. Nothing was charged. |
| Toast | Dev queue | <name> is ready for you. / Queue update: you’re now #N. / No active waiting request. |
| Empty state | Waiting page, no list | You are not on a waiting list. |
| Empty state | Refund page, no refund | No refund in progress. |
| Badge/Status label | Call panel status | On call, m:ss · Reconnecting… · Waiting for the consultation to start |
| Info/Indicator | Horoscope files | You didn’t upload a horoscope. |
| Info/Indicator | Expanded call card | Your horoscope was uploaded. / No horoscope was uploaded. <name> sees these details. |
| Confirmation dialog | Extend | Extend call · Your call stays connected while you choose. Time left m:ss. · Total amount · Wallet balance ₹X · Not now / Extend N min · ₹X |
| Toast | Extend ok | Session extended by N minutes |
| Toast | Extend, wallet short | Add money to extend |
| Toast | Extend, session gone | This purchase is no longer available |
| Confirmation dialog | End | Are you sure you want to end this consultation? · m:ss of your prepaid time is left. Ending early is not refunded. (Continue Consultation / End Call) |
| Toast | Ended by user | Session ended early - no refund for early termination |
| Toast | Time over | Your session ended - the package time is over |
| Info/Indicator | Ended page | Session ended · The package time ended. / You ended the session early. There is no refund for early termination. / The astrologer ended the session early. |
| Info/Indicator | Ended page | Paid ₹X · N min · It is now in Activity. A remedy from the astrologer is added to your Remedy Tracker. |
| Badge/Status label | Ended page | Platform complaint submitted |

## Links to other flows
- [Instant Chat](09-instant-chat.md) · [Instant History](10-instant-history.md) · [Wallet](12-wallet.md) · [Remedy Tracker](15-remedy-tracker.md) · [Activity and Notifications](16-activity-and-notifications.md) · [Kundli / Birth profiles](17-kundli-birth-profiles.md) · [Explore Astrologers](04-explore-astrologers.md) · [Astrologer Profile](05-astrologer-profile.md) · [Index](00-index.md)

## Demo / not connected yet
- No real call. There is no audio; Mute and Speaker only change the button look.
- Astrologer answers come from `REQ_BEHAVIOR` sample data. Busy status is also sample data.
- Waiting list numbers are seeded (`WAIT_SEED`). The queue only moves with the dev control "Move queue forward" (`?dev=1`). There is no real turn offer.
- "Notify me" only shows a toast; no notification is sent.
- UPI and Saved card are not charged and add no wallet transaction. Only Wallet payment is deducted.
- Horoscope upload is simulated (progress in 20% steps every 0.25 s); file stays in the browser.
- Test controls (`?dev=1`): next payment Success/Failure, move queue, complete refund, wallet balance.
- The refund page (`/services/instant/refund`) exists, but nothing in the current code creates a refund, so it always shows "No refund in progress." `instantRefund` in `AppContext.jsx` is exported but not called by these pages.
- The older `/session` page (`Session.jsx`) still has its own full flow (pick astrologer chip, package chip, send request, "Pay & start", extend offer in the last minute, simulated disconnect / astrologer-ended). It is still opened from the astrologer profile service list and is used as the "Session ended" page for the new flow.
- Reconnecting state is only triggered by the older `/session` page's simulation.
