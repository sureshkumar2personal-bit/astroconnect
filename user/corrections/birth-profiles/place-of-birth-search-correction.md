# Place of birth: search and enter any place (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/kundli/new`.
- **Branch:** `user-side`

## 1. The problem
Place of birth was a dropdown with only 6 places, so most users could not enter their birth place.

## 2. The change
1. The field is now a **search box**. Typing "ko" lists matching Indian cities (about 190 cities with their state, for example "Kochi, Kerala, India"). Picking one fills the field.
2. If the place is not in the list, the last suggestion is **Use "…" as typed**, and any text the user typed is accepted as it is.
3. The place is now required: "Enter the place of birth."
4. A profile now stores the place **text**. The demo profiles (which stored a number) are converted on read, so they look the same.
5. The Kundli view, the Perks "Ask" form and the Appointment form read the new text. The Appointment place suggestions use the same city list, and "save these details as a profile" now accepts any place text.
6. The list is India only (decided with the user). It is a bundled list, with no outside service.

## 3. Files changed (all under `user/src/`)
- `pages/Kundli/Kundli.jsx` (search box, required check)
- `pages/Kundli/kundliData.js` (city list, place text helper)
- `pages/Kundli/Kundli.css` (suggestion list)
- `data/savedProfiles.js` (place text helpers)
- `pages/Appointment/Appointment.jsx` (suggestions and the save check only)

## 4. Test results
| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Type "ko" | Kochi, Kozhikode, Kollam, Kottayam, Kolhapur, Kota, plus "Use “ko” as typed" |
| Type an unknown place | Only "Use “…” as typed" |
| Pick Kochi | Field shows "Kochi, Kerala, India", list closes |
| Save with empty place | "Enter the place of birth." |
| Save "Zzyzx Springs, Nevada" | Saved; list shows it; Kundli view shows it as Birth place; Edit shows it again |
| Demo profile Priya | Birth place still "Chennai, Tamil Nadu, India" |

The test profile was deleted. Not tested live: the Appointment form (build and code only), the Perks "Ask" form, phone width, keyboard arrow-key selection of suggestions (mouse only).
