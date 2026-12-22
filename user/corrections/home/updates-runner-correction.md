# Updates runner: showcase only (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 21
- **Decision (user, 2026-12-22):** keep the runner, as a showcase with general messages only.

## 1. The problem

The moving "Updates" bar on Home had 11 messages. Seven were personal and mostly repeated the bell and Needs Your Attention. Every message could be clicked, but the question messages only opened the general My Activity page. A full round took about two minutes.

## 2. The change

1. Nothing in the runner can be clicked.
2. It shows general messages only: offers, live now, live today and the astrology tip. Offers and live sessions disappear when they end.
3. A full round takes 11 seconds per message, about 44 seconds now.
4. It still pauses on hover, touch or keyboard focus.

**Reason:** moving text is hard to tap, and personal updates already have their own places.

## 3. Files changed (`user/src/`)

- `pages/Home/Home.jsx`, `Home.css`, `homeData.js`
- `context/AppContext.jsx` (the unused personal messages removed)

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Messages, desktop and 390 px | 4: two offers, one live session, one tip |
| Click every message | Stays on Home; nothing is marked as read |
| Movement and pause on focus | Works; 44 seconds |
| Needs Your Attention | Still shown |
| 390 px | No sideways scroll |

Not tested: pause by touch on a real phone, the "Live today" message, the moment an offer ends.
