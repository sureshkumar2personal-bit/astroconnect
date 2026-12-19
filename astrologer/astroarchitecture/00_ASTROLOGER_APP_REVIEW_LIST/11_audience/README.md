# Audience

Audience is one customer list with views for All Users, Followers and Subscribers. Start with the page map, then follow the workflow for opening a customer profile and requesting a block when needed. The decisions below come from §3.11 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Audience page and links](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows mark pending items.
- [Browse a customer and request a block](diagrams/browse-and-block.html) · workflow. Follow View Profile, then either close the panel or request a block through Help & Support.

## What this covers

- **All Users, Followers and Subscribers** are views of the same list. Subscribers includes active and expired users, and the summary breaks down active subscribers by tier (AD-135, AD-185).
- **Search and filters** cover name or User ID, subscription status, follow status and Customer since. Sort by recent activity, name or Customer since (AD-185).
- **View Profile** opens a desktop side panel or a full-screen phone sheet. Closing it preserves the tab, search, filters and page (AD-185).
- **Block requests** go through Help & Support to Platform Admin for review (AD-185, AD-161).

## Decisions

| ID | Meaning |
|---|---|
| AD-135 | Audience uses one customer list with All Users, Followers and Subscribers views. Followers and Subscribers are not separate lists. |
| AD-136 | A customer card may show the name, User ID, follow and subscription status, relevant dates and View Profile. |
| AD-137 | Search, sort and filter the list. Open the exact User Profile for the customer and preserve the previous search and filters on return. Sample counts are illustrative. |
| AD-185 | Audience shows summary counts and filters, a paged customer list, and an exact customer profile in a side panel or full-screen phone sheet. Closing the profile preserves the list view. The profile shows subscription and activity history and block-request context. |

## PENDING DISCUSSION

§4 lists no AP-11 open questions. These related items are marked separately in the diagrams.

| ID | Meaning |
|---|---|
| AP-GL-02 | The register does not show under which of the five main tabs Audience is placed. |
| PA-09 | The request goes to Platform Admin for review under AD-161. The Platform Admin documentation for this dependency is pending. |
| X-14 | Subscription price, duration options, detailed renewal rules and cancellation or refund rules remain open in the User App alignment. |

## Resolved User App references

- X-09 — Following is free. Subscribing is paid and automatically follows.
- X-22 — User-side Live Sessions and posts are aligned. That cross-app item does not assign a destination in the Audience page.

## Glossary

- **Follower** — a user who follows the astrologer for free (X-09).
- **Subscriber** — a user with a paid subscription relationship. Subscribing automatically follows the astrologer (X-09).
- **Subscription tiers** — Silver, Gold and Platinum are named in AD-72.
- **Customer since** — a date-range filter for the customer relationship (AD-185).
- **Block request** — a request for Platform Admin to review a proposed block (AD-161).
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
