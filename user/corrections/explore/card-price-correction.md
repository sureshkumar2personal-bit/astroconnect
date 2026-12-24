# Astrologer cards: price per minute, and services not taken (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, reported by the user)

## 1. The problem

1. Explore showed "₹275 / 5 min call · ₹180 chat" and Home a price "/5 min", while the profile, Following and Instant pages show the price per minute. The amounts agreed but looked different.
2. Three astrologers take only one service (Tarun Verma and Venkatesh Rao calls, Mohan Krishnan chat), but Explore showed a price and an active button for both.

## 2. The change

1. Explore and Home cards show "Call ₹55/min · Chat ₹36/min". The 5-minute minimum stays on the card.
2. A service the astrologer does not take shows "–", and its button is greyed out with "Not available", like the Instant page.

Prices and the prepaid minimum (D-45) are not changed.

Files (`user/src/`): `pages/Explore/Explore.jsx`, `Explore.css`, `pages/Home/Home.jsx`, `Home.css`.

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All 19 Explore cards | Price per minute on each; "–" and a greyed-out button only for the three astrologers above |
| Greyed-out button pressed | Nothing opens |
| Chat Now on Arvind Nair | Opens the consultation details page for Instant Chat |
| Home cards | Same prices as Explore |
| Explore in light and dark; Explore and Home at 390 px | Readable; no sideways scroll, no cut text |

Not tested: tablet width, screen reader. The greyed-out button on Home uses the same rule but was not seen: the three astrologers Home shows in the sample data take both services.

## 4. Later change: "min 5 min" removed from the cards (2026-12-23)

The user asked to remove "Prepaid minimum 5 min" on Explore cards and "min 5 min" on Home cards. It is removed from My Astrologers cards too, so they match. The rule (D-45) is unchanged and still shows on the astrologer profile and the payment page (Instant Call & Chat: see section 7).

Files (`user/src/pages/`): `Explore/Explore.jsx`, `Explore.css`, `Home/Home.jsx`, `Following/Following.jsx`.

Tested: build passes; the text is gone from the three pages at 1280 px and 390 px, and still on Instant Call & Chat and the profile. The payment page was not opened in this test.

## 5. Later change: Home prices above their own buttons (2026-12-23)

On Home cards the call price is centred above Call and the chat price above Chat, without the "·" between them. Home only: on Explore, View Profile shares the price line; the other cards do not have Call and Chat side by side.

Files (`user/src/pages/Home/`): `Home.jsx`, `Home.css`.

Tested: build passes; each price is centred on its button on all 3 cards at 1280 px and 390 px; looked at in light and dark at desktop size. Not seen: a service the astrologer does not take, because the three sample astrologers on Home take both. Not tested: tablet width.

## 6. Later change: prices inside the buttons (2026-12-23)

This replaces section 5 and the price line of section 2. On Home and Explore the buttons read "Call ₹55/min" and "Chat ₹36/min"; the separate price line is removed. A service the astrologer does not take is greyed out with "Not available". On Explore, View Profile is beside the languages. Offline astrologers have no buttons, so their card keeps the prices as text.

Files (`user/src/pages/`): `Explore/Explore.jsx`, `Explore.css`, `Home/Home.jsx`, `Home.css`.

| Test | Result |
| --- | --- |
| Button size before and after | Same: Home 162 x 40 px (143 x 40 at 390 px), Explore 173.7 x 46 px (160 x 46 at 390 px) |
| All 6 Home and 30 Explore buttons | Right price, one line, nothing cut, no sideways scroll |
| Call button; View Profile on Explore | Open the details page and the profile |
| Card height | Home 196 to 164 px; most Explore cards 264 to 225 px |
| `npm run build` | Passed |

Home was looked at in light and dark, Explore in light. Not tested: tablet width, screen reader; a greyed-out button on Home (its three sample astrologers take both services).

## 7. Later change: "min 5 min" removed from Instant Call & Chat (2026-12-23)

The text is removed from all 15 cards. The payment page still says "Prepaid package minimum 5 min" (opened in this test). Files: `Instant/InstantRow.jsx`, `InstantList/InstantList.css`.

Tested: build passes; 1045 px and 390 px, no sideways scroll; a call request reaches the payment page. Not tested: tablet width.

## 8. Later change: prices inside the Instant Call & Chat buttons (2026-12-23)

The buttons read "Call ₹52/min" and "Chat ₹34/min", and the price line is removed. A busy astrologer's button keeps the price with "Busy" under it; a service not taken says "Not available" with no price. The text is 14 px (was 16) and the width is fixed, so the button size does not change.

Files: `Instant/InstantRow.jsx`, `InstantList/InstantList.css`.

Tested: build passes; all 30 buttons are 109.5 x 42 px (104.8 x 42 at 390 px), the same as before, with nothing cut; prices right on all 15 cards; Chat opens the details page for Instant Chat; light and dark at desktop, light at 390 px. A three-digit price ("Chat ₹100/min", put in by the test) fits too. Not tested: tablet width, screen reader.

## 9. Update (2026-12-24): busy astrologers

**Reason:** a busy astrologer cannot take another call or chat, but on Explore the buttons still worked. The user filled in the details, waited 30 seconds and read "did not respond".

1. On Explore, Call and Chat are greyed out with the price and "Busy", as on Instant Call & Chat and the profile.
2. If the astrologer becomes busy while the user fills in the details, the request page says "... is busy" at once (D-44), with "Choose another astrologer" and "Try again". Nothing is charged.
3. Offline astrologers stay as they are: prices as text, no buttons.

Files (`user/src/`): `pages/Explore/Explore.jsx`, `pages/Instant/InstantRequest.jsx`.

Tested on a separate copy of the demo data: all 19 Explore cards; a tap on a busy button does nothing; a request to a busy astrologer (started by a script, because the button is off) and Try again; a normal request is still accepted; desktop and 390 px. `npm run build` passed.
