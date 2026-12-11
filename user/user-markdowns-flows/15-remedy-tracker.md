# 15. Remedy tracker

**Route(s):** `/remedy`, `/remedy/:id` · **Main code:** `user/src/pages/Remedy/Remedy.jsx`, `user/src/data/remedyModel.js`, `user/src/context/AppContext.jsx` (`mkAtone`, `ATONE_TPL`, seed remedies, `completeDay`, `atoneAll`, `atoneOf`, `noteList`, `homeRemedies`)

## What it is for
Tracks multi-day remedies ("atonements") that astrologers give after a session. The user marks each day as done, and adds a photo proof on the final day.
All screens (Home, list, detail) read progress from one function, `remedyView()`, so counts always agree.

## Where the user comes from
- Navbar / profile menu item **Remedy Tracker** (`/remedy`).
- Home "remedy" cards (mark today done or open the remedy).
- Appointment / activity detail: open the linked atonement (`/remedy/<id>`).
- Remedy notifications ("New remedy assigned", "Remedy reminder", completed).

## Screens and sections
**List (`/remedy`)** — page title **Atonement**:
- **← Profile** back button.
- Filters card: **Source** chips with counts, **Status** select with counts.
- Heading "Your atonements" (plus " · N due today").
- Active cards (not completed).
- Fold **Successfully Completed (N)** (closed by default).
- Fold **Notes, recommendations and reports (N)** (closed by default).

**Card:** astrologer photo and name, source pill, "N-Day" pill, status pill, title, progress bar, progress text, "Due Today" pill, "N skipped" pill, **View Details**.

**Detail (`/remedy/:id`)**:
- **← Back to Atonements**.
- Hero: astrologer, source, N-Day, status, title, Start date, Expected end, Progress "D of N days · P%", progress bar, skipped warning, **View consultation ›**.
- Daily timeline: one row per day with Day number, date, state pill, the instruction, and state-specific content.

## Step-by-step flow

### Where remedies come from
Remedies are created by the app's simulated backend when a session ends:
| Event | Remedy made |
|---|---|
| Instant Call ends | 3-day lamp offering (Goddess Durga) |
| Instant Chat ends | 7-day Lakshmi pooja |
| Appointment completes | 7-day Shiva abhishekam, plus a Recommendation, a Note and a Report |
| Text question answered | 5-day Ganapati pooja |
| Dispute answered | 1-day Ganapati pooja |
Each starts today (midnight IST). Notes, recommendations and reports are not tracked by day; they show in the "Notes, recommendations and reports" fold.

### List
1. All day-based remedies are shown, filtered by Source and Status.
2. Source: All Sources, Text, Calls & Chats (Call or Chat), Appointments.
3. Status: All, Pending, In Progress, Successfully Completed.
4. Order: In Progress and due today → other In Progress → Pending → Successfully Completed.
5. Completed remedies are folded under "Successfully Completed (N)". Choosing that status in the filter opens the fold automatically.
6. Notes fold: each item shows kind (Note / Recommendation / Report), text, "<astrologer> · <source> · <date>". Tapping opens the consultation (answer page, `/appt/my`, or `/services/history?h=call|chat`). It is disabled when the consultation is not found.

### Detail and marking a day
1. Open a card with **View Details**.
2. Each day has one state:
   - **Upcoming** — date not reached. "Opens on <date>" (+ proof note on the final day).
   - **Due Today** — today. Shows **Mark as Completed**, or the photo-proof box on the final day when proof is needed.
   - **Completed** — "Completed on <date>, <time>", and the proof photo if there is one.
   - **Skipped** — date passed with no completion. It stays skipped; later days are not affected.
3. **Mark as Completed** → day saved with time; toast "Day N marked as completed".
4. Only "Due Today" can be completed. Trying other days shows a toast (skipped / not started).
5. When every day is done (and proof given when needed) → status Successfully Completed, toast "Remedy successfully completed".
6. Home cards use the same handler for "done".

### Photo proof (final day)
1. Needed on the last day of every remedy longer than 1 day.
2. Tap **+ Choose a photo**. Must be an image, max 8 MB.
3. Preview shows with **Replace** / **Remove**.
4. **Submit Proof & Complete Remedy** (shows "Submitting…") makes a small copy of the photo (max 480 px, JPEG) and completes the day.
5. If the photo cannot be read, an error shows.

### Progress
- Progress % = completed days / total days. If all days are done but proof is missing, it shows 99%.
- Card text: "Day X of N · D completed", "Starts <date>" (not started), or "N of N days completed".

## Flow diagram
```text
Session ends (Call / Chat / Appointment / Text answer / Dispute answer)
      └─> remedy created (starts today)
/remedy ─ filters (Source, Status) ─> card ─ View Details ─> /remedy/:id
   Day row:  Upcoming ─(date arrives)─> Due Today ─┬─ Mark as Completed ─> Completed
                                                   ├─ final day ─> choose photo ─> Submit Proof ─> Completed
                                                   └─ day passes ─> Skipped (stays)
   all days Completed (+ proof) ─> "Successfully Completed" ─> folded list
```

## Rules and limits
| Overall status | Meaning |
|---|---|
| Pending | No day completed yet. |
| In Progress | At least one day completed, not all (or final proof missing). |
| Successfully Completed | Every day completed and final proof given when required. |

| Day state | Meaning |
|---|---|
| Upcoming | Date is in the future. Cannot be completed. |
| Due Today | Today's day. Can be completed. |
| Completed | A completion record exists. |
| Skipped | Date passed without completion. Stays on record. |

- Days are counted in IST (midnight IST).
- Photo proof is required only for the final day, only when the remedy has more than 1 day.
- Photo: image files only, up to 8 MB.
- Templates: 1-day Ganapati, 5-day Ganapati, 3-day lamp (Durga), 7-day Shiva, 7-day Lakshmi.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | List heading | Your atonements / Your atonements · N due today |
| Badge/Status label | Status pill | Pending / In Progress / Successfully Completed |
| Badge/Status label | Day pill | Upcoming / Due Today / Completed / Skipped |
| Badge/Status label | Card pills | <source> · N-Day · Due Today · N skipped |
| Info/Indicator | Card progress | Day X of N · D completed / Starts <date> / N of N days completed |
| Empty state | No remedies match | No atonements found · Remedies prescribed in any service appear here. Try another filter. |
| Info/Indicator | Folds | Successfully Completed (N) / Notes, recommendations and reports (N) |
| Error | Bad detail id | This atonement was not found |
| Warning | Skipped days (hero) | N day was skipped. / N days were skipped. … Skipped days stay on record, and you can still complete the remaining days. |
| Info/Indicator | Skipped day row | This day was skipped and stays on record. Later days are not affected. |
| Info/Indicator | Upcoming day | Opens on <date> / Opens on <date>. A photo proof is needed to complete this final day. |
| Info/Indicator | Completed day | Completed on <date>, <time> |
| Info/Indicator | Proof box | Final day: photo proof · Add a photo of your completed pooja, then submit to complete the remedy. The photo stays on this device in the prototype. |
| Placeholder/Helper text | Proof picker | + Choose a photo · Replace · Remove |
| Error | Not an image | Choose a photo (JPG, PNG or WEBP). |
| Error | Over 8 MB | Photos can be up to 8 MB. |
| Error | Photo unreadable | That photo could not be read. Try another one. |
| Info/Indicator | Submitting | Submitting… |
| Toast | Day done | Day N marked as completed |
| Toast | Remedy done | Remedy successfully completed |
| Toast | Final day without proof | Add your photo proof to complete the final day |
| Toast | Tap a skipped day | This day was skipped and stays marked as skipped |
| Toast | Tap a future day | This day has not started yet |
| Info/Indicator | Proof chip (seed, no picture) | Photo proof: <file name> |

## Links to other flows
- [Home dashboard](02-home-dashboard.md) (remedy cards)
- [Text questions](06-text-questions.md), [Appointments](07-appointments.md), [Instant call](08-instant-call.md), [Instant chat](09-instant-chat.md), [Instant history](10-instant-history.md) (sources and "View consultation")
- [Activity and notifications](16-activity-and-notifications.md) (remedy reminders)
- [Navbar and navigation](03-navbar-and-navigation.md)

## Demo / not connected yet
- Remedy titles, gods, instructions and items are sample templates. Place "Temple" and time "7:30 am" are fixed samples (not shown on the detail page).
- Seed remedies: ATN-1 (1-day, Text), ATN-2 (5-day, Chat, 2 done), ATN-3 (3-day, Call, completed), ATN-4 (7-day, Appointment, 1 done), ATN-5 (3-day, Appointment, completed), ATN-6 (7-day, Text, Day 3 skipped), plus 3 notes/recommendation/report.
- Sessions ending, answers and disputes are simulated by a timer in AppContext.
- Photo proofs are not uploaded; a small copy stays in the browser.
- The astrologer does not review proofs; completion is the user's own action.
- AppContext still has an older "Mark remedy Completed" dialog (`confirmDone`, toast "Marked Completed. Only you can do this") that the Remedy pages do not use.
