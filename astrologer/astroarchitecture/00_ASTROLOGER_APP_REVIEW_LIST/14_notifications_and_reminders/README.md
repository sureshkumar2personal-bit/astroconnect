# Notifications and Reminders

The Activity & Notification Centre is the in-app place for alerts about customers, work, earnings, security and platform updates. These diagrams use §3.14 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in that file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Activity & Notification Centre](diagrams/architecture.html) · architecture. Read the rows from left to right. Solid arrows show confirmed relationships. A separate dashed arrow marks each open item. Select a box to see the event list and the source decision.
- [Read and Unread notifications](diagrams/notification-states.html) · lifecycle. AD-149 names both states and the unread count. It leaves the exact mark-as-read trigger unspecified.
- [Opening notifications and changing preferences](diagrams/notification-actions.html) · workflow. The first lane follows the bell to a related record. The second lane follows Settings to optional alert preferences.

## What this covers

| Category (AD-148) | Events |
|---|---|
| New Activity and Customer Updates | New follower, subscriber, subscription or renewal, expired or cancelled subscription, and new user interaction. |
| Text Questions | New question, question accepted or opened, answer pending reminder, answer submitted or completed, new dispute or clarification request, and dispute response required. |
| Appointments | New booking, confirmation, upcoming reminder, cancellation or rescheduling, completion, and missed appointment. |
| Instant Call and Chat | New request, acceptance, decline, expiry, consultation started or completed, package expiry or extension reminder, and technical disconnection or reconnection. |
| Content | Post published, scheduled post reminder, delivery success or missed, new likes or comments, and subscriber content updates. |
| Live | Live scheduled, reminders, started, and ended or interrupted. |
| Wallet and Earnings | New earnings, commission or offer discount details, settlement released, and withdrawal requested, processing, paid or failed. Monthly statement available. |
| Account and Security | New login or device, password change, email or mobile change, profile update, KYC submitted, approved or rejected, bank account or UPI added or changed, and important security alerts. |
| Platform and Support | Admin announcements, ticket updates, Platform replies, ticket resolved or closed, and policy or app updates. |

The bell opens the Centre (AD-66), and My Work has the bell (AD-75). A notification opens the exact related detail page (AD-149). For example, an appointment notification opens that appointment's details over Appointment Schedule (AD-187). AD-68, AD-100 and AD-118 give the dispute, appointment and Live reminder rules shown in the Architecture cards.

## Decisions

| ID | Meaning |
|---|---|
| AD-148 | The Centre covers nine categories, from customer activity to platform and support updates. |
| AD-149 | Show Read/Unread, date and time, filters, history and unread count. Open the exact related record, push important alerts, clearly identify security alerts and avoid duplicate notifications for one event. |
| AD-150 | Settings has On/Off preferences by category and event. Important security alerts are mandatory. |
| AD-151 | Availability controls whether new work can be accepted. Preferences control receipt of optional alerts. Changing one leaves the other in place. |

X-09 aligns follower activity. X-10 aligns campaign expiry notices sent to Users. The User App's full notification event list remains open under P-15-03.

## Pending discussion

The AP-14 section lists no open questions. The dashed links show related Platform Admin dependencies and the open User App item.

| ID | Meaning |
|---|---|
| PA-02 | Platform Admin investigation and warnings for confirmed astrologer fault in early-termination complaints. Platform Admin documentation is pending. |
| PA-03 | Platform Admin moderation. A notice gives the reason when a review or reply is hidden or removed. Platform Admin documentation is pending. |
| PA-04 | Platform Admin identity, KYC and certificate verification and selected profile approvals. Platform Admin documentation is pending. |
| PA-05 | Platform Admin payout-account verification, withdrawals and settlement runs. Platform Admin documentation is pending. |
| PA-06 | Platform Admin appointment technical-failure review and repeated no-show monitoring and warnings. Platform Admin documentation is pending. |
| PA-10 | Platform Admin support tickets, replies, announcements and policy or app updates. Platform Admin documentation is pending. |
| P-15-03 | The full User App notification event list is open, as recorded in X-10. |

## Glossary

- **Activity & Notification Centre** — the in-app view for alerts, history and unread count.
- **Push notification** — a notification channel used for important alerts (AD-149).
- **Exact related record** — the specific appointment, question or other item associated with a notification.
- **Service Availability** — determines whether the astrologer accepts new work.
- **Notification Preferences** — determines whether the astrologer receives optional alerts.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing documentation.
