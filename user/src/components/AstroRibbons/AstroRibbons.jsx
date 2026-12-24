import React from "react";
import "./AstroRibbons.css";

// The medal: a wavy seal with two ribbon tails. Its colours come from the ar-<plan> class (AstroRibbons.css).
const SEAL = "M14.0 0.6L14.8 0.9L15.4 1.6L16.0 2.3L16.6 2.7L17.3 2.7L18.2 2.3L19.1 2.1L19.9 2.2L20.5 2.8L20.7 3.8L20.8 4.7L21.1 5.4L21.8 5.7L22.7 5.8L23.7 6.0L24.3 6.5L24.4 7.4L24.2 8.3L23.8 9.2L23.8 9.9L24.2 10.5L24.9 11.1L25.6 11.7L25.9 12.5L25.6 13.3L24.9 13.9L24.2 14.5L23.8 15.1L23.8 15.8L24.2 16.7L24.4 17.6L24.3 18.4L23.7 19.0L22.7 19.2L21.8 19.3L21.1 19.6L20.8 20.3L20.7 21.2L20.5 22.2L19.9 22.8L19.1 22.9L18.2 22.7L17.3 22.3L16.6 22.3L16.0 22.7L15.4 23.4L14.8 24.1L14.0 24.4L13.2 24.1L12.6 23.4L12.0 22.7L11.4 22.3L10.7 22.3L9.8 22.7L8.9 22.9L8.1 22.8L7.5 22.2L7.3 21.2L7.2 20.3L6.9 19.6L6.2 19.3L5.3 19.2L4.3 19.0L3.7 18.5L3.6 17.6L3.8 16.7L4.2 15.8L4.2 15.1L3.8 14.5L3.1 13.9L2.4 13.3L2.1 12.5L2.4 11.7L3.1 11.1L3.8 10.5L4.2 9.9L4.2 9.2L3.8 8.3L3.6 7.4L3.7 6.5L4.3 6.0L5.3 5.8L6.2 5.7L6.9 5.4L7.2 4.7L7.3 3.8L7.5 2.8L8.0 2.2L8.9 2.1L9.8 2.3L10.7 2.7L11.4 2.7L12.0 2.3L12.6 1.6L13.2 0.9Z";
const STAR = "M14.0 7.5L15.2 10.8L18.8 11.0L16.0 13.1L16.9 16.5L14.0 14.6L11.1 16.5L12.0 13.1L9.2 11.0L12.8 10.8Z";
const MEDAL = '<svg class="ar-medal" width="25" height="29" viewBox="0 0 28 32" aria-hidden="true">'
  + '<path class="tail" d="M8 19L4 29.5L8.6 28.6L11.4 32L15 21Z"/><path class="tail" d="M20 19L24 29.5L19.4 28.6L16.6 32L13 21Z"/>'
  + '<path class="seal" d="' + SEAL + '"/><circle class="face" cx="14" cy="12.5" r="8.2"/><path class="star" d="' + STAR + '"/></svg>';

// The medal with its name for screen readers and as a tooltip; HTML text, also used by askEngine.js (Text Questions), which builds its cards as text.
// label: Silver, Gold, Platinum, or Subscribed where no plan is known. Fixed words only, never user text.
const badgeName = (label) => (label === "Subscribed" ? label : label + " plan");
const badgeInner = (label) => '<span class="sr-only">' + badgeName(label) + "</span>" + MEDAL;
const badgeCls = (label) => "ar ar-plan ar-" + label.toLowerCase();
export const planBadgeHtml = (label) => '<span class="' + badgeCls(label) + '" title="' + badgeName(label) + '">' + badgeInner(label) + "</span>";

// Top of an astrologer card, one mark at most: the plan medal at the right for subscribed astrologers,
// otherwise the "Following" ribbon at the left.
// With neither, a hidden marker keeps the same top space (AstroRibbons.css), so cards in a row line up.
export default function AstroRibbons({ tier, following }) {
  if (tier) return <span className={badgeCls(tier)} title={badgeName(tier)} dangerouslySetInnerHTML={{ __html: badgeInner(tier) }} />;
  if (following) return <span className="ar ar-follow"><i>Following</i></span>;
  return <span className="ar" hidden />;
}
