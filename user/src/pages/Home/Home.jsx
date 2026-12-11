import React, { Fragment, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, cssToStyle } from "../../context/AppContext";
import heroImg from "../../assets/images/hero.jpg";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import HeroWheel from "../../components/HeroWheel/HeroWheel";
import { astrologyUpdates, extraTicker, panchang } from "./homeData";
import { useInstant } from "../Instant/InstantContext";
import { usePerkStore } from "../../data/perkStore";
import { useTickets } from "../../data/supportStore";

const PERK_NAMES = { 0: "Meenakshi Iyer", 1: "Arvind Nair", 3: "Karthik Subramanian" };
import "./Home.css";

const S = cssToStyle;
const SVC = {
  "Text Question": { desc: "Have a question? Get a personal answer from an astrologer.", bg: "var(--sv-text-bg)", ink: "var(--sv-text-ink)", btn: "var(--sv-text-btn)" },
  Appointment: { desc: "Schedule a personal session at your convenient time.", bg: "var(--sv-appt-bg)", ink: "var(--sv-appt-ink)", btn: "var(--sv-appt-btn)" },
  Call: { desc: "Talk or chat with an astrologer and get guidance right away.", bg: "var(--sv-call-bg)", ink: "var(--sv-call-ink)", btn: "var(--sv-call-btn)" },
  Live: { desc: "Join free live sessions from master astrologers.", bg: "var(--sv-chat-bg)", ink: "var(--sv-chat-ink)", btn: "var(--sv-chat-btn)" },
};
const ICONS = {
  cal: <><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path><path d="m9 15 2 2 4-4"></path></>,
  q: <><path d="M4 5h16v11H9l-5 4z"></path><path d="M9 10.5h6M12 7.5v6"></path></>,
  rm: <><path d="M12 21c-5-3-8-7-8-12 4 0 6.5 1.5 8 4 1.5-2.5 4-4 8-4 0 5-3 9-8 12z"></path></>,
};
const DAY_MS = 86400000;
const VIS_LABEL = { "Followers Only": "Followers", "Subscribers Only": "Subscribers", Silver: "Silver members", Gold: "Gold members", Platinum: "Platinum members" };

// One "Needs Your Attention" row: a summary line that expands inline to show the details and the action.
function AttentionItem({ item, open, onToggle }) {
  return (
    <article className={"hm-att" + (open ? " open" : "")}>
      <button className="hm-att-head" onClick={onToggle} aria-expanded={open}>
        <span className="hm-att-ico" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[item.icon] || ICONS.q}</svg>
        </span>
        <span className="hm-att-main">
          <span className="hm-att-title">{item.label}</span>
          <span className="hm-att-sum">{item.summary}</span>
        </span>
        <span className="hm-badge">{item.badge}</span>
        <svg className="hm-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
      </button>
      {open ? (
        <div className="hm-att-body">
          <div className="hm-kv">
            {item.rows.map((r, i) => (<Fragment key={i}><span>{r[0]}</span><b>{r[1]}</b></Fragment>))}
          </div>
          <div className="hm-att-acts">
            <button className="hm-act" onClick={item.go}>{item.cta}</button>
            {item.go2 ? <button className="hm-link" onClick={item.go2}>{item.cta2}</button> : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}

function Home() {
  const app = useApp();
  const inst = useInstant();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
  const now = app.nowMs;
  const pan = panchang(now);

  // ----- Updates ticker: live app items plus offers and live sessions that are still valid -----
  const tipGo = () => { const el = document.getElementById("home-astro"); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); };
  const tickerItems = app.homeTicker
    .concat(extraTicker(now, { offers: () => navigate("/perks"), live: () => navigate("/services/live") }))
    .concat([{ key: "tip", text: "Astrology tip: Rahu Kalam today is " + pan.rahu + ", avoid starting new work then", go: tipGo }]);
  const tickerCount = tickerItems.length;
  const tickerLoop = tickerItems.concat(tickerItems);
  const [tkHold, setTkHold] = useState(false);
  const tkTimer = useRef(null);
  useEffect(() => () => clearTimeout(tkTimer.current), []);
  const holdTouch = () => { clearTimeout(tkTimer.current); setTkHold(true); };
  const releaseTouch = () => { clearTimeout(tkTimer.current); tkTimer.current = setTimeout(() => setTkHold(false), 2500); };

  // ----- Needs Your Attention: only items that need the user now, at most 3 -----
  const [openKey, setOpenKey] = useState(null);
  const perks = usePerkStore();
  const tickets = useTickets();
  const attRef = useRef(null);
  const [holdH, setHoldH] = useState(0); // the list keeps its height while one row is opened
  const act = (k) => app.homeActions.find((x) => x.key === k);
  const apptItem = (u) => ({
    key: "ap" + u.id, icon: "cal", label: "Upcoming appointment", badge: u.status,
    summary: "with " + u.who + " · " + u.dayText + ", " + u.timeText.split(" – ")[0],
    rows: [["Astrologer", u.who], ["Date", u.dayText], ["Time", u.timeText], ["Duration", u.durText], ["Status", u.status]],
    cta: "View appointment", go: u.open,
  });
  const soonAppts = app.homeUpcoming.filter((u) => u.start - now <= 2 * DAY_MS);
  const laterAppts = app.homeUpcoming.filter((u) => u.start - now > 2 * DAY_MS);
  // Today's remedies come from the same remedy records as Atonement (one completion handler for both screens).
  const remItem = (m) => ({
    key: "rm" + m.id, icon: "rm", label: "Today's remedy", badge: "Day " + m.dayN + " – Due Today",
    summary: "Day " + m.dayN + " – Due Today · " + m.who,
    rows: [["Remedy", m.title], ["Astrologer", m.who], ["Day", m.dayN + " of " + m.daysN + " · Due Today"], ["Progress", m.doneN + " of " + m.daysN + " days completed"]],
    cta: m.needsProof ? "Add photo proof" : "Mark as Completed", go: m.needsProof ? m.open : m.done, cta2: "View remedy", go2: m.open,
  });
  const slot = act("slot");
  const ans = act("ans");
  const attention = [].concat(
    app.homeRemedies.slice(0, 2).map(remItem),
    soonAppts.map(apptItem),
    slot ? [{
      key: "slot", icon: "q", label: "Submit your question", badge: slot.badge,
      summary: slot.sub.replace(/^Astrologer:\s*/, "") + " · " + slot.left,
      rows: [["Service", "Text Question"], ["Astrologer", slot.sub.replace(/^Astrologer:\s*/, "")], ["Expires", slot.exp.replace(/^Expires\s*/, "")], ["Time left", slot.left]],
      cta: slot.cta, go: slot.go,
    }] : [],
    ans ? [{
      key: "ans", icon: "q", label: "Answer received", badge: "Review pending",
      summary: ans.sub.replace(/^Astrologer:\s*/, "") + " · " + ans.rows[1][1],
      rows: [["Astrologer", ans.sub.replace(/^Astrologer:\s*/, "")], ["Question", ans.rows[1][1]], ["Answered on", ans.rows[0][1]]],
      cta: "Read answer and rate", go: ans.go,
    }] : [],
    laterAppts.map(apptItem),
    // Fill-ins, so the list shows 3 items whenever there is something else to act on.
    app.homeRemedies.slice(2).map(remItem),
    perks.subs.filter((s) => s.st === "Active" && s.e > now && s.e - now <= 7 * DAY_MS).map((s) => ({
      key: "sub" + s.id, icon: "cal", label: "Renew subscription", badge: Math.max(1, Math.ceil((s.e - now) / DAY_MS)) + " days left",
      summary: s.tier + " · " + (PERK_NAMES[s.a] || "Astrologer"),
      rows: [["Plan", s.tier], ["Astrologer", PERK_NAMES[s.a] || "Astrologer"], ["Ends on", new Date(s.e).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })]],
      cta: "View my plans", go: () => navigate("/perks/plans"),
    })),
    perks.bought.filter((b) => b.kind === "q" && b.exp > now && b.tot - b.used > 0).map((b) => ({
      key: "bn" + b.id, icon: "q", label: "Use your benefit", badge: (b.tot - b.used) + " left",
      summary: b.n + " · " + b.link,
      rows: [["Benefit", b.n], ["Astrologer", b.link], ["Questions left", (b.tot - b.used) + " of " + b.tot], ["Expires", new Date(b.exp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })]],
      cta: "Ask your question", go: () => navigate("/perks/benefits"),
    })),
    tickets.filter((t) => t.status === "Waiting for User").map((t) => ({
      key: "tk" + t.id, icon: "q", label: "Reply to support", badge: "Waiting for you",
      summary: t.id + " · " + t.subject,
      rows: [["Ticket", t.id], ["Subject", t.subject], ["Status", t.status]],
      cta: "Open ticket", go: () => navigate("/help/" + t.id),
    })),
  ).slice(0, 3);
  const openAtt = attention.some((x) => x.key === openKey) ? openKey : null;

  // ----- Get Guidance Your Way -----
  const svcGo = (name) => (app.services.find((v) => v.name === name) || {}).go || app.goServices;
  const guide = [
    { ...SVC["Text Question"], title: "Ask an Astrologer", label: "Ask Question", go: () => navigate("/text/new"), isText: true },
    { ...SVC.Appointment, title: "Appointment", label: "Book Appointment", go: svcGo("Appointment"), isAppt: true },
    { ...SVC.Call, title: "Instant Call & Chat", label: "Connect Now", go: () => navigate("/services/call"), isCall: true },
    { ...SVC.Live, title: "Live", label: "Watch Live", go: () => navigate("/services/live"), isLive: true },
  ];

  // ----- Astrologers Available Now -----
  const astros = app.homeAvail.map((a) => ({
    id: a.id, name: a.name, spec: a.spec, status: a.avail || "Online", busy: a.avail === "Busy",
    rating: a.ratingAvg, reviews: a.ratingN, call: a.callFrom, chat: a.chatFrom,
    fol: a.fol, sub: a.sub, open: a.open, onCall: () => inst.begin(a, "call"), onChat: () => inst.begin(a, "chat"), follow: () => app.homeFollow(a.id),
  }));

  // ----- Astrology Updates -----
  const updates = astrologyUpdates(app.homeRel, now, 3);

  return (
    <div className="home-page page">
      <div className="home-dash">
<main className="d-wrap">
  <div className="d-top">
    <section className="d-hero" style={S("position: relative; overflow: hidden; border-radius: 28px; background: #0E4D4A; color: #FFFFFF; padding: 32px; min-height: 260px; display: flex; flex-direction: column; justify-content: space-between; gap: 20px; box-shadow: 0 14px 30px rgba(14,77,74,0.18)")}>
      <img src={heroImg} alt="" aria-hidden="true" style={S("position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center; pointer-events: none")} />
      <HeroWheel />
      <div aria-hidden="true" style={S("position: absolute; inset: 0; background: linear-gradient(90deg, rgba(14,10,38,0.78), rgba(14,10,38,0.35) 55%, rgba(14,10,38,0.05)); pointer-events: none")} />
      <div style={S("position: relative; display: flex; flex-direction: column; gap: 4px")}>
        <div style={S("display: flex; gap: 10px; align-items: center; flex-wrap: wrap")}>
          <span style={S("color: #CFE3DF; font-size: 15px")}>{greeting},</span>
        </div>
        <h1 style={S("margin: 0; font-family: var(--font-body); font-size: 44px; font-weight: 700; line-height: 1.05")}>{app.pname}{" "}<span aria-hidden="true">🙏</span></h1>
      </div>
      <div style={S("position: relative; display: flex; flex-direction: column; gap: 10px; max-width: 440px")}>
        <span style={S("font-size: 12px; letter-spacing: 1.4px; text-transform: uppercase; color: #E8C987; font-weight: 700")}>Today's insight · Leo</span>
        <p style={S("margin: 0; font-family: var(--font-body); font-size: 26px; font-weight: 600; line-height: 1.2")}>A calm Moon favours steady decisions about work and money.</p>
      </div>
    </section>
    <section id="home-astro" className="hm-astro" aria-label="Today's Astrology">
      <div className="hm-astro-top">
        <h2 className="hm-astro-h">Today's Astrology</h2>
      </div>
      <div className="hm-astro-date">{pan.dayText} · {pan.dateText}</div>
      <dl className="hm-pan">
        {pan.rows.map((r) => (<Fragment key={r[0]}><dt>{r[0]}</dt><dd>{r[1]}</dd></Fragment>))}
      </dl>
    </section>
  </div>
  {tickerLoop.length ? (
<section aria-label="Latest updates" style={S("margin-top: -18px; display: flex; align-items: stretch; height: 46px; border-radius: 999px; background: var(--h-b-EEF4F1); border: 1px solid var(--h-o-D9E7E1); overflow: hidden")}>
    <div style={S("flex-shrink: 0; display: flex; align-items: center; gap: 7px; padding: 0 14px 0 16px; background: var(--h-b-0E4D4A); color: #F5DFAE; font-size: 12.5px; font-weight: 700; letter-spacing: 0.4px")}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"></path><path d="M10 20a2 2 0 0 0 4 0"></path></svg>
      Updates
    </div>
    <div className="ac-tick" tabIndex={0} aria-label="Scrolling updates, hover or focus to pause" onTouchStart={holdTouch} onTouchEnd={releaseTouch} onTouchCancel={releaseTouch} style={S("flex: 1; min-width: 0; display: flex; align-items: center")}>
      <div className={"ac-track" + (tkHold ? " hold" : "")} style={{ animationDuration: Math.max(60, tickerCount * 11) + "s" }}>
        {tickerLoop.map((n, i_n) => (<Fragment key={i_n}>
          <span className="tk-item" role="button" tabIndex={i_n >= tickerCount ? -1 : 0} aria-hidden={i_n >= tickerCount ? "true" : undefined} title="Open" onClick={n.go} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); n.go(); } }} style={S("display: inline-flex; align-items: center; gap: 14px; padding: 0 0 0 18px; white-space: nowrap; font-size: 14px; color: var(--h-t-1F3B38); cursor: pointer")}>
            <span className="tk-text" style={S("font-weight: 500")}>{n.text}</span>
            <span aria-hidden="true" style={S("color: var(--h-t-B8903F); font-size: 12px")}>✦</span>
          </span>
        </Fragment>))}
      </div>
    </div>
  </section>
) : null}
  <div className="hm-split">
  <section className="hm-sec">
    <h2 className="d-h2" style={S("margin: 0; font-family: var(--font-body); font-size: 32px; font-weight: 700")}>Needs Your Attention</h2>
    {attention.length ? (
      <div className={"hm-att-list" + (openAtt ? " has-open" : "")} ref={attRef} style={openAtt && holdH ? { minHeight: holdH } : undefined}>
        {/* Opening a row hides the others; the opened row uses the space of the whole list. */}
        {attention.filter((x) => !openAtt || x.key === openAtt).map((x) => (<AttentionItem key={x.key} item={x} open={openAtt === x.key} onToggle={() => { if (openAtt === x.key) setOpenKey(null); else { setHoldH(attRef.current ? attRef.current.offsetHeight : 0); setOpenKey(x.key); } }} />))}
      </div>
    ) : (
      <div className="hm-empty">You're all caught up. Nothing needs your attention right now.</div>
    )}
  </section>
  <section className="hm-sec">
    <div className="hm-sec-head">
      <h2 className="d-h2" style={S("margin: 0; font-family: var(--font-body); font-size: 32px; font-weight: 700")}>Astrology Updates</h2>
      <button onClick={() => navigate("/perks/contents")} className="hm-link">View All →</button>
    </div>
    <div className="hm-att-list">
      {updates.map(({ p, locked, name }) => (
        <article key={p.id} className="hm-att">
          <button className="hm-att-head hm-upd-row" onClick={() => navigate("/perks/contents?post=" + p.id)}>
            <span className={"hm-att-ico hm-upd-ico" + (locked ? " locked" : "")} aria-hidden="true">
              {p.img ? <img src={p.img} alt="" /> : <span>✦</span>}
              {locked ? <span className="hm-upd-lock">🔒</span> : null}
            </span>
            <span className="hm-att-main">
              <span className="hm-att-title">{p.t}</span>
              <span className="hm-att-sum">{locked ? (p.vis === "Followers Only" ? "Follow " + name + " to read this" : "Subscription required") : name + " · " + p.d}</span>
            </span>
            <span className="hm-badge">{p.vis !== "Public" ? VIS_LABEL[p.vis] : p.cat.replace(" Predictions", "")}</span>
            <svg className="hm-chev hm-go" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
          </button>
        </article>
      ))}
    </div>
  </section>
  </div>
  <section style={S("display: flex; flex-direction: column; gap: 18px")}>
    <div>
      <h2 className="d-h2" style={S("margin: 0; font-family: var(--font-body); font-size: 32px; font-weight: 700")}>Get Guidance Your Way</h2>
    </div>
    <div className="d-g2">
      {guide.map((c, i_c) => (<Fragment key={i_c}>
        <button onClick={c.go} className="g-card ac-card" style={S(`text-align: left; border: 1px solid rgba(28,43,42,0.05); border-radius: 22px; background: ${c.bg}; padding: 18px; color: var(--h-t-1C2B2A)`)}>
          <span style={S(`width: 52px; height: 52px; flex-shrink: 0; border-radius: 16px; background: var(--h-b-FFFFFF); color: ${c.ink}; display: flex; align-items: center; justify-content: center`)}>
            {c.isText ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path><path d="M8 9h8M8 12h5"></path></svg></>) : null}
            {c.isAppt ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path><circle cx="12" cy="15" r="1.4"></circle></svg></>) : null}
            {c.isCall ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"></path></svg></>) : null}
            {c.isLive ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4z"></path><path d="M17 10.5 21.5 8v8L17 13.5"></path></svg></>) : null}
          </span>
          <span style={S("display: flex; flex-direction: column; gap: 3px; min-width: 0")}>
            <span style={S("font-weight: 700; font-size: 16.5px")}>{c.title}</span>
            <span className="g-desc" style={S("color: var(--h-t-484E50); font-size: 13.5px; line-height: 1.4")}>{c.desc}</span>
          </span>
          <span className="g-cta" style={S(`flex-shrink: 0; height: 38px; padding: 0 16px; border-radius: 999px; background: ${c.btn}; color: var(--h-t-FFFFFF); font-weight: 700; font-size: 13.5px; display: inline-flex; align-items: center; white-space: nowrap`)}>{c.label}</span>
        </button>
      </Fragment>))}
    </div>
  </section>
  <section className="hm-sec">
    <div className="hm-sec-head">
      <h2 className="d-h2" style={S("margin: 0; font-family: var(--font-body); font-size: 32px; font-weight: 700")}>Astrologers Available Now</h2>
      <button onClick={app.goExplore} className="hm-link see-top">See All →</button>
    </div>
    {astros.length ? (
      <div className="hm-astros">
        {astros.map((a) => (
          <article key={a.id} className="hm-ac">
            <button className="hm-ac-info" onClick={a.open} aria-label={"Open " + a.name + " profile"}>
              <span className="hm-ac-av">
                <AstroAvatar id={a.id} size={58} name={a.name} />
                <span className="hm-dot" aria-hidden="true"></span>
              </span>
              <span className="hm-ac-text">
                <span className="hm-ac-name">{a.name}</span>
                <span className="hm-ac-spec">{a.spec}</span>
                <span className="hm-ac-meta"><span className="hm-star">★</span> {a.rating} <span className="hm-dim">({a.reviews})</span> · <span className="hm-on">● {a.status}</span></span>
              </span>
            </button>
            <div className="hm-ac-foot">
              <span className="hm-ac-price">Call ₹{a.call} · Chat ₹{a.chat}<span className="hm-dim"> /5 min</span></span>
              <span className="hm-ac-tags">
                {a.sub ? <span className="hm-chip hm-chip-gold">Subscribed</span> : null}
                {a.fol ? <span className="hm-chip">Following</span> : <button className="hm-follow" onClick={a.follow}>+ Follow</button>}
              </span>
            </div>
            <div className="hm-ac-acts">
              <button className="hm-act" onClick={a.onCall}>Call</button>
              <button className="hm-act hm-act-o" onClick={a.onChat}>Chat</button>
            </div>
          </article>
        ))}
      </div>
    ) : (
      <div className="hm-empty">No astrologers are available right now. See All lists every astrologer.</div>
    )}
    <button onClick={app.goExplore} className="see-bottom hm-link-b">See All Astrologers →</button>
  </section>
</main>
      </div>
    </div>
  );
}

export default Home;
