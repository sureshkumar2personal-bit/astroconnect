# Birth Profiles: one locked Myself profile, no duplicate people (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli`.
- **Branch:** `user-side`
- **Correction list items:** 7 and 8

## 1. The problem

A user could save two Myself profiles, change Myself into Family (or the reverse), and save the same person as both Myself and Family.

## 2. The change

1. Only one Myself profile is allowed. While it exists, the form does not offer **Self**, and the Myself tab has no Add button.
2. Editing the Myself profile shows its type as fixed text; it cannot be changed.
3. Saving is blocked when the full name (ignoring capitals and extra spaces) and date of birth match another profile in any tab: "This person is already saved as Myself." (or Family / Others).
4. Myself can still be deleted; **Self** is then offered again.

## 3. File changed

- `user/src/pages/Kundli/Kundli.jsx`

## 4. Test results

Clicks and typing were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Myself tab with a Myself profile | No Add button |
| Edit Myself, change the time, save | Type fixed as "Myself"; saved |
| Add from Family / Others / `/kundli/new` directly | Self not offered |
| Add a copy of Myself (different capitals and spaces), Family or Others | Blocked with the matching message |
| Same name, different date of birth | Saved |
| Edit a Family profile into a copy of Myself | Blocked |
| Delete Myself, then add | Self offered; new Myself saved |

Not tested: phone width, dark mode.

Known gaps: Appointment booking ("save details") and Edit Profile do not check for duplicates. If a copy already exists that way, editing either one is blocked until the name or date differs or the copy is deleted.
