# Astrologer profile: three dots menu with Share, Report and Block (User App)

- **Status:** Done (2026-12-24)
- **Branch:** `user-side`
- **Decisions (user, 2026-12-24):** D-52 (share and report), D-53 (block); blocking is allowed with an active plan, without an automatic refund.

## 1. The problem

"Share or report" only opened a window with a disabled button. There was no way to block an astrologer, and every profile had the same address, so a link could not open the right one.

## 2. The change

1. A ⋮ button beside Save opens Share profile, Report astrologer and Block astrologer.
2. **Share:** Copy link, WhatsApp, Email, and More on phones. Each profile has its own address (`/user/astro?id=2`). An unknown id goes to Explore with a message.
3. **Report:** a reason and details; details are needed only for "Other". It creates a ticket in Help & Support.
4. **Block:** asks first and warns about paid services. The astrologer leaves the lists, the follow is removed, and a waiting list place is given up. The profile then shows Unblock.
5. Profile → Privacy → Blocked accounts uses the same list, and it is now saved.

## 3. Files changed (`user/src/`)

- `pages/AstrologerProfile/ProfileMenu.jsx` (new), `AstrologerProfile.jsx`, `AstrologerProfile.css`
- `data/blockStore.js` (new), `context/AppContext.jsx`, `components/Dialog/Dialog.jsx` (old window removed)
- `pages/Profile/Privacy.jsx`, `profileData.js`
- `pages/Appointment/Appointment.jsx`, `pages/Home/Home.jsx`, `pages/Home/homeData.js`

## 4. Test results

Tested on a separate copy of the demo data: `npm run build` passed; address, menu, copy, report and its ticket, block, unblock, unknown id; an ongoing chat with a blocked astrologer stays open; 390 px without sideways scroll; light on desktop, dark on phone. Not tested: sending by WhatsApp or email, the phone's own share list, giving up a waiting list place, a screen reader.

## 5. Appointments and Home updates

A blocked astrologer is not in the Book an Appointment list, "Book again" is hidden for them, and a booking link does not select them. Appointments already booked stay in My Appointments. Their posts are not in Astrology Updates on Home; a plan or paid question still shows there.
