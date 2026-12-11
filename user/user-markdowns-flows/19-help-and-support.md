# 19. Help and support

**Route(s):** `/help` (home: tickets + FAQs), `/help/new` (new ticket), `/help/<ticket id>` (ticket detail) · **Main code:** `user/src/pages/Help/Help.jsx`, `user/src/pages/Help/TicketForm.jsx`, `user/src/pages/Help/TicketDetail.jsx`, `user/src/pages/Help/helpData.js`, `user/src/data/supportStore.js`

## What it is for
The user raises support tickets to the AstroConnect platform support team, follows the conversation, replies, and asks to reopen resolved tickets. FAQs answer common questions. Text Question disputes are a separate flow.

## Where the user comes from
- Profile hub row "Help & Support" (`/help`).
- Delete Account impact review counts open tickets from this store (see [Profile and settings](18-profile-and-settings.md)).

## Screens and sections
- **Help home:** back to Profile, title "Help & Support", "+ New Ticket", "My Support Tickets (n)" list (ID, status badge, subject, "<category> · Created <date> · Updated <ago>"), FAQs (accordion), "Contact Support" card.
- **New Ticket:** intro note, Category, Subject, Description, Related ID (depends on category, with suggestion chips), Attachments, Cancel / Submit Ticket.
- **Ticket detail:** back, ticket ID, status badge; success note after creation; card with subject, Category, Created, Related; status history chips; "Conversation"; reply form (if status allows); reopen section (if Resolved); closed note (if Closed).
- **Toast** at the bottom (2.6 s).

## Step-by-step flow

### A. Read FAQs
1. On `/help`, tap a question. It expands (sign "−"); tap again to close (sign "+"). Only one open at a time.

### B. Create a ticket
1. Tap "+ New Ticket" or "Contact Support" → `/help/new`.
2. Choose a Category. Changing category clears the Related ID.
3. Enter Subject (max 120 characters) and Description.
4. If the category has a Related ID, an optional field appears with a hint and suggestion chips (tap a chip to fill it). "Account & Profile" shows "No Related ID is needed for this category."
5. Optionally attach up to 3 images ("+ Attach screenshot"; remove with "×").
6. Tap "Submit Ticket". Missing category, subject or description show errors under each field.
7. On success a ticket is created with status Open and the app opens `/help/<id>` with a success note.
8. "Cancel" or back returns to `/help`.

### C. View a ticket and reply
1. Tap a ticket in the list → `/help/<id>`.
2. The conversation shows the user's original description first ("You · Original description"), then all messages (support = "Support Team · Platform Support", user = "You · You"), with attachments as chips.
3. If status is Open, In Progress or Waiting for User, a reply form appears. For Waiting for User the label says the team is waiting for your reply.
4. Write a reply (empty → error), optionally attach images, "Send Reply". The reply is added; toast "Reply sent". Status does not change.

### D. Request reopen (Resolved only)
1. Section text "Marked resolved by the support team. Still need help?" and "Request Reopen".
2. A form asks "Why do you need more help? (optional)". "Cancel" hides it; "Send Reopen Request" adds a user message marked "Reopen request" (text "Please reopen this ticket." if empty) and toast.
3. Afterwards the section shows that the request was sent; status stays Resolved. It can only be sent once (no form after).

### E. Closed tickets
Closed tickets show a note; no reply or reopen is possible.

## Flow diagram
```text
Profile ─► /help ─┬─ FAQ (expand/collapse)
                  ├─ + New Ticket / Contact Support ─► /help/new ─Submit (valid)─► /help/TCK-xxxx (status Open, success note)
                  └─ tap ticket ─► /help/<id>
                                     ├─ Open / In Progress / Waiting for User ─► Send Reply ─► message added
                                     ├─ Resolved ─► Request Reopen ─► reopen message (stays Resolved)
                                     └─ Closed ─► read only
```

## Rules and limits
- Required: Category, Subject (trimmed), Description (trimmed). Subject max 120 characters.
- Attachments: images only (`image/*`), up to 3 per ticket or reply; only file names are kept. Picker is disabled at 3.
- New ticket IDs: `TCK-1201`, then +1 each time. New tickets appear at the top of the list.
- The user can only create tickets, reply and request reopen. Only the support team changes status. Tickets are never deleted.
- "Updated" shows "just now", "<n> min ago", "<n> hr ago", "<n> day(s) ago".

**Categories and Related ID:**

| Category | Related ID label | Hint | Suggestions |
|---|---|---|---|
| Payment & Wallet | Transaction or payment ID | e.g. TXN-48213 | TXN-48213, TXN-48177 |
| Account & Profile | (none) | — | — |
| Astrologer & Social Activities | Astrologer or activity reference | Astrologer name or post title | Meenakshi Iyer, Arvind Nair, Karthik Subramanian |
| Service Issues | Appointment, instant call or instant chat ID | e.g. APT-2104, IC-3321 | APT-2104, IC-3321, IM-1187 |
| Technical Issues | Related screen or service (optional) | e.g. Wallet, Kundli | Home, Wallet, Kundli, Ask Question |

**Statuses:**

| Status | Badge tone | User can |
|---|---|---|
| Open | blue | Reply |
| In Progress | amber | Reply |
| Waiting for User | red | Reply (team is waiting) |
| Resolved | green | Request reopen (once) |
| Closed | grey | Read only |

Open ticket count (used in Delete Account) = tickets not Resolved and not Closed.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Home title / list | Help & Support / My Support Tickets (`<n>`) |
| Empty state | No tickets | No tickets yet. Create one if you need help. |
| Info/Indicator | Ticket row | `<category>` · Created `<date>` · Updated `<ago>` |
| Info/Indicator | Contact card | Contact Support — Write to the AstroConnect support team. Replies appear in your ticket. |
| Info/Indicator | FAQ 1 | Can I dispute an answer? — Only Text Questions can be disputed, within 7 days after you receive the answer, to ask for an additional answer. Appointments, Instant Calls and Instant Chats have no dispute option. For other problems, create a support ticket. |
| Info/Indicator | FAQ 2 | When do question slots expire? — A purchased slot must be used within 7 days of purchase. Holding it does not extend this, and expired slots are not refunded. |
| Info/Indicator | FAQ 3 | Which notifications can I turn off? — Appointment, question, payment and wallet, subscription, security and account alerts are always on. You can turn off the other sources in Notification Preferences. Push and in-app are the available channels. |
| Info/Indicator | FAQ 4 | Can I review a consultation? — Yes. After an Appointment, Instant Call or Instant Chat you can give a 1–5 star rating and, if you like, written feedback. A submitted review cannot be edited or deleted by you; to ask for a change, create a support ticket. |
| Info/Indicator | New ticket intro | This goes to the AstroConnect support team. For a Text Question answer you disagree with, use the dispute option on that question instead. |
| Placeholder/Helper text | Category | Select a category |
| Placeholder/Helper text | Subject | Short summary of the problem |
| Placeholder/Helper text | Description | Tell us what happened |
| Placeholder/Helper text | Related ID | `<hint>` (see table) + "(optional)" |
| Info/Indicator | Account & Profile chosen | No Related ID is needed for this category. |
| Placeholder/Helper text | Attachments | + Attach screenshot — Optional · up to 3 images |
| Error | Non-image picked | Only screenshots or images can be attached. |
| Error | No category | Choose a category. |
| Error | No subject | Enter a subject. |
| Error | No description | Describe the problem. |
| Success | After create | Ticket `<id>` submitted. Our support team will reply here. You can find it under My Support Tickets. |
| Error | Unknown ticket id | This ticket was not found. |
| Badge/Status label | Status | Open / In Progress / Waiting for User / Resolved / Closed |
| Badge/Status label | Reopen message | Reopen request |
| Empty state | No support replies | No reply from the support team yet. |
| Info/Indicator | Reply label | Reply / The support team is waiting for your reply |
| Placeholder/Helper text | Reply box | Write your reply |
| Error | Empty reply | Write a reply first. |
| Toast | Reply sent | Reply sent |
| Info/Indicator | Resolved | Marked resolved by the support team. Still need help? |
| Placeholder/Helper text | Reopen form | Why do you need more help? (optional) |
| Toast | Reopen sent | Reopen request sent to the support team |
| Info/Indicator | After reopen request | Reopen request sent. The support team will review it. This ticket stays Resolved until they decide. |
| Info/Indicator | Closed | This ticket is closed. It stays in your history and cannot be changed. |

## Links to other flows
[Profile and settings](18-profile-and-settings.md) · [Text questions](06-text-questions.md) (disputes) · [Wallet](12-wallet.md) · [Instant history](10-instant-history.md)

## Demo / not connected yet
- Tickets are saved only in the browser (`localStorage` key `ac-support-v1`); nothing is sent to any server.
- First visit seeds 5 sample tickets, one per status: TCK-1200 (Open), TCK-1196 (In Progress), TCK-1190 (Waiting for User), TCK-1182 (Resolved), TCK-1170 (Closed). Support replies and status changes are sample records.
- No support agent ever answers new tickets; status of new tickets stays Open.
- Attachments keep only file names; the file is not uploaded or shown.
- Related ID suggestions are fixed sample values.
