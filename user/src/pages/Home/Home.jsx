import React, { Fragment, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, cssToStyle } from "../../context/AppContext";
import heroImg from "../../assets/images/hero.jpg";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import HeroWheel from "../../components/HeroWheel/HeroWheel";
import { astrologyUpdates, panchang } from "./homeData";
import { useInstant } from "../Instant/InstantContext";
import { usePerkStore } from "../../data/perkStore";
import { useBlocked } from "../../data/blockStore";

const PERK_NAMES = { 0: "Meenakshi Iyer", 1: "Arvind Nair", 3: "Karthik Subramanian" };
import { rateOf, offersService } from "../../data/instantRates";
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

// One "Needs Your Attention" row: a summary line that expands inline to show the details and the action, or opens its page at once (direct).
// The body holds rows (label, value), a short text or a set of choices (new times).
function AttentionItem({ item, open, onToggle }) {
  const m = item.rem; // today's remedy: progress and its actions
  return (
    <article className={"hm-att" + (open ? " open" : "")}>
      <button className="hm-att-head" onClick={item.direct || onToggle} aria-expanded={item.direct ? undefined : open}>
        <span className="hm-att-ico" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[item.icon] || ICONS.q}</svg>
        </span>
        <span className="hm-att-main">
          <span className="hm-att-title">{item.label}</span>
          <span className="hm-att-sum">{item.summary}</span>
          {item.badge ? <span className={"hm-att-due" + (item.n ? "" : " hm-quiet")}>{item.badge}</span> : null}
        </span>
        {item.badge ? <span className={"hm-badge" + (item.urgent ? " hm-urgent" : item.n ? "" : " hm-quiet")}>{item.badge}</span> : null}
        <svg className={"hm-chev" + (item.direct ? " hm-chev-go" : "")} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
      </button>
      {open ? (
        <div className="hm-att-body">
          {item.text ? <p className="hm-att-text">{item.text}</p> : null}
          {m ? (
            <>
              <p className="hm-att-text"><b>{m.title}</b></p>
              <div className="hm-prog">
                <span className="hm-prog-bar" aria-hidden="true"><i style={{ width: Math.round((m.doneN / m.daysN) * 100) + "%" }} /></span>
                <span>{m.doneN + " of " + m.daysN + (m.daysN === 1 ? " day done" : " days done")}</span>
              </div>
              <div className="hm-att-acts">
                <button className="hm-act" onClick={m.needsProof ? m.open : m.done}>{m.needsProof ? "Add photo proof" : "Mark as Completed"}</button>
                <button className="hm-link" onClick={m.open}>View</button>
              </div>
            </>
          ) : null}
          {item.rows ? (
            <div className="hm-kv">
              {item.rows.map((r, i) => (<Fragment key={i}><span>{r[0]}</span><b>{r[1]}</b></Fragment>))}
            </div>
          ) : null}
          {item.choices && item.choices.length ? (
            <div className="hm-times" role="group" aria-label={item.choicesLabel}>
              {item.choices.map((c) => (<button key={c.t} className="hm-link" onClick={c.go}>{c.label}</button>))}
            </div>
          ) : null}
          {item.cta ? (
            <div className="hm-att-acts">
              <button className="hm-act" onClick={item.go}>{item.cta}</button>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function Home() {
  const app = useApp();
  const blocked = useBlocked().map((b) => b.astro);
  const inst = useInstant();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
  const now = app.nowMs;
  const pan = panchang(now);

  const [openKey, setOpenKey] = useState(null);
  const perks = usePerkStore();
  const istDay = (t) => Math.floor((t + 19800000) / DAY_MS);
  const inDays = (t) => istDay(t) - istDay(now); // calendar days in IST (D-28)
  const left = (t) => { const d = inDays(t); return d <= 0 ? "Ends today" : d + (d === 1 ? " day left" : " days left"); };
  const dateOf = (t) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const act = app.homeActions, rem = app.homeRemedies;
  // Always three rows (user, 2026-12-24): remedies, subscription, text question. Several of one kind share its row; with nothing due the row is quiet.
  // One rare extra on top: an appointment cancelled by the astrologer, because the new time or refund is chosen only here.
  // n: how many the row adds to the number in the heading. direct: a tap opens the page at once.
  const endsSoon = (t) => t - now <= 7 * DAY_MS;
  const names = (list) => [...new Set(list)].join(", ");
  const cancelled = act.cancelled.map((c) => ({
    key: "cx" + c.id, icon: "cal", n: 1, urgent: true, label: c.who + " cancelled your appointment", summary: "It was on " + c.dayText + ", " + c.timeText, badge: "Choose now",
    text: (c.times.length ? "Choose a new time at no extra charge, or get" : "Get") + " a full refund of ₹" + c.price + " to your Wallet.", choices: c.times, choicesLabel: "New times", cta: "Get full refund", go: c.refund,
  }));

  const remRow = { key: "rm", icon: "rm", n: rem.length, badge: "Due today",
    ...(rem.length === 1 ? { label: "Today's remedy", summary: rem[0].who + " · Day " + rem[0].dayN + " of " + rem[0].daysN, rem: rem[0] }
      : rem.length ? { label: rem.length + " remedies due today", summary: names(rem.map((m) => m.who)), direct: () => navigate("/remedy?due=today&focus=" + rem.map((m) => "rem-" + m.id).join("|") + "&all=1") }
      : { label: "No remedies due today", summary: "See all your remedies", badge: "", direct: () => navigate("/remedy") }) };

  // A plan with auto-renew on renews by itself, so it is never due.
  const plans = perks.subs.filter((x) => x.st === "Active" && x.e > now).sort((x, y) => x.e - y.e);
  const ending = plans.filter((x) => !x.auto && endsSoon(x.e)), plan = ending[0] || plans[0];
  const planName = (x) => x.tier + " · " + (PERK_NAMES[x.a] || "Astrologer");
  const renews = (t) => { const d = inDays(t); return d <= 0 ? "Renews today" : "Renews in " + d + (d === 1 ? " day" : " days"); };
  const subRow = { key: "sub", icon: "cal", n: ending.length,
    ...(ending.length > 1 ? { label: ending.length + " subscriptions to renew", summary: ending.map(planName).join(", "), badge: left(plan.e), direct: () => navigate("/perks/plans?focus=" + ending.map((x) => x.id).join("|") + "&all=1") }
      : ending.length ? { label: "Renew subscription", summary: planName(plan), badge: left(plan.e), rows: [["Ends on", dateOf(plan.e)]], cta: "View my plans", go: () => navigate("/perks/plans?focus=" + plan.id) }
      : plan ? { label: "Subscription", summary: planName(plan), badge: plan.auto ? renews(plan.e) : left(plan.e), direct: () => navigate("/perks/plans?focus=" + plan.id) }
      : { label: "No active subscription", summary: "Find an astrologer", badge: "", direct: () => navigate("/explore") }) };

  // Paid questions not asked yet: single slots, and question packs (each question counts). A pack is due in its last 7 days.
  const packs = perks.bought.filter((x) => x.kind === "q" && x.exp > now && x.tot - x.used > 0).sort((x, y) => x.exp - y.exp);
  const slots = act.slots.slice().sort((x, y) => x.expiresAt - y.expiresAt), duePacks = packs.filter((x) => endsSoon(x.exp));
  const qN = slots.length + duePacks.reduce((n, x) => n + x.tot - x.used, 0), pack = packs[0];
  const goSlots = () => navigate("/text/purchased?focus=" + slots.map((x) => x.pid).join("|") + "&all=1"), goPacks = () => navigate("/perks/benefits?focus=" + duePacks.map((x) => x.id).join("|") + "&all=1");
  const qRow = { key: "q", icon: "q", n: qN,
    ...(slots.length === 1 && !duePacks.length ? { label: "Submit your question", summary: "Paid Text Question · " + slots[0].who, badge: left(slots[0].expiresAt), direct: slots[0].go } // opens Purchased Slots with this slot expanded
      : !slots.length && packs.length && duePacks.length < 2 ? { label: "Use your benefit", summary: pack.n + " · " + pack.link, badge: left(pack.exp), rows: [["Questions left", pack.tot - pack.used], ["Expires", dateOf(pack.exp)]], cta: "Ask your question", go: () => navigate("/perks/benefits?focus=" + pack.id) }
      : qN ? { label: qN + " questions to submit", summary: names(slots.map((x) => x.who).concat(duePacks.map((x) => x.link))), badge: left(Math.min(...slots.map((x) => x.expiresAt), ...duePacks.map((x) => x.exp))),
        // Slots and packs are listed on two pages, so with both the user picks one.
        ...(slots.length && duePacks.length ? { text: "Choose which one to use.", choicesLabel: "Your paid questions", choices: [
          { t: "slots", label: "Paid Text Question · " + left(slots[0].expiresAt), go: slots.length === 1 ? slots[0].go : goSlots },
          { t: "packs", label: (duePacks.length === 1 ? duePacks[0].n : "Question packs") + " · " + left(duePacks[0].exp), go: duePacks.length === 1 ? () => navigate("/perks/benefits?focus=" + duePacks[0].id) : goPacks },
        ] } : { direct: slots.length ? goSlots : goPacks }) }
      : { label: "No question waiting", summary: "Ask an astrologer", badge: "", direct: () => navigate("/text/new") }) };

  const attention = cancelled.concat(remRow, subRow, qRow);
  const attCount = attention.reduce((n, x) => n + x.n, 0);
  // An opened row fills the section and hides the others until it is closed.
  const opened = attention.find((x) => x.key === openKey && !x.direct);
  const attShown = opened ? [opened] : attention;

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
    langs: a.langList.join(", "), years: a.yearsN, rating: a.ratingAvg, reviews: a.ratingN, kinds: ["call", "chat"].map((k) => ({ k, name: k === "call" ? "Call" : "Chat", takes: offersService(a.id, k), go: () => inst.begin(a, k) })),
    fol: a.fol, tier: a.sub ? (app.planInfo[a.id] || {}).tier : "", open: a.open,
  }));

  // ----- Astrology Updates (none from blocked astrologers) -----
  const updates = astrologyUpdates(app.homeRel, now, 3, blocked);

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
      <div className="hero-quote-wrap" style={S("position: relative; display: flex; flex-direction: column; gap: 12px; max-width: 460px")}>
        <span className="hero-quote-line" aria-hidden="true" />
        <p className="hero-quote"><span className="hero-quote-mark" aria-hidden="true">“</span>A calm mind is a quiet strength.</p>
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
  <div className="hm-split">
  <section className="hm-sec">
    <div className="hm-att-top">
      <h2 className="d-h2" style={S("margin: 0; font-family: var(--font-body); font-size: 32px; font-weight: 700")}>Needs Your Attention{attCount ? <span className="hm-att-n" aria-label={attCount + (attCount === 1 ? " item" : " items")}>{attCount}</span> : null}</h2>
    </div>
    <div className={"hm-att-list" + (opened ? " one" : "")}>
      {attShown.map((x) => (<AttentionItem key={x.key} item={x} open={x === opened} onToggle={() => setOpenKey(x === opened ? null : x.key)} />))}
    </div>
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
            <AstroRibbons tier={a.tier} following={a.fol} />
            <button className="hm-ac-info" onClick={a.open} aria-label={"Open " + a.name + " profile, " + a.status}>
              <span className="hm-ac-av">
                <AstroAvatar id={a.id} size={62} name={a.name} status={a.status} />
              </span>
              <span className="hm-ac-text">
                <span className="hm-ac-name">{a.name}</span>
                <span className="hm-ac-spec">{a.spec}</span>
                <span className="hm-ac-spec">{a.langs}</span>
                <span className="hm-ac-meta">{a.years + " yrs exp · "}<span className="hm-star">★</span> {a.rating} <span className="hm-dim">({a.reviews})</span></span>
              </span>
            </button>
            <div className="hm-ac-acts">
              {a.kinds.map((s) => (<button key={s.k} className={"hm-act" + (s.k === "chat" ? " hm-act-o" : "") + (s.takes ? "" : " hm-act-off")} disabled={!s.takes} onClick={s.go}>{s.name}{s.takes ? " ₹" + rateOf(a.id, s.k) + "/min" : <small>Not available</small>}</button>))}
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
