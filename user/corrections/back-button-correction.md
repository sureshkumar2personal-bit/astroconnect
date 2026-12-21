# Back button correction (User App)

- **Status:** Fixed and tested in the browser (2026-12-21).
- **Branch:** `user-side`
- **Checked on:** 2026-12-21, in the browser at `http://localhost:5170/user/`

## 1. The problem

1. Some pages have **no back button**, so the user is stuck and must use the top menu.
   Example: Profile → **Subscriptions & Plans** opens Perks & Benefits → My Plans (`/user/perks/plans`) with no way back to Profile.
2. Most pages that do have a back button go to **one fixed page**, not to the page the user came from.
   Example: Help always goes to Profile, even when it was opened from Home.
3. The back buttons **look and read differently** on each page: "← Profile", "← Services", an arrow icon only, "Back to Profile", "Back", and so on.

## 2. How it was checked

Every User App page was opened in the Orca browser, and the page was searched for a button whose text or label contains "Back" or starts with "←".

## 3. Pages with no back button (9)

| Page | Address |
| --- | --- |
| Explore | `/user/explore` |
| Services | `/user/services` |
| Activity | `/user/activity` |
| Wallet | `/user/wallet` |
| Profile (main page) | `/user/profile` |
| Perks: Offers | `/user/perks` |
| Perks: My Benefits | `/user/perks/benefits` |
| Perks: Contents | `/user/perks/contents` |
| Perks: My Plans | `/user/perks/plans` |

## 4. Pages whose back button goes to a fixed page

| Page | Address | Button today | Always goes to |
| --- | --- | --- | --- |
| Astrologer profile | `/user/astro` | Back to astrologers | Explore |
| Instant chat / call list | `/user/services/chat`, `/user/services/call` | ← Services | Services |
| Astrologer Live | `/user/services/live` | ← Services | Services |
| Live watch | `/user/services/live/watch` | Back to Astrologer Live | Live list or astrologer |
| Text question | `/user/text`, `/user/text/new`, `/user/text/my` | ← Services | Services |
| Appointment | `/user/appt`, `/user/appt/book`, `/user/appt/my` | ← Services | Services |
| Answer detail | `/user/answer` | ← Activity | Activity |
| Profile settings (8 screens) | `/user/profile/edit`, `notifications`, `security`, `privacy`, `language`, `reminders`, `deactivate`, `delete` | Back (arrow) | Profile |
| Birth Profiles & Kundli | `/user/kundli` | Back to Profile | Profile |
| Add birth profile | `/user/kundli/new` | Back | Kundli |
| My Astrologers | `/user/follow` | ← Profile | Profile |
| Notifications | `/user/notifs` | ← Profile | Profile |
| Atonements (remedies) | `/user/remedy` | ← Profile | Profile |
| Atonement detail | `/user/remedy/<id>` | ← Back to Atonements | Atonements |
| Help & Support | `/user/help` | Back to Profile | Profile |
| Saved Astro Journals | `/user/journals` | Back to Profile | Profile |

## 5. Pages kept as they are (on purpose)

| Page | Why |
| --- | --- |
| Home `/user/` | It is the starting page. |
| Instant pay, waiting, refund (`/user/services/instant/...`) | Going back in history could reopen a payment the user already finished. |
| Live session `/user/session` | Same reason: an active or finished session. |
| Popups and side sheets (Wallet Add Money, Filters, confirm dialogs) | They are not screens; they close with ✕ or Cancel. |

## 6. The fix (done)

1. Added one shared back button: `user/src/components/BackButton/BackButton.jsx`. It uses the existing button style (`btn-g`), so no new CSS file was needed.
   - It shows **"← Back"** on every page.
   - Click → it goes to the **previous page** the user was on.
   - If there is no previous page (the page was opened directly or refreshed), it goes to a parent page instead (Home, Profile or Services).
2. Added it to the 9 pages in section 3.
3. Changed the fixed back buttons in section 4 to go to the previous page. Icon-style back buttons kept their look; text buttons now read "← Back".
4. Birth Profiles & Kundli and Help & Support have steps inside them (add / edit / view a profile, new ticket / ticket). Save, Cancel and Delete now also return to the screen the user came from, and after submitting a ticket, Back skips the finished form.
5. The pages in section 5 were left unchanged.

Files changed (all under `user/src/`):

- New: `components/BackButton/BackButton.jsx`
- Back button added: `pages/Explore/Explore.jsx`, `pages/Services/Services.jsx`, `pages/Activity/Activity.jsx`, `pages/Wallet/Wallet.jsx`, `pages/Perks/Perks.jsx`, `pages/Profile/Profile.jsx`
- Back changed to previous page: `pages/Profile/Profile.jsx` (8 settings screens), `pages/Kundli/Kundli.jsx`, `pages/Help/Help.jsx`, `pages/Help/TicketDetail.jsx`, `pages/SavedJournals/SavedJournals.jsx`, `pages/Following/Following.jsx`, `pages/Notifications/Notifications.jsx`, `pages/Remedy/Remedy.jsx`, `pages/AnswerDetail/AnswerDetail.jsx`, `pages/AstrologerProfile/AstrologerProfile.jsx`, `pages/TextQuestion/TextQuestion.jsx`, `pages/InstantList/InstantList.jsx`, `pages/Live/Live.jsx`, `pages/Live/LiveWatch.jsx`, `pages/Appointment/Appointment.jsx` (only the "← Services" button), `pages/Explore/Explore.jsx` (section list "← Back")

Planned but not changed:

- `pages/Profile/ui.jsx`: not needed; the fix is in `Profile.jsx`, which passes the back action to it.
- `pages/Help/TicketForm.jsx`: not needed; it already uses the back action given by `Help.jsx`.
- `pages/EditProfile/EditProfile.jsx`: this page is not reachable (`/edit` opens `/profile/edit`), so it was left alone.

### 6.1 Second correction: Back works like the browser's back button

**Reported:** after opening tabs or inner screens on a page, Back should retrace those screens one at a time, like the browser's back button. If the user jumped straight from Home into an inner screen, Back should return to Home.

**Problem found:** some pages change their inner screen without adding a step to the browser history. Both the app's Back and the browser's back button skipped these screens:

| Page | Inner screens that were skipped |
| --- | --- |
| Perks & Benefits | Tabs (Offers / My Benefits / Contents / My Plans) and an opened post |
| Explore | "View more" lists (Subscribed, Followed, …) |
| Activity | Notifications / My Activity tabs (the tab replaced the history step) |
| Appointment | Booking steps: date & time → your details → review & pay, subscribe, reschedule, plus the appointments list |
| Text question | My Questions / Ask New / Purchased Slots tabs |

**Fix:**

1. Added `useStep` to `components/BackButton/BackButton.jsx`. Opening an inner screen adds a step to the browser history without changing the page address, so the app's Back and the browser's back both return to it.
2. Used it in `pages/Perks/Perks.jsx` (tabs, opened post), `pages/Explore/Explore.jsx` ("View more" lists) and `pages/TextQuestion/TextQuestion.jsx` with `pages/TextQuestion/askEngine.js` (tabs).
3. `pages/Activity/Activity.jsx`: tab changes now add a history step instead of replacing it.
4. `pages/Appointment/Appointment.jsx`: every booking screen is a history step. In-screen back arrows and "← Back" go one step back. "← Back" now shows on every booking screen except the two that already have a back arrow. After a paid booking (Booking confirmed), Back skips the finished booking steps and returns to where booking began.
5. In-page backs such as "← Perks & Benefits" and "Back to Explore" now go one step back, the same as the browser.
6. `context/AppContext.jsx` was planned but not changed: the Text question tabs are handled in `askEngine.js`.

## 7. Decisions (approved)

| Decision | Recommendation |
| --- | --- |
| Label | Plain "← Back" on every page, because the destination now changes. |
| Home page | No back button. |
| Payment and live-session screens | Keep their current fixed targets. |
| Popups and side sheets | Not history steps; they close with ✕ or Cancel. |

## 8. How it will be tested

1. Build the User App (`npm run build` in `user/`).
2. In the browser, open each page from section 3 and section 4, click Back, and confirm it returns to the page opened just before.
3. Test the reported case: Profile → Subscriptions & Plans → Back returns to Profile.
4. Open a page directly (no history), click Back, and confirm it goes to the parent page.

## 9. Result

**Build:** `npm run build` in `user/` passed.

**Browser tests (Orca browser, `http://localhost:5170/user/`):**

| Test | Result |
| --- | --- |
| Open each of 38 pages from Home, click Back | All 38 returned to Home |
| Open 20 pages directly (no earlier page), click Back | All went to their parent page (Home, Profile, Services, Activity, Explore or Kundli) |
| Reported case: Profile → Subscriptions & Plans → Back (real clicks) | Returned to Profile |
| Profile → Birth Profiles → Add → Cancel → Back | Kundli list, then Profile |
| Kundli list → View Kundli → Back → Back | Kundli list, then Profile |
| Profile → Help → New Ticket → Cancel → Back | Help, then Profile |
| Help → New Ticket → Submit → Back → Back | Help (form skipped), then Profile |
| Help → open a ticket → Back | Help |
| Screenshots of Explore, Services, Activity, Wallet, Profile, Perks → My Plans | "← Back" shows at the top of each page |

**Second correction tests (real clicks, app "← Back" and the browser's back button):**

| Test | Result |
| --- | --- |
| Home → Perks → Contents tab → My Plans tab → app Back → browser back → browser back | Contents → Offers → Home |
| Perks → Contents → open post → "← Perks & Benefits"; open post again → browser back → app Back → app Back | Contents; Contents → Offers → Home |
| Home → Explore → View more → "Back to Explore"; View more again → browser back → app Back | Explore; Explore → Home |
| Home → Activity → Notifications → My Activity → app Back → browser back → browser back | Notifications → My Activity → Home |
| Home → Text question → Ask New → Purchased Slots → app Back → browser back → browser back | Ask New → My Questions → Home |
| Appointments → Book again → time → details → review → browser back ×2 → app Back | Details → Date & time → Appointments |
| Browser forward through the booking steps | Date & time → Details → Review |
| Home → Services → Appointments → book → pay → app Back → app Back → app Back | Appointments (booking steps skipped) → Services → Home |
| Same booking, paid, then browser back | Appointments, then Home |
| Re-check: open each of 38 pages from Home, click Back | All 38 returned to Home |

**Not tested:** saving a new or edited birth profile and deleting one (same logic as Cancel, not clicked through), mobile screen sizes, Appointment reschedule and the subscribe step, and browser forward after a paid booking.

**Third correction (Atonement detail):** the detail page's "← Back to Atonements" always opened the Atonements list, even when the user came from Home. It now reads "← Back" and returns to the previous page; if opened directly it goes to the Atonements list (`pages/Remedy/Remedy.jsx`, also on the "not found" view).

| Test | Result |
| --- | --- |
| Home → remedy item → Atonement detail → Back (real click) | Returned to Home |
| Open `/user/remedy/<id>` directly → Back | Atonements list |

**Fourth correction (post opened from Home):** a post opened from Home's Astrology Updates (`/user/perks/contents?post=<id>`) showed "← Perks & Benefits", which only opened the Contents list, while the browser's back went to Home. Now the button goes back to the page the user came from (Home). Opened directly with no earlier page, it goes to the Contents list. Posts opened from inside Perks work as before (`pages/Perks/Perks.jsx`).

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Home → Astrology Updates row → "← Perks & Benefits" (Orca browser, real click) | Home |
| Open `/user/perks/contents?post=p1` directly → "← Perks & Benefits" | Contents list |

**Fifth correction (Instant Call and Chat):** Home → Call or Chat → consultation details showed "‹ Instant Call" (and a footer "Back") that always opened the call or chat list, adding a step, so the user looped and needed two Backs to reach Home. The Instant Call, Instant Chat and History tabs also replaced the history step, so Back skipped them.

Fix: the details page's top button now reads "← Back" and, with the footer "Back", returns to the previous page (`pages/Instant/InstantDetails.jsx`); opened directly it goes to the call or chat list. The three tabs are now history steps, so Back retraces them one at a time (`pages/InstantList/InstantList.jsx`). Payment, waiting and refund screens are unchanged.

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Home → Call → details → top "← Back" | Home |
| Home → Chat → details → footer "Back" | Home |
| Instant list → Call Now → details → "← Back" | Instant Call list |
| Home → Instant Call & Chat → Chat → History → Call tabs → app Back ×4 | History → Chat → Call → Home |
| Same tabs → browser back ×3 | Chat → Call → Home |
| Open `/user/services/call` directly → "← Back" | Services |
| Open `/user/services/instant/details` directly | Redirects to the call list (no booking in progress, as before) |

Not tested: the waiting-list booking details page, mobile screen sizes.
