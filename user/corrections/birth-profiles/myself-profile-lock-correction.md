# Birth Profiles: one locked Myself profile, no duplicate people (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli`.
- **Branch:** `user-side`
- **Correction list items:** 7 and 8

## 1. The problem

A user could save two Myself profiles, change Myself into Family (or the reverse), and save the same person as both Myself and Family.

## 2. The change

1. Only one Myself profile is allowed. While it exists, the form does not offer **Self**, and the Myself tab has no Add button.
2. Editing the Myself profile shows its type as fixed text; it cannot be changed.
3. Saving is blocked when the full name (ignoring capitals, spaces and dots) and date of birth match another profile in any tab: "This person is already saved as Myself." (or Family / Others).
4. Myself can still be deleted; **Self** is then offered again.

### 2b. Later change (2026-12-22)

"priyaraman" could still be saved under Family, because only extra spaces were ignored.

1. Names now match without capitals, spaces and dots.
2. Same name with a different date of birth: the app asks "Is this a different person?" (**Yes, save** / **Go back**). Editing a profile without changing its name or date does not ask.
3. Same name and same date of birth: a **red caution** shows under the fields while typing, both fields turn red, and Save does nothing.
4. Appointment booking no longer saves a person who is already saved. The booking continues as normal.

## 3. Files changed (under `user/src/`)

- `pages/Kundli/Kundli.jsx`
- `pages/Kundli/Kundli.css`
- `data/savedProfiles.js`
- `pages/Appointment/Appointment.jsx`

## 4. Test results

Clicks and typing were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Myself tab with a Myself profile | No Add button |
| Edit Myself, change the time, save | Type fixed as "Myself"; saved |
| Add from Family / Others / `/kundli/new` directly | Self not offered |
| Add a copy of Myself (different capitals and spaces), Family or Others | Blocked with the matching message |
| Same name, different date of birth | Asks first; Go back and Esc keep the form, Yes saves |
| "priyaraman", "PRIYA. RAMAN" under Family; "priyaraman" under Others | Red caution "Priya Raman is already saved as Myself"; Save does nothing |
| Edit only the time of a same-name profile | Saved without asking |
| Edit a name into a match with another date | Asks first |
| Book with "priyaraman" and "save details" ticked | Booked; no copy saved |
| Book two slots: "PRIYA RAMAN" and a new person | Booked; only the new person saved |
| Edit a Family profile into a copy of Myself | Blocked |
| Delete Myself, then add | Self offered; new Myself saved |

The red caution was checked on desktop (light) and phone width (390 px, dark). Not tested: the question window in dark mode.

Known gaps: Edit Profile does not check for duplicates. Appointment booking saves a same-name person with a different date of birth without asking. If a copy already exists that way, editing either one is blocked until the name or date differs or the copy is deleted.
