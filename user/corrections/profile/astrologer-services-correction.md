# Astrologer profile: services, prices and navigation (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, asked by the user)

## 1. The problem

On an astrologer's profile, Text Question opened My Questions and Appointment opened My Appointments, not that astrologer. No prices were shown on the service cards.

## 2. The change

| Service | Price | Button |
| --- | --- | --- |
| Text Question | From ₹129 (lowest) | **Ask Now**: Ask New with this astrologer selected |
| Appointment | From ₹199 (lowest) | **Book Now**: this astrologer's date and time |
| Instant Call, Instant Chat | The astrologer's own rate per minute | **Call Now**, **Chat Now**: this astrologer's consultation details |

1. Text Questions and Appointments are only for subscribed astrologers. When not subscribed, the button says **Subscribe to access** and opens the Subscribe window; after paying, it becomes Ask Now or Book Now.
2. The Instant Call and Instant Chat packages section is removed. Live sessions uses the full width.
3. Call Now and Chat Now are greyed out as Busy, Offline or Not available. Appointment is greyed out as Not available for the 14 astrologers with no booking times in the sample data.
4. Text Question prices are the app's sample "Open Question" prices: ₹129 General, ₹179 Personal (the user's choice).

## 3. Files (under `user/src/`)

- `pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`
- `context/AppContext.jsx`
- `pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`
- `pages/Appointment/Appointment.jsx`
- `components/AstroAvatar/AstroAvatar.jsx` (shares the astrologer photos with Text Questions)

## 4. Test results (demo data restored)

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Subscribed, not subscribed, busy, offline, call only | Right price and button |
| Ask Now, Book Now, Call Now, Chat Now | Open this astrologer |
| Back from Ask Now and Book Now | Returns to the profile |
| Subscribe with a double tap | Charged once; the button changes to Ask Now / Book Now |
| Buy a slot, send the question, reload | ₹129 charged once; slot Used; question in My Questions |
| Low Wallet balance | Recharge, then back to the same payment |
| 390 px; dark mode | No sideways scroll; readable |

Not tested: tablet width, screen reader.

## 5. Known limit

An astrologer opened from a profile is selected in Ask New for that visit only; the normal Ask New list still shows its own six sample astrologers.

## Later change: cleaner rating line on the profile (2026-12-23)

**Question (user):** are the rating, the count and the "Published reviews only" label needed below the name?

**Decision:** keep the rating and the count; remove the label, because it explains an internal rule. D-49 is unchanged: hidden reviews are still not shown or counted.

**Change:** the line reads "5.0 (2 reviews)" with one gold star (there were two). "2 published reviews" is now "2 reviews". The second "Not subscribed" and the second "Share or report" in the same card are removed; both stay at the top.

**Files:** `user/src/pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`.

**Tested (Orca):** build passes; five profiles (subscribed and not, 1 to 7 reviews) at 1280 px and 390 px, no sideways scroll; Subscription terms opens; light and dark at desktop, light at 390 px. Not tested: a profile with no reviews ("No reviews yet", without a star), tablet width, screen reader.

## Later change: "Subscription terms" removed from the profile (2026-12-23)

**Question (user):** what is inside Subscription terms?

**Found:** only four headings (Price, Duration, Renewal, Cancellation & refund) with no details, and one sentence. These rules are on hold (P-14-02 to P-14-05).

**Decision:** remove the link and the popup. When the rules are decided, show them in the subscribe step, before payment.

**Files:** `user/src/pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`, `user/src/components/Dialog/Dialog.jsx`, `user/src/context/AppContext.jsx`.

**Tested (Orca):** build passes; five profiles at 1280 px and 390 px show the rating line without the link, no sideways scroll; the "Share or report" popup still opens and closes. Not tested: tablet width, screen reader.
