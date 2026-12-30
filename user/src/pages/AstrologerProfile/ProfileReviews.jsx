import React, { useState } from "react";
import { Arrow, CARD, Dots, Heading, Ico, NONE, ROW_FOOT, ROW_HEAD, SECTION, STRIP, Win, useStrip } from "./ProfilePosts";

const REVIEW = "grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto] gap-[12px] ";

// list: in the window with all reviews, where the text is not cut.
// Reviews carry no name or photo of the reviewer: a person icon, or the user's own letter on their own reviews.
function Review({ r, me, list }) {
  return (
    <>
      <span className={"grid h-[48px] w-[48px] place-items-center rounded-[50%] font-text text-[19px]/[normal] font-semibold normal-nums " + (r.mine ? "bg-[#5a3cc0] text-white" : "bg-[rgba(var(--ln),.16)] text-acc")} aria-hidden="true">{r.mine ? me : <Ico size={24} d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0" />}</span>
      <div>
        <span className="block text-[17px]/[1.2] tracking-[1px]" role="img" aria-label={r.n + " out of 5 stars"}>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={"not-italic " + (i <= r.n ? "text-[#f59f00]" : "text-[rgba(var(--ln),.35)]")}>★</i>)}</span>
        <p className={"m-[5px_0_0] text-[14.5px]/[1.4] " + (list ? "" : "line-clamp-3 ") + (r.written ? "text-ink" : "text-muted italic")}>{r.written ? "“" + r.text + "”" : r.text}</p>
      </div>
      <span className={"col-span-full max-w-full rounded-[999px] bg-[rgba(var(--ln),.14)] px-[12px] py-[5px] text-center text-[12.5px]/[1.35] text-ink " + (list ? "ml-[60px] justify-self-start" : "justify-self-center")}>{[r.mine ? "Your review" : null, r.kind, r.when].filter(Boolean).join(" • ")}</span>
    </>
  );
}

export default function ProfileReviews({ reviews, me }) {
  const strip = useStrip(reviews.length);
  const [all, setAll] = useState(false);
  const many = strip.pages > 1;
  return (
    <section aria-labelledby="reviews-heading" className={SECTION}>
      <div className={ROW_HEAD}>
        <Heading id="reviews-heading">Reviews</Heading>
        {reviews.length ? <button type="button" className="inline-flex min-h-[44px] flex-none items-center gap-[7px] rounded-[999px] border border-solid border-[rgba(var(--ln),.25)] bg-(--surf) px-[16px] py-0 font-text text-[14.5px]/[normal] font-semibold text-acc normal-nums" aria-haspopup="dialog" onClick={() => setAll(true)}>View all reviews<Ico size={16} d="M4 12h15M13 6l6 6-6 6" /></button> : null}
      </div>
      <div className="relative">
        <div className={STRIP + "auto-cols-[calc((100%-48px)/4)] to-1024:auto-cols-[calc((100%-16px)/2)]"} ref={strip.ref} onScroll={strip.onScroll}>
          {reviews.map((r) => <article key={r.key} className={CARD + REVIEW + "px-[14px] pt-[16px] pb-[14px]"}><Review r={r} me={me} /></article>)}
          {reviews.length ? null : <p className={NONE}>No reviews yet.</p>}
        </div>
        {many ? <div className={ROW_FOOT}><Arrow side strip={strip} dir={-1} what="reviews" /><Dots strip={strip} /><Arrow side strip={strip} dir={1} what="reviews" /></div> : null}
      </div>
      {all ? <Win title={"Reviews (" + reviews.length + ")"} onClose={() => setAll(false)}><ul className="m-0 flex list-none flex-col gap-[8px] p-0">{reviews.map((r) => <li key={r.key} className={REVIEW + "border-t border-[rgba(var(--ln),.2)] px-0 py-[14px] first:border-t-0 first:pt-0"}><Review list r={r} me={me} /></li>)}</ul></Win> : null}
    </section>
  );
}
