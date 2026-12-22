# Upload limits for birth certificate and chart files (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli/p1`.
- **Branch:** `user-side`
- **Correction list item:** 6

## 1. The problem

Kundli uploads had no size limit, and the Appointment horoscope upload had no check at all.

## 2. The change

1. Both accept JPG, PNG or PDF up to 5 MB. The limit is shown beside the field.
2. A wrong type or a larger file is refused with an error under the field; a file attached earlier stays.
3. The rule is shared: `DOC_MAX_MB` and `docFileErr` in `kundliData.js`. 5 MB was approved by the user; P-13-03 in the specification is still open.

## 3. Files changed (under `user/src/`)

- `pages/Kundli/kundliData.js`
- `pages/Kundli/Kundli.jsx`
- `pages/Appointment/Appointment.jsx`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Kundli: .txt / 6 MB PDF / PDF of exactly 5 MB | Type error / size error / added |
| Appointment: .png / .gif / 6 MB PDF / small PDF | Attached / type error / size error / attached |
| Phone width (390 px) | No sideways scrolling |

Not tested: dark mode. The Perks "Ask" form upload is not covered by this change.

## Later change: 2 MB in total, on every upload screen (2026-12-23)

**Request (user):** 2 MB for the total of uploaded files, not per file, on all upload sections. This replaces the earlier 5 MB per file (and the 8 MB Remedy, 10 MB reading-dialog limits).

**Rule:** all files added in one place add up to at most 2 MB. A single-file screen is a 2 MB limit. Shared code: `user/src/data/uploadLimits.js` (`totalErr`, `sumBytes`, `usedText`, `limitText`). Screens show "Up to 2 MB in total", most also "x of 2 MB used".

| Screen | Counted across |
| --- | --- |
| Birth Profiles documents (`Kundli.jsx`, `kundliData.js`) | all documents of one profile |
| Appointment horoscope (`Appointment.jsx`) | all members in one booking |
| Text question form (`askEngine.js`) | its 2 images |
| Instant chat session (`InstantSession.jsx`) | all attachments in the session |
| Instant details, Perks Ask (now also checks type), Remedy photo, reading dialog (`AppContext.jsx`, `Dialog.jsx`), Edit Profile photo (both pages) | the one file |
| Help screenshots (`TicketForm.jsx`) | the 3 together |

**Differs from documents:** D-35 says 10 MB per file for Personal Question attachments. Not edited; the team must amend D-35. Phone photos are often over 2 MB and will be refused.

**Tested live (Orca), all with a wrong type, a 2.5 MB file, a valid 1.2 MB file and, where it applies, a second file over the total:** Kundli documents (also remove frees space), Help screenshots, Perks Ask form, Edit Profile photo, Remedy photo proof (a one-day remedy made due today for the test, then restored), text question Personal form (2 images; 1.2 MB accepted, 1.0 MB refused), Appointment horoscope (one member), Instant details document, Instant chat session (image 1.2 MB accepted, 1.0 MB PDF refused, a 0.3 MB PDF accepted). Build passes. File picks were simulated in the page (the upload tool cannot reach hidden inputs).
**Not reachable:** the reading dialog (`app.onRdFile`, `Dialog.jsx`) and the old `pages/EditProfile/EditProfile.jsx` are not opened from any screen; they have the same check but could not be tested.
**Not tested:** Appointment with more than one member, phone width, the older unused `app.onFile`. Sample (seeded) files are counted by their text size. The test left a simulated chat session in the demo data, which I removed.
