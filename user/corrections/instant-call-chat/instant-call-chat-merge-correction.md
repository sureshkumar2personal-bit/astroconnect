# Instant Call and Chat merged into one tab (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/services/call`.
- **Branch:** `user-side`

## 1. The problem

Instant Call and Instant Chat were two separate tabs showing the same astrologers, so the user had to switch tabs to call or chat with the same person.

## 2. The change

1. The tabs are now **Instant Call & Chat** and **History** (the Instant Call and Instant Chat tabs are merged).
2. Every available astrologer row has two buttons, **Call Now** and **Chat Now**. Each starts the same booking flow as before for that service (the details page title still reads Instant Call or Instant Chat).
3. The price line shows both rates: "Call ₹52/min · Chat ₹34/min · min 5 min".
4. A **busy** astrologer row has a small **Call | Chat** switch. Notify me, the waiting-list count and **Join Waiting List** apply to the chosen service. If the user is already on that astrologer's waiting list, the switch starts on that service.
5. The old addresses `/user/services/call` and `/user/services/chat` both open the merged tab, so the links from Home, Services and the booking pages still work. History stays at `/user/services/history`.
6. Tab switches are still history steps, so Back retraces them (see `../navigation/back-button-correction.md`, fifth correction).

## 3. Files changed (all under `user/src/pages/`)

- `InstantList/InstantList.jsx` (tabs, and which service a button starts)
- `Instant/InstantRow.jsx` (two buttons, both rates, busy-row switch)
- `InstantList/InstantList.css` (button layout and the switch)

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Tabs | Instant Call & Chat, History |
| Chat Now → details | Opens "Instant Chat"; Back returns to the list |
| Call Now → details | Opens "Instant Call"; Back returns to the list |
| `/user/services/chat` opened directly | Shows the merged tab (selected) |
| History tab, then Instant Call & Chat tab, then browser back | History |
| Busy row, Call → Chat switch | Text changes from "1 waiting for a call" to "1 waiting for a chat" |
| Busy row on Chat → Join Waiting List | Details page shows "Instant Chat waiting list"; Back returns to the list |

Not tested: phone width, Notify me per service, joining and paying through a waiting list.
