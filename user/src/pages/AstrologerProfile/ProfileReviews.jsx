import React, { useState } from "react";
import { Arrow, Dots, Heading, Ico, Win, useStrip } from "./ProfilePosts";

// Reviews carry no name or photo of the reviewer: a person icon, or the user's own letter on their own reviews.
function Review({ r, me }) {
  return (
    <>
      <span className={"ps-face" + (r.mine ? " me" : "")} aria-hidden="true">{r.mine ? me : <Ico size={24} d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" />}</span>
      <div className="ps-rv">
        <span className="ps-stars" role="img" aria-label={r.n + " out of 5 stars"}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= r.n ? "on" : ""}>★</i>)}</span>
        <p className={r.written ? "" : "none"}>{r.written ? "“" + r.text + "”" : r.text}</p>
      </div>
      <span className="ps-tag">{[r.mine ? "Your review" : null, r.kind, r.when].filter(Boolean).join(" • ")}</span>
    </>
  );
}

export default function ProfileReviews({ reviews, me }) {
  const strip = useStrip(reviews.length);
  const [all, setAll] = useState(false);
  const many = strip.pages > 1;
  return (
    <section aria-labelledby="reviews-heading" className="ap-section">
      <div className="ps-head">
        <Heading id="reviews-heading">Reviews</Heading>
        {reviews.length ? <button type="button" className="ps-all" aria-haspopup="dialog" onClick={() => setAll(true)}>View all reviews<Ico size={16} d="M4 12h15M13 6l6 6-6 6" /></button> : null}
      </div>
      <div className="ps-side">
        <div className="ps-strip ps-reviews" ref={strip.ref} onScroll={strip.onScroll}>
          {reviews.map((r) => <article key={r.key} className="ps-card ps-review"><Review r={r} me={me} /></article>)}
          {reviews.length ? null : <p className="ps-card ps-none">No reviews yet.</p>}
        </div>
        {many ? <div className="ps-foot"><Arrow strip={strip} dir={-1} what="reviews" /><Dots strip={strip} /><Arrow strip={strip} dir={1} what="reviews" /></div> : null}
      </div>
      {all ? <Win title={"Reviews (" + reviews.length + ")"} onClose={() => setAll(false)}><ul className="ps-list">{reviews.map((r) => <li key={r.key} className="ps-review"><Review r={r} me={me} /></li>)}</ul></Win> : null}
    </section>
  );
}
