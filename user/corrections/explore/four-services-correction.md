# Explore cards show all four services

**Date:** 2026-12-31
**Item:** US-28 (new)
**Request:** the app offers four services, so why only two here? One line with icons and names, small, no big buttons, with the price.

## What changed

- Each Explore card has one line: **Text, Appt, Call, Chat**, with a small icon, the name and the price. It replaces the two big Call and Chat buttons.
- **Text and Appt** open this astrologer's own page. Without a subscription, the Subscribe window opens first.
- **Call and Chat** start a request, as before. They are grey with "Busy" or "Offline" when the astrologer can't take one; Text and Appt still work then.
- A service that the astrologer does not offer is grey with "–".
- "+" after a price means "from".
- The profile page uses the same prices and links, and looks the same as before.

**Files:** `Explore.jsx`, `AppContext.jsx`

## Tested

Headless Firefox, all 19 cards at 1280, 1000, 660, 390 and 320 px, light and dark: nothing overlaps, no sideways scroll. Clicked: all four services on a subscribed astrologer; Text, Appt and Call without a subscription; subscribing and then Appt. The build passes.

**Not tested:** Chrome, Safari, a real phone and a screen reader.

## Open

- The Text price is ₹129+ on every card and profile, but the Text Questions page has higher prices for some astrologers (for example ₹199 for Meenakshi Iyer and ₹249 for Arvind Nair). This was already so on the profile.
- Home and the other cards still show only Call and Chat.
