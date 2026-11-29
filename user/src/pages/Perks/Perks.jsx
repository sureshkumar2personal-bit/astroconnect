import React, { useEffect, useRef, useState } from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import {
  BENEFIT_DAYS, CATEGORIES, COMMENTS_SEED, DAY, OFFERS, PERK_ASTROS, PLANS, PLATFORM_PERKS, PLATFORM_PRICE, POSTS,
  RASI, RASI_GLYPH, TIER_ORDER, TIER_PRICE, TIER_QUESTIONS, TIER_RANK, PLAN_DAYS, fmtDate, rasiLines,
} from "./perksData";
import "./Perks.css";

const TABS = ["Offers", "My Benefits", "Contents", "My Plans"];
const FEEDS = ["Recommended", "Following", "My Subscriptions"];
const VIS_ICON = { Public: "🌐", "Followers Only": "👥", "Subscribers Only": "⭐", Silver: "🥈", Gold: "🥇", Platinum: "💎" };
const nm = (a) => PERK_ASTROS[a].name;
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

function initialSubs(now) {
  return {
    0: { tier: "Silver", price: TIER_PRICE.Silver, start: now - 10 * DAY, end: now + 20 * DAY, auto: false, st: "Active", id: "SUB-20481", used: 0,
      pay: [{ d: now - 10 * DAY, label: "Silver · 30 days", amt: TIER_PRICE.Silver }] },
  };
}

function Perks() {
  const now = useRef(Date.now()).current;
  const [tab, setTab] = useState("Offers");
  const [feed, setFeed] = useState("Recommended");
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(null);
  const [reply, setReply] = useState(null);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState({});
  const [saved, setSaved] = useState({});
  const [cms, setCms] = useState({});
  const [follows, setFollows] = useState({ 0: true, 1: true });
  const [subs, setSubs] = useState(() => initialSubs(now));
  const [plat, setPlat] = useState({ on: true, autopay: true });
  const [bought, setBought] = useState([
    { n: "Quick Question", d: "Single question to " + nm(1) + ".", tot: 1, used: 1, link: nm(1), exp: now - 20 * DAY, st: "Used" },
    { n: "Career Clarity Pack", d: "Five questions to " + nm(0) + ".", tot: 5, used: 2, link: nm(0), exp: now + 21 * DAY, st: "Active" },
    { n: "Muhurtham Selection", d: "Consultation with " + nm(3) + ".", tot: 1, used: 0, link: nm(3), exp: now - 50 * DAY, st: "Expired" },
  ]);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => {
    if (!modal) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setModal(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modal]);

  const say = (m) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2600); };
  const active = (a) => !!subs[a] && subs[a].st !== "Expired";
  const following = (a) => !!follows[a] || active(a);

  // Who can read a post (Public, Followers Only, Subscribers Only, or a tier and above).
  const access = (p) => {
    if (p.vis === "Public") return { ok: true };
    if (p.vis === "Followers Only") return following(p.by) ? { ok: true } : { msg: "Follow this astrologer to access this content.", act: "follow" };
    const s = subs[p.by];
    if (s && !active(p.by)) return { msg: "Your subscription has expired.", ex: true, act: "plans" };
    const ok = p.vis === "Subscribers Only" ? active(p.by) : active(p.by) && TIER_RANK[s.tier] >= TIER_RANK[p.vis];
    return ok ? { ok: true } : { msg: p.vis === "Subscribers Only" ? "Subscribe to access this exclusive content." : p.vis + " membership or above required.", act: "plans" };
  };

  const comments = (p) => cms[p.id] || COMMENTS_SEED.map((c) => ({ ...c, r: c.r.map((r) => ({ ...r, n: nm(p.by) })) }));
  const commentCount = (p) => p.cb + (cms[p.id] || []).reduce((n, c) => n + (c.me ? 1 : 0) + c.r.filter((r) => r.me).length, 0);
  const toggle = (set, cur, id, on, off) => { const v = !cur[id]; set({ ...cur, [id]: v }); say(v ? on : off); };

  const doFollow = (a) => { setFollows((f) => ({ ...f, [a]: true })); say("You’re now following " + nm(a)); };
  const subscribe = (plan) => {
    const was = subs[plan.astro];
    setSubs((s) => ({ ...s, [plan.astro]: {
      tier: plan.tier, price: plan.price, start: now, end: Date.now() + PLAN_DAYS * DAY, auto: false, st: "Active",
      id: (was && was.id) || "SUB-" + (21000 + Math.floor(Math.random() * 900)), used: 0,
      pay: [{ d: Date.now(), label: plan.tier + " · " + PLAN_DAYS + " days", amt: plan.price }].concat(was ? was.pay : []),
    } }));
    setFollows((f) => ({ ...f, [plan.astro]: true }));
    setModal(null);
    say("Subscription active. You’re now following " + nm(plan.astro));
  };
  const patchSub = (a, patch) => setSubs((s) => ({ ...s, [a]: { ...s[a], ...patch } }));
  const goPlans = () => { setOpen(null); setTab("Offers"); window.scrollTo(0, 0); say("Choose a subscription plan"); };

  // ---------- Contents ----------
  const lockBox = (p, x) => (
    <div className="pk-lock">
      <b>{"🔒 "}{x.ex ? "Subscription expired" : p.vis === "Followers Only" ? "Followers only" : p.vis === "Subscribers Only" ? "Subscribers only" : p.vis + " members and above"}</b>
      <span>{x.msg}</span>
      <div className="pk-acts">
        <button className="btn-p pk-sm" onClick={() => (x.act === "follow" ? doFollow(p.by) : goPlans())}>{x.act === "follow" ? "Follow astrologer" : "View subscription plans"}</button>
      </div>
    </div>
  );
  const postHead = (p) => (
    <div className="pk-row">
      <AstroAvatar id={p.by} size={40} name={nm(p.by)} />
      <div className="pk-who"><b>{nm(p.by)}</b><small>{p.d}</small></div>
      <span className="pk-sp" />
      <span className={"pk-tag pk-v-" + p.vis.split(" ")[0].toLowerCase()}>{VIS_ICON[p.vis]} {p.vis}</span>
    </div>
  );
  const postActions = (p, detail) => {
    const lk = !!liked[p.id];
    const sv = !!saved[p.id];
    return (
      <div className="pk-ft">
        <span className="pk-count">{"♥ " + (p.l + (lk ? 1 : 0)) + " · 💬 " + commentCount(p)}</span>
        <button className={"pk-ib" + (lk ? " on" : "")} onClick={() => setLiked((m) => ({ ...m, [p.id]: !m[p.id] }))}>{lk ? "♥ Unlike" : "♡ Like"}</button>
        <button className="pk-ib" onClick={() => { if (detail) { const el = document.getElementById("pk-ci"); if (el) el.focus(); } else { setOpen(p.id); setReply(null); window.scrollTo(0, 0); } }}>💬 Comment</button>
        <button className="pk-ib" onClick={() => say("Link copied to clipboard")}>↗ Share</button>
        <button className={"pk-ib" + (sv ? " on" : "")} onClick={() => toggle(setSaved, saved, p.id, "Saved to your bookmarks", "Removed from bookmarks")}>{sv ? "★ Saved" : "☆ Save"}</button>
        {detail
          ? <button className="pk-ib" onClick={() => say("Thanks, we’ve received your report")}>⚑ Report</button>
          : <button className="pk-ib" onClick={() => { setOpen(p.id); setReply(null); window.scrollTo(0, 0); }}><b>Read more</b></button>}
      </div>
    );
  };
  const postCard = (p) => {
    const x = access(p);
    const locked = !x.ok;
    const openIt = () => { setOpen(p.id); setReply(null); window.scrollTo(0, 0); };
    return (
      <article key={p.id} className="card pk-post">
        {postHead(p)}
        <button className="pk-title" onClick={openIt}>{p.t}</button>
        <p className="pk-pv">{p.pv}</p>
        {p.img ? (
          <button className={"pk-im" + (locked ? " blur" : "")} onClick={openIt} aria-label={"Open " + p.t}>
            <img src={p.img} alt="" />{locked ? <span className="pk-lk">🔒</span> : null}
          </button>
        ) : null}
        {locked ? lockBox(p, x) : null}
        <span className="pk-tag pk-cat">{p.cat}</span>
        {postActions(p)}
      </article>
    );
  };
  const postDetail = (p) => {
    const x = access(p);
    const list = comments(p);
    const lines = p.rs !== undefined ? rasiLines(p.rs) : null;
    const send = () => {
      const v = draft.trim();
      if (!v) return;
      const next = list.map((c) => ({ ...c, r: c.r.slice() }));
      if (reply !== null) next[reply].r.push({ n: "You", t: v, me: true }); else next.push({ n: "You", t: v, me: true, r: [] });
      setCms((m) => ({ ...m, [p.id]: next }));
      setDraft(""); setReply(null); say("Comment posted");
    };
    return (
      <div className="pk-detail">
        <article className="card pk-post">
          {postHead(p)}
          <h2 className="pk-h2">{p.t}</h2>
          <span className="pk-tag pk-cat">{p.cat}</span>
          {x.ok ? (
            <>
              {p.img ? <div className="pk-im static"><img src={p.img} alt="" /></div> : null}
              <div className="pk-body">{p.body.split("\n").map((t, i) => <p key={i}>{t}</p>)}</div>
              {p.ev ? (
                <div className="pk-evt"><b>{"📅 " + p.ev.date}</b><ul>{p.ev.det.map((d) => <li key={d}>{d}</li>)}</ul></div>
              ) : null}
              {lines ? (
                <div className="pk-rg">{RASI.map((z, i) => <div key={z}><b>{RASI_GLYPH[i] + " " + z}</b>{lines[i]}</div>)}</div>
              ) : null}
            </>
          ) : (
            <>
              <p className="pk-pv">{p.pv}</p>
              {p.img ? <div className="pk-im blur static"><img src={p.img} alt="" /><span className="pk-lk">🔒</span></div> : null}
              {lockBox(p, x)}
            </>
          )}
          {postActions(p, true)}
          {x.ok ? (
            <>
              <h3 className="pk-h3">{"Comments (" + commentCount(p) + ")"}</h3>
              {list.map((c, i) => (
                <div key={i} className="pk-cm">
                  <b>{c.n}</b> <span className="pk-mut">{"· " + (c.me ? "Just now" : "2h ago")}</span>
                  <div>{c.t}</div>
                  <button className="pk-ib" onClick={() => { setReply(i); const el = document.getElementById("pk-ci"); if (el) el.focus(); }}>Reply</button>
                  {c.r.map((q, j) => <div key={j} className="pk-rp"><b>{q.n}</b><div>{q.t}</div></div>)}
                </div>
              ))}
              <div className="pk-cin">
                <input id="pk-ci" className="inp" value={draft} placeholder={reply !== null ? "Write a reply" : "Add a comment"} aria-label="Comment"
                  onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
                <button className="btn-p pk-sm" onClick={send}>Post</button>
              </div>
            </>
          ) : null}
        </article>
      </div>
    );
  };
  const contentsTab = () => {
    const list = POSTS.filter((p) => (cat === "All" || p.cat === cat) && (feed === "Recommended" || (feed === "Following" ? following(p.by) : active(p.by))));
    return (
      <>
        <div className="pk-chips">{FEEDS.map((f) => <button key={f} className={"chip" + (feed === f ? " on" : "")} onClick={() => setFeed(f)}>{f}</button>)}</div>
        <div className="pk-chips">{CATEGORIES.map((f) => <button key={f} className={"chip" + (cat === f ? " on" : "")} onClick={() => setCat(f)}>{f}</button>)}</div>
        <div className="pk-feed">
          {list.length ? list.map(postCard) : (
            <div className="card pk-empty"><b>Nothing here yet</b><p>{feed === "Following" ? "Follow an astrologer to see their posts here." : "Subscribe to an astrologer to see their exclusive posts here."}</p></div>
          )}
        </div>
      </>
    );
  };

  // ---------- Offers ----------
  const offersTab = () => (
    <>
      <h2 className="pk-sec first">Astrologer offers</h2>
      <div className="pk-grid">
        {OFFERS.map((o) => (
          <div key={o.id} className="card pk-card">
            <div className="pk-row"><AstroAvatar id={o.by} size={40} name={nm(o.by)} /><div className="pk-who"><b>{nm(o.by)}</b><small>{o.ty}</small></div></div>
            <h3 className="pk-h3">{o.t}</h3>
            <p className="pk-p">{o.d}</p>
            <div className="pk-mut">{(o.q ? plural(o.q, "question") + " included · " : "") + "Valid " + o.days + " days"}</div>
            <div className="pk-row pk-end">
              <span className="pk-price">{"₹" + o.p}</span><span className="pk-sp" />
              <button className="btn-g pk-sm" onClick={() => setModal({ k: "offer", id: o.id })}>View details</button>
              <button className="btn-p pk-sm" onClick={() => setModal({ k: "buy", id: o.id })}>Purchase</button>
            </div>
          </div>
        ))}
      </div>
      <h2 className="pk-sec">Subscription offers</h2>
      <div className="pk-grid">
        {PLANS.map((p) => {
          const same = active(p.astro) && subs[p.astro].tier === p.tier;
          return (
            <div key={p.astro + p.tier} className="card pk-card">
              <div className="pk-row">
                <AstroAvatar id={p.astro} size={40} name={nm(p.astro)} />
                <div className="pk-who"><b>{nm(p.astro)}</b><small>{"Valid " + p.days + " days"}</small></div>
                <span className="pk-sp" /><span className={"pk-tag pk-v-" + p.tier.toLowerCase()}>{VIS_ICON[p.tier]} {p.tier}</span>
              </div>
              <div className="pk-row pk-end"><span className="pk-price">{"₹" + p.price}</span><span className="pk-mut">{"/ " + p.days + " days"}</span></div>
              <ul className="pk-ben">
                <li>{plural(p.q, "benefit question") + " included"}</li>
                <li>{"Access: " + p.tier + " & Subscribers Only posts"}</li>
              </ul>
              <div className="pk-acts">
                <button className="btn-g pk-sm" onClick={() => setModal({ k: "plan", plan: p })}>View plan</button>
                <button className="btn-p pk-sm" disabled={same} onClick={() => setModal({ k: "plan", plan: p })}>{same ? "Subscribed" : active(p.astro) ? "Change plan" : "Subscribe"}</button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  // ---------- My Benefits ----------
  const benefitList = () => {
    const L = [];
    Object.entries(subs).forEach(([a, s]) => {
      const st = s.st === "Expired" ? "Expired" : "Active";
      const link = nm(a) + " · " + s.tier;
      L.push({ n: "Subscriber predictions", d: "Read Subscribers Only and " + s.tier + " posts.", tot: 0, used: 0, src: 0, link, exp: s.end, st });
      L.push({ n: "Benefit questions", d: "Ask your astrologer directly. Valid " + BENEFIT_DAYS + " days from receipt.", tot: TIER_QUESTIONS[s.tier], used: s.used, src: 0, link, exp: s.end, st });
    });
    if (plat.on) PLATFORM_PERKS.forEach((b) => L.push({ ...b, src: 1, link: "AstroConnect Plus", exp: now + 7 * DAY, st: "Active" }));
    bought.forEach((b) => L.push({ ...b, src: 2 }));
    return L;
  };
  const benefitCard = (b, i) => {
    const rem = b.tot ? b.tot - b.used : 0;
    return (
      <div key={b.n + b.link + i} className="card pk-card">
        <div className="pk-row"><b>{b.n}</b><span className="pk-sp" /><span className={"pk-tag " + (b.st === "Active" ? "pk-ok" : b.st === "Used" ? "pk-warn" : "pk-bad")}>{b.st}</span></div>
        <div className="pk-mut">{b.link}</div>
        <p className="pk-p">{b.d}</p>
        {b.tot ? (
          <>
            <div className="pk-bar"><i style={{ width: (b.used / b.tot) * 100 + "%" }} /></div>
            <div className="pk-mut">{b.tot + " included · " + b.used + " used · " + rem + " remaining"}</div>
          </>
        ) : null}
        <div className="pk-mut">{(b.st === "Expired" ? "Expired on " : "Valid until ") + fmtDate(b.exp)}</div>
      </div>
    );
  };
  const benefitsTab = () => {
    const L = benefitList();
    const groups = ["Astrologer subscription benefits", "Platform subscription benefits", "Purchased offer benefits"];
    const expired = L.filter((b) => b.st === "Expired");
    const live = groups.map((g, i) => ({ g, l: L.filter((b) => b.src === i && b.st !== "Expired") })).filter((x) => x.l.length);
    return (
      <>
        {live.length ? live.map((x, gi) => (
          <React.Fragment key={x.g}>
            <h2 className={"pk-sec" + (gi === 0 ? " first" : "")}>{x.g}</h2>
            <div className="pk-grid">{x.l.map(benefitCard)}</div>
          </React.Fragment>
        )) : (
          <div className="card pk-empty"><b>No active benefits</b><p>Purchase an offer or subscribe to an astrologer to get benefits.</p></div>
        )}
        {expired.length ? (<><h2 className="pk-sec">Expired benefits</h2><div className="pk-grid">{expired.map(benefitCard)}</div></>) : null}
      </>
    );
  };

  // ---------- My Plans ----------
  const plansTab = () => {
    const E = Object.entries(subs);
    return (
      <>
        <h2 className="pk-sec first">Astrologer subscriptions</h2>
        {E.length ? (
          <div className="pk-grid">
            {E.map(([a, s]) => {
              const st = s.st === "Active" && s.end - now < 5 * DAY ? "Expiring" : s.st;
              return (
                <div key={a} className="card pk-card">
                  <div className="pk-row">
                    <AstroAvatar id={Number(a)} size={40} name={nm(a)} />
                    <div className="pk-who"><b>{nm(a)}</b><small>{s.id}</small></div>
                    <span className="pk-sp" /><span className={"pk-tag " + (st === "Active" ? "pk-ok" : st === "Expiring" ? "pk-warn" : "pk-bad")}>{st}</span>
                  </div>
                  <div className="pk-row pk-end"><b>{s.tier + " plan"}</b><span className={"pk-tag pk-v-" + s.tier.toLowerCase()}>{VIS_ICON[s.tier]} {s.tier}</span><span className="pk-sp" /><span className="pk-price">{"₹" + s.price}</span></div>
                  <div className="pk-mut">{fmtDate(s.start) + " to " + fmtDate(s.end)}</div>
                  <div className="pk-mut">{s.auto ? "Auto-renew on" : "Auto-renew off"}</div>
                  <ul className="pk-ben"><li>{plural(TIER_QUESTIONS[s.tier], "benefit question") + " included"}</li><li>{s.tier + " & Subscribers Only posts"}</li></ul>
                  <div className="pk-acts">
                    <button className="btn-p pk-sm" onClick={() => setModal({ k: "manage", a })}>Manage plan</button>
                    <button className="btn-g pk-sm" onClick={() => setModal({ k: "det", a })}>View details</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="card pk-empty"><b>No astrologer subscriptions</b><p>Browse subscription offers to unlock exclusive content.</p><button className="btn-p pk-sm" onClick={goPlans}>View subscription plans</button></div>
        )}
        <h2 className="pk-sec">Platform subscription</h2>
        {plat.on ? (
          <div className="card pk-card pk-narrow">
            <div className="pk-row"><b>AstroConnect Plus</b><span className="pk-sp" /><span className="pk-tag pk-ok">Active</span></div>
            <div className="pk-kv"><span>Price</span><span>{"₹" + PLATFORM_PRICE + " / month"}</span></div>
            <div className="pk-kv"><span>AutoPay</span><span>{plat.autopay ? "On · UPI" : "Off"}</span></div>
            <div className="pk-kv"><span>Next debit</span><span>{plat.autopay ? fmtDate(now + 7 * DAY) : "None"}</span></div>
            <div className="pk-acts">
              <button className="btn-g pk-sm" onClick={() => setModal({ k: "pay", a: "plat" })}>Payment history</button>
              <button className="btn-g pk-sm" onClick={() => { setPlat((p) => ({ ...p, autopay: !p.autopay })); say(plat.autopay ? "AutoPay turned off for AstroConnect Plus" : "AutoPay turned on for AstroConnect Plus"); }}>{plat.autopay ? "Turn off AutoPay" : "Turn on AutoPay"}</button>
            </div>
          </div>
        ) : (
          <div className="card pk-empty"><b>No platform subscription</b><p>AstroConnect Plus is not active on this account.</p></div>
        )}
      </>
    );
  };

  // ---------- Modals ----------
  const modalBody = () => {
    const m = modal;
    const close = <button className="btn-g pk-sm" onClick={() => setModal(null)}>Close</button>;
    if (m.k === "offer" || m.k === "buy") {
      const o = OFFERS.find((x) => x.id === m.id);
      if (m.k === "offer") {
        return (
          <>
            <h2 className="pk-h2">{o.t}</h2>
            <div className="pk-mut">{nm(o.by) + " · " + o.ty}</div>
            <p className="pk-p">{o.d}</p>
            <div className="pk-kv"><span>Included</span><span>{o.q ? plural(o.q, "question") : "Consultation"}</span></div>
            <div className="pk-kv"><span>Validity</span><span>{o.days + " days"}</span></div>
            <div className="pk-kv"><span>Price</span><span>{"₹" + o.p}</span></div>
            <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => setModal({ k: "buy", id: o.id })}>Purchase</button>{close}</div>
          </>
        );
      }
      return (
        <>
          <h2 className="pk-h2">Confirm purchase</h2>
          <p className="pk-p">{o.t + " from " + nm(o.by)}</p>
          <div className="pk-kv"><span>Amount</span><span>{"₹" + o.p}</span></div>
          <div className="pk-acts">
            <button className="btn-p pk-sm" onClick={() => { setBought((b) => b.concat([{ n: o.t, d: o.d, tot: o.q || 1, used: 0, link: nm(o.by), exp: Date.now() + o.days * DAY, st: "Active" }])); setModal(null); say("Purchase successful. Benefit added to My Benefits"); }}>{"Pay ₹" + o.p}</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
        </>
      );
    }
    if (m.k === "plan") {
      const p = m.plan;
      const same = active(p.astro) && subs[p.astro].tier === p.tier;
      return (
        <>
          <h2 className="pk-h2">{nm(p.astro) + " · " + p.tier}</h2>
          <div className="pk-kv"><span>Validity</span><span>{p.days + " days"}</span></div>
          <div className="pk-kv"><span>Price</span><span>{"₹" + p.price}</span></div>
          <div className="pk-kv"><span>Content access</span><span>{p.tier + " & Subscribers Only"}</span></div>
          <div className="pk-kv"><span>Benefit questions</span><span>{p.q + " (valid " + BENEFIT_DAYS + " days)"}</span></div>
          <p className="pk-mut pk-note">Subscribing also follows the astrologer. Auto-renew is off by default.</p>
          <div className="pk-acts">
            <button className="btn-p pk-sm" disabled={same} onClick={() => subscribe(p)}>{same ? "Already subscribed" : "Subscribe for ₹" + p.price}</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
        </>
      );
    }
    if (m.k === "manage") {
      const s = subs[m.a];
      return (
        <>
          <h2 className="pk-h2">Manage plan</h2>
          <div className="pk-mut">{nm(m.a) + " · " + s.tier + " · " + s.id}</div>
          <div className="pk-acts pk-col">
            <button className="btn-p pk-sm" onClick={() => { patchSub(m.a, { st: "Active", end: Math.max(Date.now(), s.end) + PLAN_DAYS * DAY, pay: [{ d: Date.now(), label: s.tier + " · renewal", amt: s.price }].concat(s.pay) }); setModal(null); say("Plan renewed for " + PLAN_DAYS + " more days"); }}>{"Renew · ₹" + s.price}</button>
            {TIER_ORDER.filter((t) => t !== s.tier).map((t) => (
              <button key={t} className="btn-g pk-sm" onClick={() => setModal({ k: "plan", plan: PLANS.find((p) => p.astro === Number(m.a) && p.tier === t) })}>{(TIER_RANK[t] > TIER_RANK[s.tier] ? "Upgrade to " : "Switch to ") + t}</button>
            ))}
            <button className="btn-g pk-sm" onClick={() => { patchSub(m.a, { auto: !s.auto }); setModal(null); say(s.auto ? "Auto-renew turned off" : "Auto-renew turned on"); }}>{s.auto ? "Turn off auto-renew" : "Turn on auto-renew"}</button>
            <button className="btn-g pk-sm" onClick={() => setModal({ k: "pay", a: m.a })}>Payment history</button>
          </div>
          <div className="pk-acts">{close}</div>
        </>
      );
    }
    if (m.k === "det") {
      const s = subs[m.a];
      const rows = [["Subscription ID", s.id], ["Astrologer", nm(m.a)], ["Plan", s.tier], ["Validity", PLAN_DAYS + " days"], ["Price", "₹" + s.price], ["Start", fmtDate(s.start)], ["End", fmtDate(s.end)], ["Renewal", s.auto ? "Auto-renew" : "Manual"], ["Status", s.st]];
      return (
        <>
          <h2 className="pk-h2">Subscription details</h2>
          {rows.map((r) => <div key={r[0]} className="pk-kv"><span>{r[0]}</span><span>{r[1]}</span></div>)}
          <div className="pk-acts">{close}</div>
        </>
      );
    }
    // payment history
    const rows = m.a === "plat"
      ? [[now - 23 * DAY, "AstroConnect Plus", PLATFORM_PRICE], [now - 53 * DAY, "AstroConnect Plus", PLATFORM_PRICE]]
      : subs[m.a].pay.map((x) => [x.d, x.label, x.amt]);
    return (
      <>
        <h2 className="pk-h2">Payment history</h2>
        {rows.map((r, i) => <div key={i} className="pk-kv"><span>{fmtDate(r[0]) + " · " + r[1]}</span><span>{"₹" + r[2] + " ✓"}</span></div>)}
        <div className="pk-acts">{close}</div>
      </>
    );
  };

  const openPost = open ? POSTS.find((p) => p.id === open) : null;
  return (
    <div className="perks-page page">
      <div className="pk-top">
        {openPost ? <button className="btn-g u-16" onClick={() => setOpen(null)}>← Perks &amp; Benefits</button> : null}
        <h1 className="pk-h1">{openPost ? "Content" : "Perks & Benefits"}</h1>
      </div>
      {openPost ? postDetail(openPost) : (
        <div>
          <div className="pk-tabs" role="tablist">
            {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={"pk-tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          {tab === "Offers" ? offersTab() : tab === "My Benefits" ? benefitsTab() : tab === "Contents" ? contentsTab() : plansTab()}
        </div>
      )}
      {modal ? (
        <div className="pk-modal" onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="card pk-sheet" role="dialog" aria-modal="true">{modalBody()}</div>
        </div>
      ) : null}
      {toast ? <div className="pk-toast" role="status">{toast}</div> : null}
    </div>
  );
}

export default Perks;
