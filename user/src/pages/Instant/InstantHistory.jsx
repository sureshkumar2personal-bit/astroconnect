import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { ASTRO } from "../../data/mockData";
import { HISTORY, sharedHistory, transcriptOf, transcriptLeft, useInstantReviews, submitInstantReview } from "./instantHistoryData";
import { MIN_PREPAID } from "../../data/instantRates";
import { inr } from "./instantUtils";
import { focusKeys, focusIndex } from "../../components/FocusRow/focusRow";
import "./InstantHistory.css";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fDate = (t) => { const d = new Date(t); return d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
const fTime = (t) => { const d = new Date(t); const h = d.getHours(); return ((h % 12) || 12) + ":" + String(d.getMinutes()).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM"); };
const left = (ms) => { const m = Math.ceil(ms / 60000), h = Math.floor(m / 60); return h ? h + " h " + (m % 60) + " min" : m + " min"; };
const sod = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const DAY = 86400000;
const STATUSES = ["All", "Completed", "Cancelled", "Missed", "Not Connected"];
const DATES = [["all", "All time"], ["today", "Today"], ["yesterday", "Yesterday"], ["7", "Last 7 Days"], ["30", "Last 30 Days"], ["custom", "Custom Range"]];
const STCLS = { Completed: "ok", Cancelled: "nt", Missed: "wn", "Not Connected": "bd" };
const nameOf = (id) => (ASTRO[id] || { name: "Astrologer" }).name;

function Stars({ value, onPick }) {
  return (
    <div className="ih-stars" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={n + " star" + (n > 1 ? "s" : "")} className={n <= value ? "on" : ""} disabled={!onPick} onClick={() => onPick && onPick(n)}>★</button>
      ))}
    </div>
  );
}

// History: Call History and Chat History with filters, search, collapsible records, chat transcripts (24 hours) and reviews.
export default function InstantHistory() {
  const app = useApp();
  const reviews = useInstantReviews();
  const [params] = useSearchParams();
  const [sub, setSub] = useState(params.get("h") === "chat" ? "chat" : "call");
  const [st, setSt] = useState("All");
  const [dk, setDk] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState("");
  const [pg, setPg] = useState(1);
  const [tr, setTr] = useState("");
  const [rv, setRv] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [nowMs, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const flash = (m) => app.homeToast(m);

  const inDate = (r) => {
    const t = r.bookedAt, today = sod(nowMs);
    if (dk === "today") return sod(t) === today;
    if (dk === "yesterday") return sod(t) === today - DAY;
    if (dk === "7") return t >= today - 6 * DAY;
    if (dk === "30") return t >= today - 29 * DAY;
    if (dk === "custom") return (!from || t >= sod(new Date(from + "T00:00").getTime())) && (!to || t < sod(new Date(to + "T00:00").getTime()) + DAY);
    return true;
  };
  const ql = q.trim().toLowerCase();
  const records = HISTORY.concat(sharedHistory(app.instantActs));
  const rows = records.filter((r) => r.kind === sub && (st === "All" || r.status === st) && inDate(r) && (!ql || nameOf(r.astro).toLowerCase().includes(ql) || r.id.toLowerCase().includes(ql))).sort((x, y) => y.bookedAt - x.bookedAt);
  // Five records per page; a new tab, filter or search always starts again at page 1.
  const PAGE = 5;
  useEffect(() => { setPg(1); setOpenId(""); }, [sub, st, dk, from, to, q]);
  // Opened from a notification or a remedy (?focus=h-<id> or act-<id>): jump to the page holding that record and open it.
  const focusQ = params.get("focus") || "";
  useEffect(() => {
    const i = focusIndex(rows, (r) => ["h-" + r.id, "act-" + r.act], focusKeys());
    if (i >= 0) { setPg(Math.floor(i / PAGE) + 1); setOpenId(rows[i].id); }
  }, [focusQ, sub]); // eslint-disable-line react-hooks/exhaustive-deps
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(pg, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const active = st !== "All" || dk !== "all" || q;
  const clear = () => { setSt("All"); setDk("all"); setFrom(""); setTo(""); setQ(""); };
  const reviewOf = (r) => r.review || reviews[r.id] || null;
  const trRec = tr ? records.find((r) => r.id === tr) : null;
  const download = (r) => {
    const lines = transcriptOf(r).map((m) => "[" + fDate(m.at) + " " + fTime(m.at) + "] " + (m.sys ? "" : (m.me ? "You" : nameOf(r.astro)) + ": ") + m.t);
    const url = URL.createObjectURL(new Blob([nameOf(r.astro) + " · " + r.id + "\n\n" + lines.join("\n")], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = r.id + "-transcript.txt"; a.click(); URL.revokeObjectURL(url);
    flash("Transcript downloaded");
  };
  const openReview = (r) => { setRv({ id: r.id, view: !!reviewOf(r) }); setRating(0); setText(""); };
  const rvRec = rv ? records.find((r) => r.id === rv.id) : null;

  const detail = (r) => {
    const word = r.kind === "call" ? "Call" : "Chat";
    const tl = transcriptLeft(r, nowMs);
    const rvw = reviewOf(r);
    const kv = [
      ["Booking date & time", fDate(r.bookedAt) + ", " + fTime(r.bookedAt)],
      ["Actual " + word.toLowerCase() + " start", r.startAt ? fTime(r.startAt) : "Did not start"],
      ["Actual " + word.toLowerCase() + " end", r.endAt ? fTime(r.endAt) : "—"],
      ["Total duration", r.mins ? r.mins + " min" : "—"],
      ["Rate", inr(r.rate) + " / min"],
      ["Minimum prepaid", MIN_PREPAID + " min = " + inr(r.rate * MIN_PREPAID)],
      ["Prepaid package", r.pkg + " min"],
      ["Final amount charged", inr(r.amount)],
      ["Payment", r.paid ? [r.payVia, r.payRef].filter(Boolean).join(" · ") : "No payment taken"],
      ["Status", r.status],
      ["Refund", r.refund ? inr(r.refund.amt) + " " + r.refund.status.toLowerCase() + " to " + r.refund.to + " on " + fDate(r.refund.on) : "No refund applicable"],
      ["Attachments", r.files.length ? r.files.map((f) => f.name + " (" + f.size + ")").join(", ") : "None"],
      ["Review", r.status !== "Completed" ? "Not applicable" : rvw ? "Submitted · " + rvw.rating + " / 5" : "Not submitted yet"],
    ];
    return (
      <div className="ih-detail">
        <dl className="ih-kv">{kv.map((x) => (<div key={x[0]}><dt>{x[0]}</dt><dd>{x[1]}</dd></div>))}</dl>
        {r.note ? <p className="ih-note">{r.note}</p> : null}
        <div className="ih-acts">
          {r.status === "Completed" ? <button className="btn-g ih-btn" onClick={() => openReview(r)}>{rvw ? "View Review" : "Submit Review"}</button> : null}
          {r.kind === "chat" && r.status === "Completed" ? (
            tl > 0 ? (<><button className="btn-p ih-btn" onClick={() => setTr(r.id)}>View Transcript</button><button className="btn-g ih-btn" onClick={() => download(r)}>Download</button></>) : null
          ) : null}
        </div>
        {r.kind === "chat" && r.status === "Completed" ? (
          <p className={"ih-tn" + (tl > 0 ? "" : " exp")}>{tl > 0 ? "Transcript available for " + left(tl) + " more (24 hours after the chat ends)." : "Transcript expired. It can be viewed for 24 hours after the chat ends. This record, its payment details and attachments stay in your history."}</p>
        ) : null}
      </div>
    );
  };

  return (
    <div className="ih">
      <div className="ih-top">
        <div className="ih-seg" role="tablist" aria-label="Call History or Chat History">
          {[["call", "Call History"], ["chat", "Chat History"]].map(([k, l]) => (<button key={k} role="tab" aria-selected={sub === k} className={sub === k ? "on" : ""} onClick={() => { setSub(k); setOpenId(""); }}>{l}</button>))}
        </div>
        <select className="inp ih-sel" aria-label="Status" value={st} onChange={(e) => setSt(e.target.value)}>
          {STATUSES.map((x) => (<option key={x} value={x}>{x === "All" ? "All statuses" : x}</option>))}
        </select>
        <select className="inp ih-sel" aria-label="Date" value={dk} onChange={(e) => setDk(e.target.value)}>
          {DATES.map(([k, l]) => (<option key={k} value={k}>{l}</option>))}
        </select>
      </div>
      <label className="il-search ih-search"><span className="sr-only">Search history</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search astrologer name or consultation ID" /></label>
      {dk === "custom" ? (
        <div className="ih-range"><label>From<input type="date" className="inp" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} /></label><label>To<input type="date" className="inp" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} /></label></div>
      ) : null}
      <div className="ih-count"><span>{rows.length + (rows.length === 1 ? " record" : " records") + (pages > 1 ? " · page " + cur + " of " + pages : "")}</span>{active ? <button className="in-link" onClick={clear}>Clear filters</button> : null}</div>
      <section className="ih-list" aria-label={sub === "call" ? "Call History" : "Chat History"}>
        {shown.map((r) => {
          const open = openId === r.id;
          return (
            <article key={r.id} data-focus={"h-" + r.id + (r.act ? " act-" + r.act : "")} className={"ih-rec" + (open ? " open" : "")}>
              <button className="ih-head" aria-expanded={open} onClick={() => setOpenId(open ? "" : r.id)}>
                <AstroAvatar id={r.astro} size={40} name={nameOf(r.astro)} />
                <span className="ih-id"><b>{nameOf(r.astro)}</b><small>{r.id + " · " + fDate(r.bookedAt) + " · " + fTime(r.startAt || r.bookedAt)}</small></span>
                <span className="ih-sum"><b>{inr(r.amount)}</b><small>{r.mins ? r.mins + " min" : "—"}</small></span>
                <span className={"ih-st " + STCLS[r.status]}>{r.status}</span>
                <span className="ih-chev" aria-hidden="true">{open ? "▴" : "▾"}</span>
              </button>
              {open ? detail(r) : null}
            </article>
          );
        })}
        {rows.length === 0 ? <div className="ih-empty">{active ? "No records match your filters." : "No history yet."} {active ? <button className="in-link" onClick={clear}>Clear filters</button> : null}</div> : null}
      </section>
      {pages > 1 ? (
        <nav className="ih-pager" aria-label="History pages">
          <button className="ih-pg" disabled={cur === 1} onClick={() => setPg(cur - 1)}>Previous</button>
          {Array.from({ length: pages }, (_, i) => (<button key={i} className={"ih-pg" + (cur === i + 1 ? " on" : "")} aria-current={cur === i + 1 ? "page" : undefined} aria-label={"Page " + (i + 1)} onClick={() => setPg(i + 1)}>{i + 1}</button>))}
          <button className="ih-pg" disabled={cur === pages} onClick={() => setPg(cur + 1)}>Next</button>
        </nav>
      ) : null}

      {trRec ? (
        <>
          <button className="in-scrim" aria-label="Close transcript" onClick={() => setTr("")} />
          <div className="in-modal ih-modal" role="dialog" aria-modal="true" aria-label="Chat transcript">
            <div className="ih-mh"><b>{nameOf(trRec.astro) + " · " + trRec.id}</b><button className="ico" onClick={() => setTr("")} aria-label="Close transcript">✕</button></div>
            {transcriptLeft(trRec, nowMs) > 0 ? (
              <>
                <div className="ih-tr">{transcriptOf(trRec).map((m, i) => (<div key={i} className={m.sys ? "sys" : m.me ? "me" : "them"}>{m.t}<small>{fTime(m.at)}</small></div>))}</div>
                <small className="ih-tn">Available for {left(transcriptLeft(trRec, nowMs))} more.</small>
              </>
            ) : <p className="ih-tn exp">This transcript has expired and can no longer be viewed.</p>}
          </div>
        </>
      ) : null}
      {rvRec ? (
        <>
          <button className="in-scrim" aria-label="Close review" onClick={() => setRv(null)} />
          <div className="in-modal ih-modal" role="dialog" aria-modal="true" aria-label={rv.view ? "Your review" : "Submit review"}>
            <div className="ih-mh"><b>{rv.view ? "Your review" : "Review " + nameOf(rvRec.astro)}</b><button className="ico" onClick={() => setRv(null)} aria-label="Close review">✕</button></div>
            {rv.view ? (
              <><Stars value={reviewOf(rvRec).rating} /><p>{reviewOf(rvRec).text || "No written feedback."}</p><small className="ih-tn">A submitted review can’t be edited or deleted. Contact Help &amp; Support to ask for a change.</small></>
            ) : (
              <>
                <Stars value={rating} onPick={setRating} />
                <label className="ih-f">Written feedback <small>(optional)</small><textarea className="inp" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
                <button className="btn-p" disabled={!rating} onClick={() => { if (rvRec.act) app.textSave(rvRec.act, { rating, review: text.trim(), ratedAt: Date.now() }); else submitInstantReview(rvRec.id, rating, text); setRv(null); flash("Review submitted"); }}>Submit Review</button>
              </>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
