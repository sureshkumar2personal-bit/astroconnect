# Instant Call & Chat: Both choice and availability (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/services/call`.
- **Branch:** `user-side`
- **Correction list item:** 24

## 1. The problem

The merged tab had no "Both" choice and did not show which service each astrologer takes.

## 2. The change

1. **Both / Call / Chat** above the list. Both (default) shows everyone; Call or Chat keeps astrologers who take that service, and busy rows start on that service.
2. Each row shows Call and Chat as available, busy or not available. Buttons, the busy-row switch and prices appear only for services the astrologer takes.
3. The app only knew "online", so sample data was added (`ONLY` in `instantRates.js`): Tarun Verma and Venkatesh Rao call only, Mohan Krishnan chat only.

## 2b. Later change: Both / Call / Chat switch removed (2026-12-22)

The switch from point 1 is removed. The list always shows everyone, the same as "Both". Each row still shows Call and Chat availability and its own Call Now and Chat Now buttons. The small Call / Chat switch inside a busy row stays, because it chooses the waiting list.

**Reason:** the user asked to remove it. People can no longer list only call or only chat astrologers.

## 3. Files changed (under `user/src/`)

- `data/instantRates.js`
- `pages/Instant/InstantRow.jsx`
- `pages/InstantList/InstantList.jsx`
- `pages/InstantList/InstantList.css`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Both / Call / Chat | 9 available, 6 busy / 8, 6 / 8, 5 |
| Call-only and chat-only rows | Only their own button and price |
| Chat Now on a chat-only row | Opens the consultation details page |
| After the switch was removed: list, desktop and 390 px | 9 available, 6 busy; no sideways scrolling |
| After the switch was removed: Call / Chat in a busy row, search, clear | Work |
| Phone width (390 px) | No sideways scrolling |

Not tested: dark mode, waiting list and payment after this change. The astrologer profile page does not use this availability yet.
