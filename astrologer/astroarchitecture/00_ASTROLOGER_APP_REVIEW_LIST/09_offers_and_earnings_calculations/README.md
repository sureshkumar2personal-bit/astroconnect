# Offers and Earnings Calculations

Offers reduce what the User pays. Commission uses the discounted payment, and the same financial figures appear in Offer Performance and Wallet & Earnings. Start with the calculation diagram. The decisions below come from §3.9 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [From original price to net earnings](diagrams/offer-calculation.html) · data flow. Follow the original price and discount into the amount paid, then see how the service rate determines commission and net earnings.
- [Offer performance and Wallet](diagrams/offer-performance.html) · architecture. Read each row left to right to see where offers are configured and tracked, how the figures relate to Wallet, and which items are pending.

## What this covers

- **Original price → amount paid**. Subtract the discount borne by the astrologer (AD-127).
- **Amount paid → commission and net**. Apply the service rate to the amount paid, then subtract the commission to get net earnings (AD-127).
- **Offer Performance → Wallet & Earnings**. The financial figures must agree and revenue and discounts count only once (AD-128).

## Decisions

| ID | Meaning |
|---|---|
| AD-127 | The astrologer bears the discount. Apply the service’s confirmed commission rate to what the User actually pays after the discount. Net astrologer earnings are the amount paid less commission. |
| AD-128 | Track original price or revenue, discount, amount collected, commission, net astrologer earnings, counts of purchased questions, slots or bookings, offer usage and month-wise performance. Keep financial data consistent with Wallet & Earnings and count each revenue and discount amount only once. |

## Illustrative calculation

The review list’s example starts with ₹100 and subtracts a ₹20 discount, so the User pays ₹80. At an **illustrative** 10% commission rate, commission is ₹8 and the astrologer receives ₹72 net. Use the confirmed rate for the actual service (AD-127).

## PENDING DISCUSSION

§4 lists no AP-09 open questions. The diagram marks these related open questions and Platform Admin dependencies.

| ID | Meaning |
|---|---|
| AP-02-30 | The reference proposes different discount selector options. AD-56 remains the confirmed rule while this is open. |
| AP-08-02 | The Text Questions commission rate is undocumented. No rate can be inferred from the illustrative example. |
| AP-08-04 | Whether to show Subscriptions as a service and which actual commission and settlement rules apply remain open. Reference values are placeholders. |
| AP-12-01 | Actual offer and benefit rules, the platform fee calculation used in the reference and the sources of the displayed figures need confirmation. The reference’s sample amounts and fees are illustrative. |
| PA-11 | Platform Admin is a dependency for applying the confirmed rate for each service consistently. |

## Resolved User App references

- X-07 — User App alignment covers separate General and Personal pricing, optional discounts and display of original price, discount percentage and final price (AD-55, AD-56).
- X-20 — User App alignment covers the Instant Call and Instant Chat rules, including the service commission rates referenced in AD-124.

## Glossary

- **Original price** — the service price before any offer discount.
- **Discount** — the reduction in what the User pays, borne by the astrologer.
- **Commission** — the platform’s share, calculated on the amount the User actually pays.
- **Net earnings** — the amount paid after commission is deducted.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
