import React from "react";
import "./AstroRibbons.css";

// Corner ribbon on an astrologer card, top left, one at most: the plan (Silver, Gold, Platinum), otherwise "Following".
// With neither, a hidden marker keeps the same top space (AstroRibbons.css), so cards in a row line up.
// Text Questions builds its cards as HTML text, so askEngine.js writes the same "ar" markup itself.
export default function AstroRibbons({ tier, following }) {
  if (tier) return <span className={"ar ar-plan ar-" + tier.toLowerCase()}><i>{tier}<span className="sr-only"> plan</span></i></span>;
  if (following) return <span className="ar ar-follow"><i>Following</i></span>;
  return <span className="ar" hidden />;
}
