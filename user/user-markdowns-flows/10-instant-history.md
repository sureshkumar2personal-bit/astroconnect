# 10. Instant History

**Route(s):** `/services/history` (`?h=call` or `?h=chat`, optional `?focus=h-<id>`) · **Main code:** `user/src/pages/Instant/InstantHistory.jsx`, `user/src/pages/Instant/instantHistoryData.js`, `user/src/pages/InstantList/InstantList.jsx` (History tab), `user/src/components/FocusRow/focusRow.js`

## What it is for
Shows the user's past Instant Calls and Instant Chats. The user can filter, search, open a record to see payment and refund details, read or download a chat transcript (24 hours only), and submit or view a review.

## Where the user comes from
- "History" tab on the Instant Call & Chat page.
- Notifications of category Calls → `/services/history?h=call`; Chats → `/services/history?h=chat`.
- Activity items for each history record link to `/services/history?h=<kind>` (`activityData.js`).
- Links with `?focus=h-<id>` open the matching record.

## Screens and sections
- Page header from the Instant page (title "Instant Call & Chat", tabs). The wallet line and search of the list are hidden on this tab.
- Segment tabs: "Call History", "Chat History".
- Status select: All statuses, Completed, Cancelled, Missed, Not Connected.
- Date select: All time, Today, Yesterday, Last 7 Days, Last 30 Days, Custom Range (shows From / To date boxes).
- Search box (astrologer name or consultation ID).
- Count line: "N records · page X of Y" and "Clear filters" link when a filter is active.
- Record rows (collapsed): avatar, astrologer name, ID · date · time, amount, minutes, status label, arrow.
- Record details (expanded): key-value list, note, action buttons, transcript note.
- Pager: Previous, page numbers, Next.
- Transcript window (dialog).
- Review window (dialog): submit or view.

## Step-by-step flow
1. User opens the History tab. Call History shows by default (Chat History if `?h=chat`).
2. Records are sorted newest first, 5 per page.
3. User changes status, date or search. The list goes back to page 1 and closes any open record.
4. User taps a row to open its details. Only one record is open at a time.
5. Completed records show "Submit Review" (or "View Review" if already reviewed).
6. Submit Review: pick 1–5 stars (required), optional written feedback, "Submit Review". Toast "Review submitted". The review is saved in the browser.
7. Completed chats within 24 hours of ending show "View Transcript" and "Download". Download saves a `.txt` file `<id>-transcript.txt` and shows toast "Transcript downloaded".
8. After 24 hours the buttons are hidden and an "expired" note shows.
9. From a notification with `?focus=h-<id>`, the page jumps to the page that has that record and opens it.

## Flow diagram
```text
History tab
  ├─ [Call History] / [Chat History]
  ├─ filters (status, date, search) → page 1 → list (5 per page)
  │       └─ no rows → "No records match your filters." / "No history yet."
  └─ tap record → details
          ├─ Completed → [Submit Review] → stars + text → saved
          │            → [View Review] (read-only)
          ├─ Completed chat, < 24 h → [View Transcript] / [Download]
          ├─ Completed chat, ≥ 24 h → "Transcript expired..."
          └─ Cancelled / Missed / Not Connected → details + note only
?focus=h-<id> → jump to page → open record
```

## Rules and limits
| Rule | Value |
| --- | --- |
| Page size | 5 records |
| Transcript access | 24 hours after the chat ends (`TRANSCRIPT_MS`) |
| Review | only for Completed records; 1–5 stars required; text optional; cannot be edited |
| Amount charged | rate × prepaid package for Completed; ₹0 otherwise |
| Payment | taken for Completed and Not Connected; none for Cancelled and Missed |
| Remaining time refresh | every 30 s |
| Custom range | From cannot be after To |

Statuses:
| Status label | Meaning (from sample notes) |
| --- | --- |
| Completed | Consultation happened and was charged |
| Cancelled | Cancelled by you before the call/chat started. No charge. |
| Missed | The astrologer did not accept within 30 seconds. You were not charged. |
| Not Connected | Paid, but the call/chat could not start; a refund is shown (e.g. "₹225 refunded to UPI on <date>") |

Details fields: Booking date & time, Actual call/chat start ("Did not start"), Actual call/chat end, Total duration, Rate, Minimum prepaid, Prepaid package, Final amount charged, Payment ("No payment taken"), Status, Refund ("No refund applicable"), Attachments ("None"), Review ("Not applicable" / "Submitted · N / 5" / "Not submitted yet").

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Info/Indicator | History tab intro (in tab config) | Your past Instant Calls and Instant Chats. |
| Placeholder/Helper text | Search | Search astrologer name or consultation ID |
| Info/Indicator | Count line | N record(s) · page X of Y |
| Badge/Status label | Record status | Completed · Cancelled · Missed · Not Connected |
| Empty state | Filters active, no rows | No records match your filters. Clear filters |
| Empty state | No data | No history yet. |
| Info/Indicator | Cancelled note | Cancelled by you before the call started. No charge. / Cancelled by you before the chat started. No charge. |
| Info/Indicator | Missed note | The astrologer did not accept within 30 seconds. You were not charged. |
| Info/Indicator | Not Connected note | The call could not connect after payment. / The chat could not start after payment. |
| Info/Indicator | Transcript open | Transcript available for X h Y min more (24 hours after the chat ends). |
| Warning | Transcript expired | Transcript expired. It can be viewed for 24 hours after the chat ends. This record, its payment details and attachments stay in your history. |
| Info/Indicator | Transcript window | Available for X more. |
| Error | Transcript window, expired | This transcript has expired and can no longer be viewed. |
| Info/Indicator | Transcript lines | Chat started. N min prepaid. · Chat ended. |
| Toast | Download | Transcript downloaded |
| Toast | Review saved | Review submitted |
| Info/Indicator | View review | No written feedback. |
| Info/Indicator | View review | A submitted review can’t be edited or deleted. Contact Help & Support to ask for a change. |
| Placeholder/Helper text | Review form | Written feedback (optional) |

## Links to other flows
- [Instant Call](08-instant-call.md) · [Instant Chat](09-instant-chat.md) · [Activity and Notifications](16-activity-and-notifications.md) · [Help and Support](19-help-and-support.md) · [Wallet](12-wallet.md) · [Index](00-index.md)

## Demo / not connected yet
- All records are sample data in `instantHistoryData.js` (24 records), with times relative to page load.
- New calls and chats finished in the app are NOT added here; they go to Activity only.
- Transcripts are two fixed sample conversations, picked by astrologer id.
- Reviews are saved only in browser localStorage (`ac-instant-reviews-v1`).
- The 24-hour rule is only enforced by hiding buttons in the UI.
- `?focus=` opens the record and its page; there is no separate highlight animation in this component.
