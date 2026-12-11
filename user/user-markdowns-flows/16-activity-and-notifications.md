# 16. Activity and notifications

**Route(s):** `/activity` (My Activity tab), `/activity?tab=notifications` (Notifications tab), `/notifs` (older Notifications + preferences page), header bell dropdown (no route) · **Main code:** `user/src/pages/Activity/Activity.jsx`, `user/src/pages/Activity/MyActivityTab.jsx`, `user/src/pages/Activity/NotificationsTab.jsx`, `user/src/pages/Activity/activityData.js`, `user/src/pages/Activity/activityUi.jsx`, `user/src/data/notifications.js`, `user/src/components/NotifDropdown/NotifDropdown.jsx`, `user/src/components/FocusRow/focusRow.js`, `user/src/pages/Notifications/Notifications.jsx`, notification state in `user/src/context/AppContext.jsx`

## What it is for
One Activity page with two tabs. **My Activity** is the history of what the user did (questions, appointments, calls, chats, subscriptions, remedies, reviews). **Notifications** is the alert inbox, the same list as the header bell. Reading or clearing a notification never changes the activity history.

## Where the user comes from
- Navbar "Activity" item (`/activity`, opens My Activity).
- Header bell (`.navbar-bell`) opens the bell dropdown; mobile menu has a "Notifications" item that opens the same dropdown.
- Bell dropdown "View All" opens `/activity?tab=notifications`.
- Some app actions navigate to `/activity` (for example after an appointment reschedule).
- `/notifs`: route exists, but no visible menu item points to it in the current code (the `menu` list in `AppContext.jsx` that has "Notifications" is not rendered anywhere).

## Screens and sections
- **Activity page head:** title "Activity", two tabs "Notifications" and "My Activity". The Notifications tab shows an unread count badge and a small "Mark all as read" link when there are unread items.
- **My Activity tab:** search box, Date filter, Activity type filter, result line, rows grouped by day, pager.
- **Notifications tab:** search box, Category filter (with counts), Date filter, result line, rows grouped by day, expandable summary, "Mark as read/unread", pager.
- **Bell dropdown:** title "Notifications" with unread count, close "✕", latest 5 notifications, "View All".
- **`/notifs` page:** "← Profile" button, notification list (category pill + text), "Preferences" card with three switches.

## Step-by-step flow

### A. Open My Activity
1. User opens `/activity`. The My Activity tab is shown (any `tab` value other than `notifications` opens it).
2. The feed is built from the app's own records: questions, appointments, instant call/chat history, subscriptions (Perks store), remedies and reviews.
3. Rows are sorted newest first, 10 per page, and grouped under "Today", "Yesterday", "This Week", "Earlier" (IST days; week starts Monday).
4. Each row shows a type icon, a sentence (for example "Question sent to …", "Appointment booked with …", "Your call with … was completed") and a time (time of day if today, else "12 Dec").
5. Tap a row: it expands to a summary (label/value list; remedies also show a progress bar). Only one row is open at a time.
6. Tap the summary: the app opens the page that owns the details (see table under Rules).

### B. Filter and search My Activity
1. Type tabs exist in data: All, Questions, Appointments, Calls, Chats, Subscriptions, Remedies, Reviews. In the current tab component the type tabs are computed but not drawn; on the All view the "Activity type" select is used to filter by type.
2. Search matches the row text, record ID, astrologer name, title and type label (case-insensitive).
3. Date: All dates / Today / Last 7 days / Last 30 days / Custom range… (From and To date inputs, max = today).
4. Status chips are coded for a single-type view ("All" plus that type's statuses with counts). Because the type tabs are not rendered, the view always stays on All, so the chips, the per-type placeholders and the per-type empty states below are not reachable in the current UI.
5. Any filter change resets to page 1. "Clear filters" appears when any filter is active and resets everything.

### C. Open Notifications
1. User opens the Notifications tab, the bell "View All", or `/activity?tab=notifications`.
2. The list merges three sources (newest first, no duplicates, nothing in the future):
   1. events the app logs while running (appointment confirmations, reschedules, cancellations, campaign changes, subscription and live events, correction requests);
   2. notifications derived from the user's records (appointment confirmed / reminder / completed / cancelled / astrologer did not join; question answered / dispute answered; chat transcript available, request not accepted, refund credited for calls and chats within 14 days; remedy assigned / due today / completed);
   3. stored sample notifications (security, wallet/payments, subscriptions, general).
3. Each row shows: unread dot, category icon, title, priority tag (only when not Normal), message, and time ("4:00 PM" today, else "12 Dec, 4:00 PM").
4. Tap a row: it expands and, if unread, is marked read. The summary list and a "Mark as read" / "Mark as unread" link appear.
5. Tap the summary: the item is marked read and the app goes to its target page.
6. Filters: search (title, text, category), Category (with counts), Date. "Clear filters" resets. Pager shows 10 per page.
7. "Mark all as read" (in the tab header) marks every notification read.

### D. Bell dropdown
1. Tap the bell. The dropdown shows the 5 newest notifications with read dot, title, a "Critical" tag (only for Critical items), message and "<date/time> IST".
2. Tap an item: it is marked read, the dropdown closes and the target page opens.
3. Close by "✕", Escape key, or clicking outside (clicking the bell again also toggles).
4. "View All" closes the dropdown and opens `/activity?tab=notifications`.

### E. Open a notification → target page and row highlight (`?focus=`)
1. Many notification links carry `?focus=key1|key2`.
2. `useFocusRow()` (run once in `App.jsx`) reads the keys and looks for an element whose `data-focus` contains a key, trying keys in order.
3. It retries every 120 ms, up to 25 tries (about 3 s). When found it scrolls the row to the centre and adds a highlight class for 3.2 s.

| Source | Target | Focus keys | Row that carries `data-focus` |
|---|---|---|---|
| Appointments (derived and logged) | `/appt/my` | `act-<id>`, `t-YYYY-MM-DD-<minutes>` | Appointment card (`Appointment.jsx`) |
| Calls / Chats | `/services/history?h=call` or `?h=chat` | `h-<id>` | History record (`InstantHistory.jsx`) |
| Wallet credit / refund (sample) | `/wallet` | `w-recharge-500|w-recharge`, `w-refund-349|w-refund` | Wallet transaction row (`Wallet.jsx`) |
| Payment for pack (sample) | `/perks/benefits` | `pb-career-clarity-pack` | Benefit card (`Perks.jsx`) |
| AutoPay debit (sample) | `/perks/plans` | `plus` | Plus plan card |
| Subscriptions (sample) | `/perks/plans` | `SUB-20481|sub-0-silver`, `SUB-19876|sub-1-gold` | Subscription card / row |
| General: new post (sample) | `/perks/contents` | `post-p2` | Post card |
| Questions | Answer screen (`answer`, with `ansId`) | none | — |
| Remedies | `/remedy/<id>` | none | — |
| Security (sample) | `/profile/security` | none | — |
| General: prices (sample) | `/services/call` | none | — |
| Anything without a target | category path, else `/activity` | — | — |

### F. `/notifs` page (older notifications + preferences)
1. Lists all notifications as a pill "<category>" (plus " · Critical" for Critical) and the text. Tap opens the target, same as the bell.
2. Preferences card: "Push notifications" and "In-app notifications" switches (toggle on tap), and "Critical alerts" (always on; tapping shows a toast).
3. Note text about critical alerts.
4. The richer preferences screen is `/profile/notifications` (see [Profile and settings](18-profile-and-settings.md)).

## Flow diagram
```text
Navbar Activity ──► /activity (My Activity) ──tap row──► summary ──tap──► owning page
                          │ tab
                          ▼
Bell ──► dropdown (5 newest) ──View All──► /activity?tab=notifications
  │                                              │ tap row = mark read + summary
  └─tap item─┐                                   ▼ tap summary
             └──────────► mark read ──► target page ?focus=keys ──► scroll + highlight row (≈3 s)
```

## Rules and limits
- Page size 10 (both tabs). Pager only when more than 10 results.
- Day groups use IST dates: Today, Yesterday, This Week (since Monday), Earlier.
- Unread count in the tab and bell = all unread notifications (not filtered). Navbar badge shows "9+" above 9.
- Default read state: a notification is unread if it is newer than 2 days before the first app load (`ntBase`); older ones start as read. Changes are stored by id (`ntRead`).
- In the Unread view an item you just opened stays visible (data supports an All/Unread/Read status filter, but no control for it is rendered in the tab).
- Notifications never change My Activity, and My Activity actions never change read state.
- Call/chat "Request not accepted" and "Refund credited" only for records from the last 14 days; "Chat transcript available" only within 24 h of chat end.

**Notification categories:** Appointments, Questions, Calls, Chats, Wallet / Payments, Subscriptions, Remedies, Security, General. Older logged categories are mapped: Appointment→Appointments, Question→Questions, Payment/wallet→Wallet / Payments, Subscription→Subscriptions, Security→Security, Live→General; no category → Appointments.

**Priorities:**

| Priority | When | Shown as |
|---|---|---|
| Critical | Category is Security | Tag "Critical" (Activity tab, bell, "· Critical" on `/notifs`) |
| Important | Title is one of: Appointment reminder, Appointment rescheduled, Appointment update, Appointment cancelled, Question slot expiring, Subscription ended, Refund credited, Remedy reminder | Tag "Important" in Activity tab only |
| Normal | Everything else | No tag |

**My Activity statuses per type:**

| Type | Statuses |
|---|---|
| Question | Awaiting answer, Answered, Cancelled |
| Appointment | Booked, Completed, Rescheduled, Cancelled |
| Call | Completed, Not connected |
| Chat | Completed, Not accepted |
| Subscription | Active, Expired, Cancelled |
| Remedy | Pending, In Progress, Successfully Completed |
| Review | (no chips; rows use "Submitted") |

**My Activity row targets:** Question → `/text` (answered/review rows → answer screen); Appointment → `/appt/my`; Call/Chat → `/services/history?h=call|chat`; Subscription → `/perks/plans`; Remedy → `/remedy/<id>`.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Page title | Activity |
| Badge/Status label | Unread notifications exist | `<n>` (badge on Notifications tab) |
| Info/Indicator | Unread exist, tab header link | Mark all as read |
| Placeholder/Helper text | My Activity search, All | Search astrologer, ID or activity… |
| Placeholder/Helper text | Questions | Search astrologer or Question ID… |
| Placeholder/Helper text | Appointments | Search astrologer or Booking ID… |
| Placeholder/Helper text | Calls | Search astrologer or Call ID… |
| Placeholder/Helper text | Chats | Search astrologer or Chat ID… |
| Placeholder/Helper text | Subscriptions | Search astrologer, plan or ID… |
| Placeholder/Helper text | Remedies | Search remedy or astrologer… |
| Placeholder/Helper text | Reviews | Search astrologer or review… |
| Placeholder/Helper text | Notifications search | Search notifications… |
| Info/Indicator | Date filter options | All dates / Today / Last 7 days / Last 30 days / Custom range… |
| Info/Indicator | Type filter | All types |
| Info/Indicator | Category filter | All categories (`<n>`) / `<Category>` (`<n>`) |
| Info/Indicator | Result line, My Activity | `<n>` record(s) · newest first |
| Info/Indicator | Result line, Notifications | `<n>` notification(s) · newest first |
| Info/Indicator | Any filter active | Clear filters |
| Empty state | My Activity, All, no data | Your activity will appear here as you use AstroConnect services. (button "Explore astrologers") |
| Empty state | Questions | You haven't submitted any questions yet. (button "Ask a question") |
| Empty state | Appointments | You don't have any appointments yet. (button "Book an appointment") |
| Empty state | Calls | Your call history will appear here. (button "Find an astrologer") |
| Empty state | Chats | Your chat history will appear here. (button "Find an astrologer") |
| Empty state | Subscriptions | Your subscriptions will appear here. (button "Browse astrologers") |
| Empty state | Remedies | Remedies assigned by your astrologer will appear here. |
| Empty state | Reviews | Reviews you submit will appear here. |
| Empty state | My Activity, filters hide all | No activity matches your search or filters. (button "Clear filters") |
| Empty state | Notifications, filters hide all | No notifications match your filters. |
| Empty state | Notifications, none at all | You have no notifications yet. |
| Empty state | Bell, none | You have no notifications. |
| Info/Indicator | Pager | Page `<p>` of `<n>` · `<total>` records / notifications; Previous / Next |
| Badge/Status label | Priority tags | Critical / Important |
| Info/Indicator | Expanded notification | Mark as read / Mark as unread |
| Info/Indicator | Bell | Notifications; View All |
| Info/Indicator | Activity row texts (examples) | Question sent to `<who>`; `<who>` answered your question; You rated `<who>`’s answer · ★ `<n>`; Appointment booked with `<who>`; Appointment with `<who>` completed / rescheduled / was cancelled / — astrologer did not join; Your call with `<who>` was completed / was not connected; Your chat with `<who>` was completed / was not accepted; You subscribed to `<tier>` with `<who>`; Your subscription with `<who>` was cancelled / expired; New remedy assigned by `<who>`; Day `<n>` of your remedy completed; Remedy completed: `<title>` |
| Info/Indicator | Derived notification texts | Your appointment with `<who>` is confirmed for `<when>`.; Reminder: your appointment with `<who>` is in `<1 day / 1 hour / 15 minutes…>` (`<when>`).; Your appointment with `<who>` was completed.; Your appointment with `<who>` on `<when>` was cancelled. ₹`<n>` was refunded.; `<who>` did not join your appointment. ₹`<n>` was refunded.; `<who>` answered your question: “`<title>`”; `<who>` sent more detail on your question.; Your chat with `<who>` ended. You can read the transcript for 24 hours.; `<who>` did not accept your `<call/chat>` request in time. You were not charged.; Your `<call/chat>` with `<who>` could not connect. ₹`<n>` was refunded.; `<who>` assigned you a `<n>`-day remedy.; Day `<n>` of your remedy is due today: `<title>`; You completed your `<n>`-day remedy from `<who>`. |
| Info/Indicator | Sample notification titles | New login to your account; Mobile number verified; Wallet credit; Payment successful; Refund credited; AutoPay debit; Subscription activated; Subscription ended; New post from Meenakshi Iyer; Instant Call and Chat prices |
| Info/Indicator | `/notifs` preferences | Push notifications — Channel confirmed; In-app notifications — Channel confirmed; Critical alerts — Always on |
| Toast | `/notifs`, tap Critical alerts switch | Critical alerts cannot be turned off |
| Info/Indicator | `/notifs` footnote | Critical: appointment, question, payment/wallet, subscription, security and account alerts are always on. Non-critical list — |

## Links to other flows
[Navbar and navigation](03-navbar-and-navigation.md) · [Appointments](07-appointments.md) · [Text questions](06-text-questions.md) · [Instant history](10-instant-history.md) · [Wallet](12-wallet.md) · [Perks and benefits](13-perks-and-benefits.md) · [Remedy tracker](15-remedy-tracker.md) · [Profile and settings](18-profile-and-settings.md)

## Demo / not connected yet
- All data is in-browser app state; no server. Sample notifications (`makeSeeds`) are created once at first load with times relative to that moment.
- Call/chat history comes from sample `HISTORY` data.
- Preference switches (on `/notifs` and on `/profile/notifications`) do not filter or stop any notification in the list.
- No push notifications are actually sent.
- `/notifs` has no visible link in the current UI, and its footnote text ends with an unfinished "Non-critical list — ".
