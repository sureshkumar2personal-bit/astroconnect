# Back button correction (User App)

- **Status:** Planned, waiting for approval. Not fixed yet.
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
| Help & Support | `/user/help` | Back to Profile | Profile |
| Saved Astro Journals | `/user/journals` | Back to Profile | Profile |

## 5. Pages kept as they are (on purpose)

| Page | Why |
| --- | --- |
| Home `/user/` | It is the starting page. |
| Instant pay, waiting, refund (`/user/services/instant/...`) | Going back in history could reopen a payment the user already finished. |
| Live session `/user/session` | Same reason: an active or finished session. |
| Steps inside one screen (booking steps, "Back to Explore" in Explore views, post detail in Perks, popups) | They already go to the previous step. |

## 6. Planned fix

1. Add one shared back button: `user/src/components/BackButton/BackButton.jsx` and `BackButton.css`.
   - It shows **"← Back"** on every page.
   - Click → it goes to the **previous page** the user was on.
   - If there is no previous page (the page was opened directly or refreshed), it goes to a parent page instead (Home, Profile or Services).
2. Add it to the 9 pages in section 3.
3. Change the fixed back buttons in section 4 to use it.
4. Leave the pages in section 5 unchanged.

Files planned to change (all under `user/src/`):

- New: `components/BackButton/BackButton.jsx`, `components/BackButton/BackButton.css`
- `pages/Explore/Explore.jsx`, Services page, Activity page, Wallet page
- `pages/Perks/Perks.jsx`
- `pages/Profile/Profile.jsx`, `pages/Profile/ui.jsx`
- `pages/Kundli/Kundli.jsx`
- `pages/Help/Help.jsx`, `pages/Help/TicketDetail.jsx`, `pages/Help/TicketForm.jsx`
- `pages/SavedJournals/SavedJournals.jsx`, `pages/Following/Following.jsx`, `pages/Notifications/Notifications.jsx`, `pages/Remedy/Remedy.jsx`
- `pages/AnswerDetail/AnswerDetail.jsx`, `pages/AstrologerProfile/AstrologerProfile.jsx`, `pages/EditProfile/EditProfile.jsx`
- `pages/TextQuestion/TextQuestion.jsx`, `pages/InstantList/InstantList.jsx`, `pages/Live/Live.jsx`, `pages/Live/LiveWatch.jsx`
- `pages/Appointment/Appointment.jsx` (only the "← Services" button)

## 7. Open decisions

| Decision | Recommendation |
| --- | --- |
| Label | Plain "← Back" on every page, because the destination now changes. |
| Home page | No back button. |
| Payment and live-session screens | Keep their current fixed targets. |

## 8. How it will be tested

1. Build the User App (`npm run build` in `user/`).
2. In the browser, open each page from section 3 and section 4, click Back, and confirm it returns to the page opened just before.
3. Test the reported case: Profile → Subscriptions & Plans → Back returns to Profile.
4. Open a page directly (no history), click Back, and confirm it goes to the parent page.

## 9. Result

Not done yet. This section will be filled in after the fix: files changed, test results, anything not verified.
