# Text Questions uses the app's astrologers and subscriptions

**Date:** 2026-12-26

## Problem
Ask New showed three subscribed astrologers while My Astrologers showed two. Text Questions had its own six sample astrologers and its own list of subscriptions.

## What changed
- Ask New shows the app's real astrologers. The user's subscribed ones come first, with their real plan medal (Silver, Gold or Platinum).
- The other cards say "From ₹199/month". Subscribe opens the app's normal plan window; the card, benefit slots and My Astrologers update at once.
- Astrologers who are blocked, in Do Not Disturb or suspended for text questions are hidden in Ask New, with their campaigns. Questions and slots the user already has stay.
- My Questions, Purchased Slots and campaigns show the same names. Slots and questions saved earlier under a sample name now show the matching astrologer.
- The medal or price has its own line above the name, so the text no longer overlaps.

| Old sample name | Astrologer now |
| --- | --- |
| Raghavan Iyer | Meenakshi Iyer |
| Meera Krishnan | Arvind Nair |
| Vikram Sharma | Pranav Kulkarni |
| Lakshmi Narayanan | Vasanthi Raghavan |
| Sanjana Rao | Deepa Nambiar |
| Arvind Desai | Harish Gowda |

## Files
- `src/pages/TextQuestion/askEngine.js`
- `src/pages/TextQuestion/TextQuestion.jsx`
- `src/pages/TextQuestion/AskAstrologer.css`
- `src/context/AppContext.jsx`

## Checked
Live in the browser on a copy of the data: same subscribed astrologers on both pages, subscribing, buying a slot with Wallet, opening from a link, old saved slots, a blocked astrologer, light and dark at 390 px.

Not tested: Do Not Disturb and suspended astrologers, tablets, screen readers.
