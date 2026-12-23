# Selected option and Perks labels in light mode (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change)

## 1. The problem

In light mode the selected option could not be seen, for example "Gold · ₹449" in the Subscribe popup: white text on a white button. A light mode rule painted every option button white, also the selected one.

Same problem: Perks subscription history filter, Remedies source filter, Session astrologer and package, "Liked" on posts, and the stars in the shared rating popup.

On Perks, four more texts were hard to read: "Manage Plan", offer labels ("Popular"), "Active" on the plan card, and "Expired" / "Cancelled".

## 2. The change

1. The selected option is purple with white text in light mode, also on hover.
2. Perks in light mode: bright gold behind dark text, light green "Active" on the dark plan card, stronger red for "Expired" and "Cancelled".

Every new rule applies to light mode only. Button sizes are unchanged.

## 3. Files

`user/src/styles/global.css`, `user/src/pages/Perks/Perks.css`

## 4. Tested

Build passes. Subscribe popup, liked post, Remedies, Session and all Perks tabs at 1280 px and 390 px in light mode; plan, offer, Wallet, instant booking and dispute screens at 1280 px in light mode.

Not tested: the stars in the shared rating popup (no button to it was found in the demo; it uses the same option button), tablet width.

## 5. Known limit

The confirm buttons "Cancel plan" and "Turn off AutoPay" show pale red text on purple in light mode. Not changed yet.
