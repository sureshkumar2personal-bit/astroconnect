# 03 — Dashboard

| Field | Value |
|-------|-------|
| Application | Platform Admin |
| Version | 0.3 (Draft) |
| Last Updated | 2026-12-01 |
| Status | Draft — updated for confirmed Dashboard implementation scope |
| Review list | [`15-platform-review-list.md`](15-platform-review-list.md) |

---

## 1. Purpose

The Platform Admin home screen: attention-required alerts, platform overview counts, today's KPI glance, today's operations, analytics, and recent activity. All figures in the current implementation are mock/static demonstration data.

Admin Assistants see only the Dashboard sections of their assigned departments ([Assistant Management](04-people-management/assistant-management.md)).

## 2. Shell / header

The whole Platform Admin application — shell (Sidebar + Header) and every page — supports Light and Dark themes (full-app Dark theme approved 2026-12-01).

- **Default theme:** Light.
- **Theme toggle:** in the header; the choice applies to every page.
- **User preference:** persisted locally in browser storage.
- **Sidebar:** main navigation visible; secondary menus expandable/collapsible; complete sidebar can collapse/expand on desktop; existing menu destinations preserved.
- **Header:** AstroConnect logo (when the sidebar is hidden), current date/time in IST, Global Search, Notifications bell with unread count, theme toggle, Admin profile/avatar. The date/time appears only here, once, to the minute.
- **Page title:** each page shows its breadcrumb and title once, in the page heading (the Dashboard title included); the header does not repeat them (approved 2026-12-01).
- **Global Search:** client-side mock search across Users, Astrologers, Assistants, Appointment/service IDs, Transaction IDs, Dispute IDs. Selecting a result navigates to the relevant existing management page/ref.
- **Notifications:** bell with unread count; dropdown shows latest notifications; clicking a notification navigates to its related existing page/ref; **View All** is present but its destination is deferred for a later decision. No dedicated Notifications page/route is created in this scope. Static mock data only.

## 3. Dashboard content order

The Dashboard must follow this exact order:

1. Attention Required
2. Platform Overview
3. Today at a Glance
4. Today's Operations
5. Analytics
6. Recent Activity

## 4. Attention Required

Exactly two groups:

### 4.1 Astrologer Tasks & Deadlines
Show relevant astrologer-related urgent tasks and deadlines.

### 4.2 Platform Tasks & Urgent Issues
Show platform-related urgent tasks and issues.

Priority colours:
- Red: Emergency, Urgent, Overdue.
- Yellow/Amber: Due Today.
- Green: Completed, Resolved.

Display order:
1. Emergency/Urgent
2. Overdue
3. Due Today

Rules:
- Show compact previews and counts.
- Provide View All for the complete list.
- Allow each group to expand and collapse.
- Clicking a task navigates to its corresponding existing management page.
- Avoid large tables and oversized task panels.

**PP-21 confirmed Dashboard display decision:** do not show Due Today or Overdue for Text Questions on the Dashboard. Show only the Pending Text Questions count and a compact preview in the relevant Dashboard area. Do not include Text Questions in the Astrologer deadline alert group. Keep PP-21 open in the review list; this records only the Dashboard display decision and does not change unrelated Text Question business rules.

**PP-01:** Live Sessions remain excluded from the Dashboard.

## 5. Platform Overview

Show exactly three metrics:

1. Total Users
2. Total Astrologers
3. Total Assistants

For each metric:
- Display the total prominently.
- Display the online count underneath.
- Use a small green online indicator.

Keep the cards compact and consistent.

## 6. Today at a Glance

Show exactly five metrics:

1. **New Users Today** — number of users registered today.
2. **New Astrologers Today** — number of astrologers registered today.
3. **Today's Services** — show New and Completed counts.
4. **Active Consultations** — show Active Calls and Active Chats separately.
5. **Today's Revenue** — show Platform Commission only.

Revenue rules:
- Do not include user payments, astrologer earnings, or wallet top-ups.
- Compare today's platform commission with the previous day's platform commission.
- Calculate the percentage change correctly.
- If previous-day revenue is zero or unavailable, display **"No comparison available"**.
- Never divide by zero or display Infinity/NaN.
- Do not show a misleading percentage.

## 7. Today's Operations

Show exactly four sections:

1. Appointments Today
2. Questions Pending
3. Instant Calls & Chats
4. Today's Cancellations

Layout:
- Compact 2×2 layout on suitable desktop screens.
- Responsive stacked layout on smaller screens.
- Display total counts, relevant status summaries, and small previews.
- Provide View All where appropriate.
- Allow users to expand details within the same Dashboard section and collapse them again.
- Do not force navigation just to view a small preview.
- Navigate to the relevant management page only when the user intentionally opens the full list or record.

Keep these sections compact. Avoid oversized cards and long lists.

## 8. Analytics

Provide these date filters:

- Today
- Last 7 Days
- Last 30 Days
- This Month
- Custom Date Range

The selected period must update the three charts only. It must not change Today at a Glance, Today's Operations, or the Platform Commission breakdown.

### Chart 1: Service Distribution – Pie Chart
Show Text Questions, Appointments, Instant Calls, Instant Chats. Display both percentage and actual count.

### Chart 2: Service Performance – Bar Chart
Show New versus Completed counts for each service.

### Chart 3: Growth Analytics – Line Chart
Show User registrations and Astrologer registrations over time using separate lines and legends.

### Platform Commission Breakdown
- Provide a compact service-wise commission breakdown with actual amounts.
- Position it beside/below Today's Revenue or in the Analytics area, whichever fits the existing layout best.
- Do not create a fourth chart.
- Analytics date filters must not change this commission breakdown if it represents today's revenue.

All charts must support clear labels/legends, readable values/tooltips, correct data representation, empty/unavailable states, and both Light/Dark themes.

## 9. Recent Activity

Display the latest 6–8 platform events.

Relevant event types include: User registration, Astrologer registration, Appointment booking, Instant Call completion, Instant Chat completion, Wallet transaction, Payout update, Cancellation, Dispute update.

Each entry should include: Time, Short description, Relevant ID where applicable, Category, Meaningful icon.

Requirements:
- Use a compact timeline or list.
- Include View All linking to the existing `/recent-activity` route.
- Do not add category filters to the Dashboard. Preserve any existing filters on the separate activity page.

## 10. Refresh and time handling

- Display current date/time in IST in the header.
- Use the IST calendar day for all Today metrics.
- Show a Last Updated timestamp.
- Provide manual refresh.
- Implement automatic refresh every 60 seconds using a configurable code constant (`DASHBOARD_AUTO_REFRESH_MS`).
- Use mock data only.
- Prevent overlapping refresh operations.
- Clean up the refresh interval when the relevant component unmounts.
- Analytics date filters must not affect Today metrics or Today's Operations.

## 11. UI states and consistency

Handle: Loading, Empty data, No notifications, No urgent tasks, No recent activity, Error/loading failure, Unavailable metrics.

Rules:
- Do not leave unexplained blank cards or show misleading zero values when data is unavailable.
- Keep counts, totals, percentages, revenue, and chart values consistent.
- Do not expose internal policy notes, unresolved development labels, or implementation comments in the user-facing UI.

## 12. Excluded from this Dashboard scope

- Backend/API/database implementation.
- Real authentication or live data integration.
- Dedicated Notifications page/route.
- Live Sessions (PP-01).
- Changes to User App or Astrologer App.
- New business rules not confirmed in this scope.

## 13. Pending Discussion – Not Finalized

| ID | Item |
|----|------|
| PP-01 | Live Sessions module (future; excluded from Dashboard) |
| PP-21 | Meaning of "Due today" / "Overdue" for Text Questions given the approved 30-day automatic cancellation and refund. Confirmed Dashboard display decision recorded above; business-rule meaning remains open. |

## 14. Change History

| Version | Date | Change |
|---------|------|--------|
| 0.1 | 2026-11-25 | Initial draft from owner-finalized Dashboard requirements. PP-21 recorded for Text Question deadlines. |
| 0.2 | 2026-11-29 | Updated to confirmed Dashboard implementation scope: exact section order, 3/5/4 metric structure, analytics pie/bar/line + commission breakdown rules, refresh/IST behavior, Light/Dark shell, search/notifications behavior, and PP-21 display-only decision (PP-21 remains open). |
| 0.3 | 2026-12-01 | §2 aligned with the approved Stage 1 shared UI corrections: Dark theme extended to every Platform Admin page; theme toggle listed in the header; the header shows the IST date/time once (to the minute) and no longer repeats the page title, which appears once in each page's heading and breadcrumb. No other Dashboard rule changed. |
