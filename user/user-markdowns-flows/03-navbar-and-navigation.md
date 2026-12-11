# 3. Navbar and navigation
**Route(s):** all User App routes · **Main code:** `user/src/components/Navbar/Navbar.jsx`, `user/src/components/Navbar/Navbar.css`, `user/src/components/NotifDropdown/NotifDropdown.jsx`, `user/src/App.jsx`, `user/src/components/FocusRow/focusRow.js`, `user/src/context/AppContext.jsx` (`nav`, `toggleTheme`, `toggleNotif`, `bellList`, `goNotifCenter`, `logout`)

## What it is for
The fixed top bar on every User App screen. It moves the user between main areas, switches theme, shows notifications and gives the profile / log out menu.

## Where the user comes from
Always visible after login (it is part of the app shell).

## Screens and sections
- Logo "ASTROCONNECT" → Home.
- Tabs: Home, Explore, Services, Wallet, Profile, More ▾.
- More menu: Activity, Remedy Tracker, My Astrologers, Perks & Benefits.
- Desktop actions: theme button (sun/moon), bell with unread badge, profile circle (first letter of the name).
- Profile menu: "View profile", "Log out".
- ⋮ "Quick actions" menu (smaller screens): "Light theme"/"Dark theme", "Notifications (N)", "Profile", and on phones a "More" group.
- Notification dropdown: title "Notifications" with unread count, ✕ close, up to 5 items, "View All".

## Step-by-step flow
1. Click a tab to go there. Destinations:
   | Tab / item | Goes to |
   | --- | --- |
   | Home | `/` |
   | Explore | `/explore` |
   | Services | `/services` |
   | Wallet | `/wallet` |
   | Profile | `/profile` |
   | More › Activity | `/activity?tab=notifications` |
   | More › Remedy Tracker | `/remedy` |
   | More › My Astrologers | `/follow` |
   | More › Perks & Benefits | `/perks` |
2. Active tab is highlighted. Explore is also active on `/astro`; Services on text, appointment and session screens; Activity on `/answer`. Profile is active on profile-area screens but not while Wallet or a More item is active. "More" is highlighted when one of its items is active.
3. More, profile, ⋮ and bell menus close on an outside click or Escape. Opening the bell closes the profile menu and the other way round.
4. Theme button flips light/dark and saves it in `ac-theme`.
5. Bell opens the dropdown. Clicking an item opens it and marks it read. "View All" → `/activity?tab=notifications`.
6. Profile menu "Log out" removes the session and goes to `/login`.
7. Scrolling: the bar hides when scrolling down by more than 4 px, shows when scrolling up by more than 4 px, and always shows near the top (under 80 px), after a page change, or while any navbar menu is open.
8. Every page change scrolls to the top.
9. `?focus=` highlight: if the URL has `?focus=key1|key2`, the app looks for the first element whose `data-focus` contains a key (keys tried in order), scrolls it to the centre and flashes it for 3.2 s. It retries every 120 ms up to 25 times (~3 s) while the page renders.

## Screen sizes
| Width | Layout |
| --- | --- |
| Over 1100 px (desktop) | One row: logo, tabs, More dropdown, theme, bell, profile circle |
| 721–1100 px (tablet / small laptop) | Tabs move to their own sideways-scrolling row; theme, bell and profile move into the ⋮ menu |
| 720 px and below (phone) | Same as tablet, but "More" is removed from the tab row and shown as an expandable "More" group inside the ⋮ menu |

## Flow diagram
```text
Navbar
 ├─ Logo/Home ─> /
 ├─ Explore ─> /explore    Services ─> /services   Wallet ─> /wallet   Profile ─> /profile
 ├─ More ▾ ─> Activity | Remedy Tracker | My Astrologers | Perks & Benefits
 ├─ Theme ─> light <-> dark (saved)
 ├─ Bell ─> dropdown (5 latest) ─> item opens | View All ─> /activity?tab=notifications
 ├─ Profile circle ─> View profile | Log out ─> /login
 └─ ⋮ (≤1100px) ─> theme | Notifications | Profile | More group (≤720px)
Scroll down ─> bar hides     Scroll up / top / menu open ─> bar shows
URL ?focus=key ─> scroll to row + flash 3.2 s
```

## Rules and limits
- Bell badge shows the unread count, "9+" above 9.
- Dropdown shows the first 5 notifications of the same list as Activity › Notifications.
- Critical notifications show a "Critical" tag.
- Bar hide/show uses no animation if the user prefers reduced motion.

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Badge/Status label | Unread notifications | N (or 9+) |
| Badge/Status label | Critical item in dropdown | Critical |
| Empty state | No notifications | You have no notifications. |
| Placeholder/Helper text | Theme button tooltip | Switch to light mode / Switch to dark mode |
| Placeholder/Helper text | Bell (screen reader) | Notifications, N unread |
| Info/Indicator | ⋮ menu item | Light theme / Dark theme / Notifications (N) |

## Links to other flows
[Login and session](01-login-and-session.md) · [Home](02-home-dashboard.md) · [Explore](04-explore-astrologers.md) · [Wallet](12-wallet.md) · [Perks](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md) · [Remedy tracker](15-remedy-tracker.md) · [Activity and notifications](16-activity-and-notifications.md) · [Profile and settings](18-profile-and-settings.md)

## Demo / not connected yet
- Notifications are sample data plus app events, stored in the browser.
- The "Activity" item in More opens Activity on the Notifications tab (not the All tab).
