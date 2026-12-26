import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import {
  BENEFIT_DAYS, CATEGORIES, COMMENTS_SEED, DAY, OFFERS, PERK_ASTROS, PLANS, PLATFORM_PERKS, PLATFORM_PRICE, POSTS,
  RASI, RASI_GLYPH, TIER_ORDER, TIER_PRICE, TIER_QUESTIONS, TIER_RANK, PLAN_DAYS, fmtDate, rasiLines,
} from "./perksData";
import { usePerkStore, addPurchase, sendQuestion, subscribeTo, renewSub, cancelSub, toggleAuto, togglePlatAuto, isLive, subStatus } from "../../data/perkStore";
import { ASTRO, POSTS as PROFILE_POSTS } from "../../data/mockData";
import { totalErr, limitText } from "../../data/uploadLimits";
import { useSavedJournals, toggleJournal } from "../../data/journalStore";
import { useProfiles, placeText } from "../../data/savedProfiles";
import { fmtD as kFmtD, fmtT as kFmtT } from "../Kundli/kundliData";
import WalletPay, { holdChoices, takeChoices } from "../../components/WalletPay/WalletPay";
import "./Perks.css";
import SubDetails from "./SubDetails";
import BackButton, { useStep, useGoBack } from "../../components/BackButton/BackButton";

const TABS = ["Offers", "My Benefits", "Contents", "My Plans"];
const TAB_OF = { offers: "Offers", benefits: "My Benefits", contents: "Contents", plans: "My Plans" };
const FEEDS = ["Recommended", "Following", "My Subscriptions"];
const VIS_ICON = { Public: "🌐", "Followers Only": "👥", "Subscribers Only": "⭐", Silver: "🥈", Gold: "🥇", Platinum: "💎" };
const nm = (a) => (ASTRO[a] || { name: "Astrologer" }).name; // My Plans can hold a plan with any astrologer
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

const inr = (n) => "₹" + n.toLocaleString("en-IN");
const TN = TIER_ORDER;
const HFILTERS = ["All", "Active", "Expired", "Cancelled"];

// Line icons for the Contents filters
const FICON = {
  Recommended: <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />,
  Following: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.500 2.500-6 6-6s6 2.500 6 6M16 4.800a3.500 3.500 0 010 6.400M18 14.500c2 .8 3 2.800 3 5.500" /></>,
  "My Subscriptions": <path d="M4 8l4 4 4-7 4 7 4-4-1.500 10h-13z" />,
  All: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
  "Daily Predictions": <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400" /></>,
  "Weekly Predictions": <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M8 3v4M16 3v4" /></>,
  "Monthly Predictions": <path d="M19 14.500A8 8 0 119.500 5a6.500 6.500 0 009.500 9.500z" />,
  "Special Events": <path d="M12 4l2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z" />,
};
const Ico = ({ k }) => <svg className="pk-fic" viewBox="0 0 24 24" aria-hidden="true">{FICON[k]}</svg>;

// One styled dropdown: focus stays on the button; arrow keys move through the list, Enter picks, Esc closes.
function FilterDrop({ label, value, all, options, onPick }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const box = useRef(null);
  const id = "pk-fd-" + label.toLowerCase();
  const text = (o) => o.t || o.v;
  const cur = options.findIndex((o) => o.v === value);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, [open]);
  const show = () => { setAt(cur); setOpen(true); };
  const pick = (i) => { onPick(options[i].v); setOpen(false); };
  const onKey = (e) => {
    if (e.key === "Tab") { setOpen(false); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", " ", "Escape"].includes(e.key) || (!open && e.key === "Escape")) return;
    e.preventDefault();
    if (!open) show();
    else if (e.key === "Escape") setOpen(false);
    else if (e.key === "Enter" || e.key === " ") pick(at);
    else setAt(e.key === "Home" ? 0 : e.key === "End" ? options.length - 1 : Math.min(options.length - 1, Math.max(0, at + (e.key === "ArrowDown" ? 1 : -1))));
  };
  return (
    <div ref={box} className={"pk-fd" + (open ? " open" : "") + (value !== all ? " set" : "")}>
      <button type="button" className="pk-fbtn" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label + ": " + text(options[cur])}
        aria-activedescendant={open ? id + "-" + at : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey} onBlur={() => setOpen(false)}>
        <Ico k={value} />
        <span className="pk-ftx"><small>{label}</small><b>{text(options[cur])}</b></span>
        <svg className="pk-far" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open ? (
        <ul id={id} className="pk-fmenu" role="listbox" aria-label={label} onMouseDown={(e) => e.preventDefault()}>
          {options.map((o, i) => (
            <li key={o.v} id={id + "-" + i} role="option" aria-selected={i === cur} className={(i === cur ? "on" : "") + (i === at ? " at" : "")} onMouseEnter={() => setAt(i)} onClick={() => pick(i)}>
              <Ico k={o.v} /><span>{text(o)}</span><em aria-label={plural(o.n, "post")}>{o.n}</em>
              <svg className="pk-fck" viewBox="0 0 24 24" aria-hidden="true">{i === cur ? <path d="M5 12.500l4.500 4.500L19 7.500" /> : null}</svg>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Perks() {
  const app = useApp();
  const navigate = useNavigate();
  const perk = usePerkStore();
  // Ask-a-question form (benefit questions): Write -> Preview -> Sent
  const ASK_EMPTY = { step: "write", text: "", cat: "", lang: "English", pid: "", file: null, qid: null };
  const [ask, setAsk] = useState(ASK_EMPTY);
  const [profiles] = useProfiles();
  const askFile = useRef(null);
  const rel = app.homeRel;
  const { tab: tabParam } = useParams();
  const [query] = useSearchParams();
  const postParam = query.get("post");
  // A post opened by a link (for example from Home) goes back to the page it came from; opened directly, to the Contents list.
  const goBackFromLink = useGoBack("/perks/contents");
  const now = useRef(Date.now()).current;
  // Tabs and an opened post are steps in the browser history, so Back returns to them one at a time.
  const [tab, setTab] = useStep("pkTab", TAB_OF[tabParam] || "Offers");
  const [feed, setFeed] = useState("Recommended");
  const [cat, setCat] = useState("All");
  const [open, setOpen, postIsStep] = useStep("pkPost", POSTS.some((p) => p.id === postParam) ? postParam : null);
  const [reply, setReply] = useState(null);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState({});
  const savedJ = useSavedJournals();
  const [savedOnly, setSavedOnly] = useState(false); // Contents: the save icon shows only the saved posts
  // Saved posts: from Contents, and from astrologer profiles (saved as "ap-<id>", opened on their own page).
  const savedPosts = savedJ.map((id) => POSTS.find((p) => p.id === id) || PROFILE_POSTS.find((p) => "ap-" + p.id === id)).filter(Boolean);
  const [cms, setCms] = useState({});
  const [hf, setHf] = useState("All");
  const subs = perk.subs, plat = perk.plat;
  const [modal, setModal] = useState(() => takeChoices("perks")); // the payment window left open while recharging
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  // Manage Subscription on a profile: that astrologer's Manage plan window opens once (not again on reload).
  useEffect(() => {
    const who = query.get("manage");
    if (who === null) return;
    const s = subs.find((x) => String(x.a) === who && isLive(x, now));
    if (s) setModal({ k: "manage", id: s.id });
    navigate("/perks/plans" + (query.get("focus") ? "?focus=" + query.get("focus") : ""), { replace: true });
  }, []);
  useEffect(() => {
    if (!modal) return undefined;
    const onKey = (e) => { if (e.key === "Escape") setModal(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modal]);

  const say = (m) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 2600); };
  const liveSub = (a) => subs.find((x) => x.a === Number(a) && isLive(x, now));
  const active = (a) => !!liveSub(a);
  const wasExpired = (a) => !liveSub(a) && subs.some((x) => x.a === Number(a) && subStatus(x, now) === "Expired");
  const following = (a) => (rel.follows || []).includes(Number(a)) || active(a);

  // Who can read a post (Public, Followers Only, Subscribers Only, or a tier and above).
  const access = (p) => {
    if (p.vis === "Public") return { ok: true };
    if (p.vis === "Followers Only") return following(p.by) ? { ok: true } : { msg: "Follow this astrologer to access this content.", act: "follow" };
    const s = liveSub(p.by);
    if (!s && wasExpired(p.by)) return { msg: "Your subscription has expired.", ex: true, act: "plans" };
    const ok = p.vis === "Subscribers Only" ? !!s : !!s && TIER_RANK[s.tier] >= TIER_RANK[p.vis];
    return ok ? { ok: true } : { msg: p.vis === "Subscribers Only" ? "Subscribe to access this exclusive content." : p.vis + " membership or above required.", act: "plans" };
  };

  const comments = (p) => cms[p.id] || COMMENTS_SEED.map((c) => ({ ...c, r: c.r.map((r) => ({ ...r, n: nm(p.by) })) }));
  const commentCount = (p) => p.cb + (cms[p.id] || []).reduce((n, c) => n + (c.me ? 1 : 0) + c.r.filter((r) => r.me).length, 0);
  const toggle = (set, cur, id, on, off) => { const v = !cur[id]; set({ ...cur, [id]: v }); say(v ? on : off); };

  const doFollow = (a) => app.homeFollow(Number(a));
  const goPlans = (a) => { setOpen(null); setTab("Offers"); window.scrollTo(0, 0); say("Choose a subscription plan"); setTimeout(() => { const el = document.getElementById("pk-m-" + a) || document.getElementById("pk-mems"); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 60); };

  // ---------- Contents ----------
  const lockLabel = (p, x) => (x.ex ? "Subscription expired" : p.vis === "Followers Only" ? "Followers only" : p.vis === "Subscribers Only" ? "Subscribers only" : p.vis + " members and above");
  const lockBox = (p, x) => (
    <div className="pk-lock">
      <b>{"🔒 " + lockLabel(p, x)}</b>
      <span>{x.msg}</span>
      <div className="pk-acts">
        <button className="btn-p pk-sm" onClick={() => (x.act === "follow" ? doFollow(p.by) : goPlans(p.by))}>{x.act === "follow" ? "Follow astrologer" : "View subscription plans"}</button>
      </div>
    </div>
  );
  const postHead = (p) => (
    <div className="pk-row">
      <AstroAvatar id={p.by} size={40} name={nm(p.by)} />
      <div className="pk-who"><b>{nm(p.by)}</b><small>{p.d}</small></div>
      <span className="pk-sp" />
      {p.vis ? <span className={"pk-tag pk-v-" + p.vis.split(" ")[0].toLowerCase()}>{VIS_ICON[p.vis]} {p.vis}</span> : null}
      {(() => {
        const on = savedJ.includes(p.id);
        return (
          <button className={"pk-bm" + (on ? " on" : "")} aria-pressed={on} aria-label={on ? "Remove from saved posts" : "Save post"} onClick={() => say(toggleJournal(p.id) ? "Post saved" : "Removed from saved posts")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
          </button>
        );
      })()}
    </div>
  );
  const postActions = (p) => {
    const lk = !!liked[p.id];
    return (
      <div className="pk-ft">
        <span className="pk-count">{"♥ " + (p.l + (lk ? 1 : 0)) + " · 💬 " + commentCount(p)}</span>
        <button className={"pk-ib" + (lk ? " on" : "")} onClick={() => setLiked((m) => ({ ...m, [p.id]: !m[p.id] }))}>{lk ? "♥ Unlike" : "♡ Like"}</button>
        <button className="pk-ib" onClick={() => { const el = document.getElementById("pk-ci"); if (el) el.focus(); }}>💬 Comment</button>
        <button className="pk-ib" onClick={() => say("Link copied to clipboard")}>↗ Share</button>
        <button className="pk-ib" onClick={() => say("Thanks, we’ve received your report")}>⚑ Report</button>
      </div>
    );
  };
  // Collapsed post in the list: small picture, two lines of preview, and one main button (Read more, or how to unlock it).
  const postCard = (p) => {
    const x = access(p);
    const locked = !x.ok;
    const lk = !!liked[p.id], likes = p.l + (lk ? 1 : 0), cn = commentCount(p);
    const openIt = () => { setOpen(p.id); setReply(null); window.scrollTo(0, 0); };
    return (
      <article key={p.id} className="card pk-post pk-mini" data-focus={"post-" + p.id}>
        {postHead(p)}
        <div className="pk-mid">
          <div className="pk-mtx">
            <button className="pk-title" onClick={openIt}>{p.t}</button>
            <p className="pk-pv">{p.pv}</p>
            <small className="pk-mcat">{p.cat}</small>
          </div>
          {p.img ? (
            <button className={"pk-im pk-th" + (locked ? " blur" : "")} onClick={openIt} aria-label={"Open " + p.t}>
              <img src={p.img} alt="" />{locked ? <span className="pk-lk">🔒</span> : null}
            </button>
          ) : null}
        </div>
        {locked ? <div className="pk-lkl">{"🔒 " + lockLabel(p, x)}</div> : null}
        <div className="pk-ft">
          <button className={"pk-ib" + (lk ? " on" : "")} aria-pressed={lk} aria-label={"Like, " + plural(likes, "like")} onClick={() => setLiked((m) => ({ ...m, [p.id]: !m[p.id] }))}>{(lk ? "♥ " : "♡ ") + likes}</button>
          <button className="pk-ib" aria-label={"Comments, " + cn} onClick={openIt}>{"💬 " + cn}</button>
          <button className="pk-ib" onClick={() => say("Link copied to clipboard")}>↗ Share</button>
          <span className="pk-sp" />
          {locked
            ? <button className="btn-p pk-sm" onClick={() => (x.act === "follow" ? doFollow(p.by) : goPlans(p.by))}>{x.act === "follow" ? "Follow" : "View plans"}</button>
            : <button className="btn-p pk-sm" aria-label={"Read more: " + p.t} onClick={openIt}>Read more</button>}
        </div>
      </article>
    );
  };
  // A saved post from an astrologer's profile. Its page checks who may read it, so a Subscriber post shows no text here.
  const profileCard = (p) => {
    const openIt = () => navigate("/astro/post?id=" + p.astro + "&post=" + p.id);
    const kind = p.kind === "General" ? "General post" : "Subscriber post";
    return (
      <article key={"ap-" + p.id} className="card pk-post pk-mini">
        {postHead({ id: "ap-" + p.id, by: p.astro, d: kind })}
        <div className="pk-mid"><div className="pk-mtx">
          <button className="pk-title" onClick={openIt}>{p.title}</button>
          {p.kind === "General" ? <p className="pk-pv">{p.text}</p> : null}
          <small className="pk-mcat">{p.cat}</small>
        </div></div>
        <div className="pk-ft"><span className="pk-sp" /><button className="btn-p pk-sm" aria-label={"Read more: " + p.title} onClick={openIt}>Read more</button></div>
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
          {postActions(p)}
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
    const postsFor = (f, c) => POSTS.filter((p) => (c === "All" || p.cat === c) && (f === "Recommended" || (f === "Following" ? following(p.by) : active(p.by))));
    const list = postsFor(feed, cat);
    if (savedOnly) {
      return (
        <>
          <h2 className="pk-sec first">Saved posts</h2>
          <div className="pk-feed">
            {savedPosts.length ? savedPosts.map((p) => (p.astro === undefined ? postCard(p) : profileCard(p))) : <div className="card pk-empty"><b>No saved posts yet</b><p>Tap the save icon on a post to keep it here.</p></div>}
          </div>
        </>
      );
    }
    return (
      <>
        <div className="pk-flt">
          <div className="pk-fbar">
            <FilterDrop label="Show" value={feed} all={FEEDS[0]} onPick={setFeed} options={FEEDS.map((f) => ({ v: f, n: postsFor(f, cat).length }))} />
            <FilterDrop label="Type" value={cat} all="All" onPick={setCat} options={CATEGORIES.map((c) => ({ v: c, t: c === "All" ? "All types" : c, n: postsFor(feed, c).length }))} />
          </div>
          <div className="pk-finfo">
            <span className="pk-fn" role="status">{plural(list.length, "post")}</span>
            {feed !== FEEDS[0] || cat !== "All" ? <button className="pk-ib pk-clr" onClick={() => { setFeed(FEEDS[0]); setCat("All"); }}>Clear</button> : null}
          </div>
        </div>
        <div className="pk-feed">
          {list.length ? list.map(postCard) : (
            <div className="card pk-empty"><b>Nothing here yet</b><p>{cat !== "All" ? "No posts match these filters. Try another type, or tap Clear." : feed === "Following" ? "Follow an astrologer to see their posts here." : "Subscribe to an astrologer to see their exclusive posts here."}</p></div>
          )}
        </div>
      </>
    );
  };

  // ---------- Offers ----------
  const offerCard = (o, feat) => {
    const sv = o.orig > o.p;
    return (
      <article key={o.id} className={"card pk-card" + (feat ? " pk-feat" : "")}>
        <div className="pk-row"><AstroAvatar id={o.by} size={feat ? 56 : 40} name={nm(o.by)} /><div className="pk-who"><b>{nm(o.by)}</b><small>{o.ty}</small></div>{o.badge ? <span className="pk-badge">{o.badge}</span> : null}</div>
        <h3 className="pk-h3">{o.t}</h3>
        <p className="pk-p">{o.d}</p>
        <div className="pk-mut">{o.inc + " · Valid " + o.days + " days"}</div>
        <div className="pk-row pk-end">
          <span className="pk-price">{inr(o.p)}{sv ? <s>{inr(o.orig)}</s> : null}</span>{sv ? <span className="pk-save">{"Save " + inr(o.orig - o.p)}</span> : null}<span className="pk-sp" />
          <button className="btn-g pk-sm" onClick={() => setModal({ k: "offer", id: o.id })}>Details</button>
          <button className="btn-p pk-sm" onClick={() => setModal({ k: "buy", id: o.id })}>Buy</button>
        </div>
      </article>
    );
  };
  const memberCard = (a) => {
    const cur = liveSub(a);
    return (
      <div key={a} className="card pk-card pk-mem" id={"pk-m-" + a}>
        <div className="pk-row"><AstroAvatar id={Number(a)} size={56} name={nm(a)} /><div className="pk-who"><b className="pk-mname">{nm(a)}</b><small>30-day memberships · includes following</small></div></div>
        <div className="pk-tiers">
          {PLANS.filter((p) => p.astro === Number(a)).map((p) => {
            const isCur = !!cur && cur.tier === p.tier, down = !!cur && TIER_RANK[p.tier] < TIER_RANK[cur.tier];
            return (
              <div key={p.tier} className={"pk-tr" + (isCur ? " cur" : "")}>
                <b>{VIS_ICON[p.tier] + " " + p.tier}</b><span className="pk-tp">{inr(p.price)}</span>
                <small>{plural(p.q, "benefit question")}</small><small>{TN.slice(0, TIER_RANK[p.tier]).join(", ") + " posts"}</small>
                <button className={isCur ? "btn-g pk-sm" : "btn-p pk-sm"} disabled={isCur} onClick={() => setModal({ k: "plan", plan: p })}>{isCur ? "Current plan" : cur ? (down ? "Switch" : "Upgrade") : "Subscribe"}</button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  const offersTab = () => (
    <>
      <h2 className="pk-sec first">Astrologer offers</h2>
      {offerCard(OFFERS[0], true)}
      <div className="pk-grid">{OFFERS.slice(1).map((o) => offerCard(o))}</div>
      <h2 className="pk-sec" id="pk-mems">Astrologer memberships</h2>
      {Object.keys(PERK_ASTROS).map(memberCard)}
    </>
  );

  // ---------- My Benefits ----------
  const benefitList = () => {
    const L = [];
    subs.filter((s) => isLive(s, now)).forEach((s) => {
      const link = nm(s.a) + " · " + s.tier, u = perk.subUsed[s.id] || { used: 0, sent: [] };
      L.push({ n: "Subscriber predictions", d: "Read Subscribers Only and " + TN.slice(0, TIER_RANK[s.tier]).join(", ") + " posts.", tot: 0, used: 0, src: 0, link, exp: s.e, st: "Active", act: { type: "read" } });
      L.push({ n: "Benefit questions", d: "Ask your astrologer directly. Valid " + BENEFIT_DAYS + " days from receipt.", tot: TIER_QUESTIONS[s.tier], used: u.used, src: 0, link, exp: s.e, st: u.used >= TIER_QUESTIONS[s.tier] ? "Used" : "Active", sent: u.sent,
        log: [{ d: s.s, t: "Subscription started" }].concat(u.sent.map((x, i) => ({ d: x.at, t: "Question " + (i + 1) + " submitted: " + x.q }))), act: { type: "ask", ref: { kind: "sub", key: s.id, astro: s.a } } });
    });
    if (plat.on) PLATFORM_PERKS.forEach((b) => L.push({ ...b, src: 1, link: "AstroConnect Plus", exp: plat.next, st: "Active", act: { type: b.tot ? "report" : "auto" } }));
    perk.bought.forEach((b) => {
      const st = b.exp <= now ? "Expired" : b.used >= b.tot ? "Used" : "Active";
      L.push({ ...b, src: 2, st, log: [{ d: b.at, t: "Purchased for " + inr(b.price || 0) }].concat((b.sent || []).map((x, i) => ({ d: x.at, t: "Question " + (i + 1) + " submitted: " + x.q }))), act: b.kind === "q" ? { type: "ask", ref: { kind: "pack", id: b.id, astro: b.astro } } : { type: "book" } });
    });
    return L;
  };
  // What you can do with a benefit: ask, book, read or view. The button is disabled, with the reason, once it can't be used.
  const benefitAction = (b, rem) => {
    const act = b.act; if (!act) return null;
    const live = b.st === "Active";
    if (act.type === "auto") return <span className="pk-mut">Applied automatically</span>;
    if (act.type === "ask") {
      const ok = live && rem > 0;
      return (<><button className="btn-p pk-sm" disabled={!ok} onClick={() => { setAsk({ ...ASK_EMPTY, pid: (profiles[0] || {}).id || "" }); setModal({ k: "ask", ref: act.ref, name: b.n }); }}>Ask a question</button>
        {ok ? null : <span className="pk-mut">{b.st === "Expired" ? "This benefit has expired." : "All questions have been used."}</span>}</>);
    }
    if (act.type === "book") return (<><button className="btn-p pk-sm" disabled={!live} onClick={() => navigate("/appt/book")}>Book now</button>{live ? null : <span className="pk-mut">{b.st === "Expired" ? "This benefit has expired." : "Already used."}</span>}</>);
    if (act.type === "report") return <button className="btn-p pk-sm" onClick={() => navigate("/kundli")}>View report</button>;
    if (act.type === "read") return (<><button className="btn-p pk-sm" disabled={!live} onClick={() => { setFeed("My Subscriptions"); setSavedOnly(false); setTab("Contents"); window.scrollTo(0, 0); }}>Read posts</button>{live ? null : <span className="pk-mut">This benefit has expired.</span>}</>);
    return null;
  };
  const benefitCard = (b, i) => {
    const rem = b.tot ? b.tot - b.used : 0;
    return (
      <div key={b.n + b.link + i} data-focus={(b.id ? b.id + " " : "") + "pb-" + String(b.n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")} className={"card pk-card" + (b.st === "Expired" ? " pk-dim" : "")}>
        <div className="pk-row"><b>{b.n}</b><span className="pk-sp" /><span className={"pk-tag " + (b.st === "Active" ? "pk-ok" : b.st === "Used" ? "pk-warn" : "pk-bad")}>{b.st}</span></div>
        <div className="pk-mut">{b.link}</div>
        <p className="pk-p">{b.d}</p>
        {b.tot ? (
          <>
            <div className="pk-seg" role="img" aria-label={b.used + " of " + b.tot + " used"}>{Array.from({ length: b.tot }, (_, j) => (<i key={j} className={j < b.used ? "u" : ""} />))}</div>
            <div className="pk-mut">{b.tot + " included · " + b.used + " used · " + rem + " remaining"}</div>
          </>
        ) : null}
        <div className="pk-mut">{(b.st === "Expired" ? "Expired on " : "Valid until ") + fmtDate(b.exp)}</div>
        <div className="pk-acts">{benefitAction(b, rem)}{b.log && b.log.length > 1 || (b.log && b.log.length && b.src === 2) ? <button className="btn-g pk-sm" onClick={() => setModal({ k: "bhist", b })}>History</button> : null}</div>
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
  const tagOf = (st) => <span className={"pk-tag " + (st === "Active" ? "pk-ok" : "pk-bad")}>{st}</span>;
  const memCard = (s) => {
    const q = TIER_QUESTIONS[s.tier], u = (perk.subUsed[s.id] || { used: 0 }).used;
    return (
      <article key={s.id} className="pk-mcard" data-focus={s.id + " sub-" + s.a + "-" + String(s.tier).toLowerCase()}>
        <div className="pk-row"><AstroAvatar id={s.a} size={56} name={nm(s.a)} /><div className="pk-who"><small>{s.id}</small><b className="pk-mname">{nm(s.a)}</b></div><span className="pk-sp" />{tagOf(subStatus(s, now))}</div>
        <div className="pk-mtier">{VIS_ICON[s.tier] + " " + s.tier + " membership"}</div>
        <div className="pk-mg">
          <div><small>Price</small>{inr(s.p) + " / 30 days"}</div>
          <div><small>Valid</small>{fmtDate(s.s) + " – " + fmtDate(s.e)}</div>
          <div><small>Auto-renew</small>{s.auto ? "On" : "Off"}</div>
          <div><small>Benefit questions</small>{Math.max(0, q - u) + " of " + q + " left"}</div>
        </div>
        <ul className="pk-ben"><li>{plural(q, "benefit question")}</li><li>{TN.slice(0, TIER_RANK[s.tier]).join(", ") + " & Subscribers Only posts"}</li></ul>
        <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => setModal({ k: "manage", id: s.id })}>Manage Plan</button><button className="btn-g pk-sm" onClick={() => setModal({ k: "det", id: s.id })}>View Details</button></div>
      </article>
    );
  };
  const plansTab = () => {
    const act = subs.filter((s) => isLive(s, now));
    const hs = subs.filter((s) => hf === "All" || subStatus(s, now) === hf);
    return (
      <>
        <h2 className="pk-sec first">Astrologer subscriptions</h2>
        {act.length ? <div className="pk-grid">{act.map(memCard)}</div> : (
          <div className="card pk-empty"><b>No active astrologer subscription</b><p>Subscribe to unlock exclusive content and benefit questions.</p><button className="btn-p pk-sm" onClick={() => goPlans()}>View Subscription Plans</button></div>
        )}
        <h2 className="pk-sec">Platform subscription</h2>
        {plat.on ? (
          <div className="card pk-card pk-plat" data-focus="plus">
            <div className="pk-row"><span className="pk-pk" aria-hidden="true">✦</span><div className="pk-who"><b className="pk-mname">AstroConnect Plus</b><small>Platform membership</small></div><span className="pk-sp" /><span className="pk-tag pk-ok">Active</span></div>
            <div className="pk-kv"><span>Price</span><span>{inr(PLATFORM_PRICE) + " / month"}</span></div>
            <div className="pk-kv"><span>AutoPay</span><span>{plat.auto ? "On · Wallet" : "Off"}</span></div>
            <div className="pk-kv"><span>{plat.auto ? "Next debit" : "Benefits end"}</span><span>{fmtDate(plat.next)}</span></div>
            <div className="pk-kv"><span>Includes</span><span>Ad-free reading · Free horoscope report</span></div>
            <div className="pk-acts">
              <button className="btn-g pk-sm" onClick={() => setModal({ k: "pay", f: "plat" })}>Payment History</button>
              <button className={"btn-g pk-sm" + (plat.auto ? " pk-danger" : "")} onClick={() => setModal({ k: "ap" })}>{plat.auto ? "Turn Off AutoPay" : "Turn On AutoPay"}</button>
            </div>
          </div>
        ) : (
          <div className="card pk-empty"><b>No platform subscription</b><p>AstroConnect Plus is not active on this account.</p></div>
        )}
        <div className="pk-row pk-hrow"><h2 className="pk-sec">Subscription history</h2><span className="pk-sp" /><button className="btn-g pk-sm" onClick={() => setModal({ k: "pay", f: "all" })}>All payments</button></div>
        <div className="pk-chips">{HFILTERS.map((f) => <button key={f} className={"chip" + (hf === f ? " on" : "")} aria-pressed={hf === f} onClick={() => setHf(f)}>{f}</button>)}</div>
        <div className="card pk-hist">
          {hs.map((s) => (
            <div key={s.id} className="pk-hr" data-focus={s.id + " sub-" + s.a + "-" + String(s.tier).toLowerCase()}>
              <AstroAvatar id={s.a} size={32} name={nm(s.a)} />
              <div className="pk-who"><b>{VIS_ICON[s.tier] + " " + s.tier + " · " + nm(s.a)}</b><small>{s.id + " · " + fmtDate(s.s) + " – " + fmtDate(s.e) + " · " + inr(s.p)}</small></div>
              <span className="pk-sp" />{tagOf(subStatus(s, now))}
              {isLive(s, now) ? <button className="btn-g pk-sm" onClick={() => setModal({ k: "manage", id: s.id })}>Manage</button> : <button className="btn-g pk-sm" onClick={() => setModal({ k: "renew", id: s.id })}>Renew</button>}
            </div>
          ))}
          {hs.length === 0 ? <div className="pk-hr"><small>No subscriptions in this view.</small></div> : null}
        </div>
      </>
    );
  };
  // ---------- Paying: always from the Wallet ----------
  const paid = useRef(null); // the payment window already paid: a double tap must not pay twice
  const low = (price) => app.walletNow < price;
  // Takes the money and returns the name saved with the payment, or null when nothing was paid.
  const charge = (price, label) => {
    if (paid.current === modal || low(price)) return null;
    paid.current = modal;
    app.walletTxn(-price, { label });
    return "AstroConnect Wallet";
  };
  const payPick = (price) => (
    <>
      <h3 className="pk-dh">Pay with</h3>
      <WalletPay price={price} onLeave={() => holdChoices("perks", modal)} />
    </>
  );
  const doRenew = (id, via) => { if (!via) return; const n = renewSub(id, via); if (n) setModal({ k: "msg", t: "Plan renewed", b: n.tier + " with " + nm(n.a) + " now runs until " + fmtDate(n.e) + ". Paid with " + via + ".", btn: "View My Plans", go: "My Plans" }); };

  // ---------- Modals ----------
  const goTab = (t) => { setModal(null); setOpen(null); setTab(t); window.scrollTo(0, 0); };
  const modalBody = () => {
    const m = modal;
    const close = <button className="btn-g pk-sm" onClick={() => setModal(null)}>Close</button>;
    if (m.k === "offer") {
      const o = OFFERS.find((x) => x.id === m.id);
      return (
        <>
          <div className="pk-row"><AstroAvatar id={o.by} size={56} name={nm(o.by)} /><div><h2 className="pk-h2">{o.t}</h2><div className="pk-mut">{nm(o.by) + " · " + o.ty}</div></div></div>
          <p className="pk-p">{o.d}</p>
          <ul className="pk-ben"><li>{o.inc}</li><li>{"Valid " + o.days + " days from purchase"}</li>{o.q > 0 ? <li>Unused questions expire after 7 days, with no refund</li> : null}<li>Appears in My Benefits after purchase</li></ul>
          <div className="pk-kv"><span>Price</span><span>{inr(o.p)}</span></div>
          <details className="pk-terms"><summary>Terms</summary><p className="pk-mut">Benefits must be used before the validity date. Fully used or expired benefits can’t be used again.</p></details>
          <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => setModal({ k: "buy", id: o.id })}>{"Buy for " + inr(o.p)}</button>{close}</div>
        </>
      );
    }
    if (m.k === "buy") {
      const o = OFFERS.find((x) => x.id === m.id);
      return (
        <>
          <h2 className="pk-h2">Confirm purchase</h2>
          <div className="pk-row"><AstroAvatar id={o.by} size={40} name={nm(o.by)} /><div><b>{o.t}</b><div className="pk-mut">{nm(o.by)}</div></div></div>
          <div className="pk-kv"><span>Original price</span><span>{inr(o.orig)}</span></div>
          <div className="pk-kv"><span>Discount</span><span>{"−" + inr(o.orig - o.p)}</span></div>
          <div className="pk-kv"><b>Total</b><b>{inr(o.p)}</b></div>
          {payPick(o.p)}
          <div className="pk-acts">
            <button className="btn-p pk-sm" disabled={low(o.p)} onClick={() => { const via = charge(o.p, "Offer · " + o.t + " · " + nm(o.by)); if (!via) return; addPurchase(o, via); setModal({ k: "msg", t: "Purchase successful", b: o.t + " is now in My Benefits. Valid until " + fmtDate(Date.now() + o.days * DAY) + ". Paid with " + via + ".", btn: "View My Benefits", go: "My Benefits" }); }}>{"Pay " + inr(o.p)}</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
        </>
      );
    }
    if (m.k === "msg") {
      return (
        <>
          <div className="pk-okc" aria-hidden="true">✓</div>
          <h2 className="pk-h2">{m.t}</h2>
          <p className="pk-p">{m.b}</p>
          <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => goTab(m.go)}>{m.btn}</button><button className="btn-g pk-sm" onClick={() => setModal(null)}>Done</button></div>
        </>
      );
    }
    if (m.k === "ask") {
      const ref = m.ref, who = nm(ref.astro);
      const subTier = ref.kind === "sub" ? (subs.find((x) => x.id === ref.key) || {}).tier : null;
      const total = ref.kind === "pack" ? (perk.bought.find((b) => b.id === ref.id) || {}).tot : TIER_QUESTIONS[subTier];
      const used = ref.kind === "pack" ? (perk.bought.find((b) => b.id === ref.id) || {}).used : (perk.subUsed[ref.key] || {}).used || 0;
      const left = (total || 0) - (used || 0), t = ask.text.trim();
      const person = profiles.find((x) => x.id === ask.pid) || profiles[0] || null;
      const personLine = person ? person.name + " (" + (person.type === "Self" ? "Myself" : person.rel) + ")" : "Myself";
      const ready = t.length >= 10 && ask.cat && left > 0;
      const set = (patch) => setAsk((f) => ({ ...f, ...patch }));
      const steps = (
        <ol className="pk-steps" aria-label="Steps">
          {[["write", "1. Write"], ["preview", "2. Preview"], ["done", "3. Sent"]].map(([k, l]) => <li key={k} className={ask.step === k ? "on" : ""}>{l}</li>)}
        </ol>
      );
      const head = (
        <div className="pk-askhead">
          <AstroAvatar id={ref.astro} size={40} name={who} />
          <div><b>{who}</b><small>{m.name}</small></div>
          <span className="pk-left">{left > 0 ? left + " left" : "None left"}</span>
        </div>
      );
      if (ask.step === "done") {
        return (
          <>
            {steps}
            <div className="pk-sent">
              <span className="pk-sent__ok" aria-hidden="true">✓</span>
              <h2 className="pk-h2">Question sent to {who}</h2>
              <p className="pk-mut">It is free with your {m.name.toLowerCase()} · {left} {left === 1 ? "question" : "questions"} left. You will be notified when {who} answers.</p>
            </div>
            <div className="pk-acts">
              <button className="btn-p pk-sm" onClick={() => { setModal(null); navigate("/text?open=" + ask.qid); }}>View in My Questions</button>
              <button className="btn-g pk-sm" onClick={() => setModal(null)}>Done</button>
            </div>
          </>
        );
      }
      if (ask.step === "preview") {
        return (
          <>
            {steps}
            <h2 className="pk-h2">Check your question</h2>
            {head}
            <dl className="pk-prev">
              <div><dt>Topic</dt><dd>{ask.cat}</dd></div>
              <div><dt>Language</dt><dd>{ask.lang}</dd></div>
              <div><dt>For</dt><dd>{personLine}</dd></div>
              {person ? <div><dt>Birth details</dt><dd>{kFmtD(person.dob) + ", " + kFmtT(person)}{placeText(person) ? ", " + placeText(person) : ""}</dd></div> : null}
              <div><dt>Attachment</dt><dd>{ask.file ? ask.file.name : "None"}</dd></div>
            </dl>
            <p className="pk-qtext">{t}</p>
            <div className="pk-acts">
              <button className="btn-p pk-sm" disabled={!ready} onClick={() => {
                const snap = person ? { name: person.name, rel: person.type === "Self" ? "Myself" : person.rel, dob: person.dob, time: person.unk ? "" : person.time, place: placeText(person), gender: person.gender } : null;
                const qid = sendQuestion(ref, t, m.name, { cat: ask.cat, lang: ask.lang, who: snap, files: ask.file ? [ask.file] : [] });
                set({ step: "done", qid });
              }}>Send question</button>
              <button className="btn-g pk-sm" onClick={() => set({ step: "write" })}>Edit</button>
            </div>
          </>
        );
      }
      return (
        <>
          {steps}
          <h2 className="pk-h2">Ask a question</h2>
          {head}
          <div className="pk-field">
            <span className="pk-flabel">Topic</span>
            <div className="pk-chips" role="group" aria-label="Topic">
              {["Marriage", "Career", "Health", "Wealth", "Family", "Education", "Other"].map((c) => (
                <button key={c} type="button" className={"pk-chip" + (ask.cat === c ? " on" : "")} aria-pressed={ask.cat === c} onClick={() => set({ cat: c })}>{c}</button>
              ))}
            </div>
          </div>
          <div className="pk-row2">
            <label className="pk-field">
              <span className="pk-flabel">Language</span>
              <select className="pk-sel" value={ask.lang} onChange={(e) => set({ lang: e.target.value })}>
                {["English", "Tamil", "Tanglish"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="pk-field">
              <span className="pk-flabel">Who is this for?</span>
              <select className="pk-sel" value={ask.pid} onChange={(e) => set({ pid: e.target.value })}>
                {profiles.map((x) => <option key={x.id} value={x.id}>{x.name + " (" + (x.type === "Self" ? "Myself" : x.rel) + ")"}</option>)}
              </select>
            </label>
          </div>
          <label className="pk-field">
            <span className="pk-flabel">Your question</span>
            <textarea className="pk-ta" rows="5" maxLength={1000} autoFocus value={ask.text} onChange={(e) => set({ text: e.target.value })} placeholder="Example: Is mid-2027 a good time to change jobs? I have an offer in Bengaluru." aria-label="Your question" />
          </label>
          <div className="pk-hintrow">
            <span className="pk-mut">Tip: include dates or the decision you are facing. At least 10 characters.</span>
            <span className="pk-mut">{ask.text.length.toLocaleString("en-IN") + " / 1,000"}</span>
          </div>
          <div className="pk-field">
            <span className="pk-flabel">Attachment <small>(optional)</small></span>
            {ask.file ? (
              <div className="pk-file"><span>{ask.file.name}</span><button type="button" className="pk-link" onClick={() => set({ file: null })}>Remove</button></div>
            ) : (
              <>
              <div className="pk-filerow">
                <button type="button" className="btn-g pk-sm" onClick={() => askFile.current && askFile.current.click()}>Add horoscope or photo</button>
                <button type="button" className="pk-link" onClick={() => set({ file: { name: "sample-birth-chart.png" } })}>Use a sample chart</button>
                <input ref={askFile} type="file" accept=".pdf,image/*" hidden onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return; const err = !/\.(jpe?g|png|webp|pdf)$/i.test(f.name) ? "Choose a PDF, JPG, PNG or WEBP file." : totalErr(0, f); set(err ? { fileErr: err } : { file: { name: f.name, bytes: f.size }, fileErr: "" }); }} />
              </div>
              {ask.fileErr ? <div className="pk-mut pk-need" role="alert">{ask.fileErr}</div> : <div className="pk-mut">{"PDF, JPG, PNG or WEBP. " + limitText}</div>}
              </>
            )}
          </div>
          <div className="pk-acts">
            <button className="btn-p pk-sm" disabled={!ready} onClick={() => set({ step: "preview" })}>Preview</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
          {!ask.cat || t.length < 10 ? <div className="pk-mut pk-need">{!ask.cat ? "Choose a topic" : ""}{!ask.cat && t.length < 10 ? " and " : ""}{t.length < 10 ? "write at least 10 characters" : ""} to continue.</div> : null}
        </>
      );
    }
    if (m.k === "bhist") {
      const b = m.b;
      return (
        <>
          <h2 className="pk-h2">{b.n}</h2>
          <div className="pk-mut">{b.link + " · " + b.st}</div>
          {b.log.map((l, i) => (<div key={i} className="pk-kv"><span>{fmtDate(l.d)}</span><span className="pk-logt">{l.t}</span></div>))}
          <div className="pk-kv"><span>{b.st === "Expired" ? "Expired" : "Valid until"}</span><span>{fmtDate(b.exp)}</span></div>
          <div className="pk-acts">{close}</div>
        </>
      );
    }
    if (m.k === "plan") {
      const p = m.plan, cur = liveSub(p.astro);
      return (
        <>
          <h2 className="pk-h2">{VIS_ICON[p.tier] + " " + p.tier + " with " + nm(p.astro)}</h2>
          <div className="pk-kv"><span>Benefit questions</span><span>{p.q + " (valid " + BENEFIT_DAYS + " days)"}</span></div>
          <div className="pk-kv"><span>Access</span><span>{TN.slice(0, TIER_RANK[p.tier]).join(", ") + " & Subscribers Only"}</span></div>
          <div className="pk-kv"><span>Billing</span><span>{inr(p.price) + " / " + p.days + " days"}</span></div>
          <p className="pk-mut pk-note">{cur ? "This replaces your current " + cur.tier + " plan." : "Subscribing also follows this astrologer. Auto-renew is off by default."}</p>
          {payPick(p.price)}
          <div className="pk-acts">
            <button className="btn-p pk-sm" disabled={low(p.price)} onClick={() => { const via = charge(p.price, p.tier + " subscription · " + nm(p.astro)); if (!via) return; const n = subscribeTo(p.astro, p.tier, via); setModal({ k: "msg", t: "Subscription active", b: p.tier + " with " + nm(p.astro) + " runs until " + fmtDate(n.e) + ". You’re now following them. Paid with " + via + ".", btn: "View My Plans", go: "My Plans" }); }}>{"Pay " + inr(p.price)}</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
        </>
      );
    }
    if (m.k === "renew") {
      const s = subs.find((x) => x.id === m.id);
      if (!s) return <>{close}</>;
      const price = TIER_PRICE[s.tier];
      return (
        <>
          <h2 className="pk-h2">Renew plan</h2>
          <div className="pk-mut">{VIS_ICON[s.tier] + " " + s.tier + " · " + nm(s.a) + " · " + s.id}</div>
          <div className="pk-kv"><span>New end date</span><span>{fmtDate((isLive(s, now) ? s.e : Date.now()) + PLAN_DAYS * DAY)}</span></div>
          <div className="pk-kv"><b>Total</b><b>{inr(price)}</b></div>
          {payPick(price)}
          <div className="pk-acts">
            <button className="btn-p pk-sm" disabled={low(price)} onClick={() => doRenew(s.id, charge(price, s.tier + " subscription renewal · " + nm(s.a)))}>{"Pay " + inr(price)}</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button>
          </div>
        </>
      );
    }
    if (m.k === "manage") {
      const s = subs.find((x) => x.id === m.id);
      if (!s) return <>{close}</>;
      // Every higher tier is an upgrade (lowest first); every lower tier is a downgrade (highest first).
      const ups = TN.slice(TIER_RANK[s.tier]), downs = TN.slice(0, TIER_RANK[s.tier] - 1).reverse();
      const planOf = (t) => PLANS.find((p) => p.astro === s.a && p.tier === t);
      return (
        <>
          <h2 className="pk-h2">Manage plan</h2>
          <div className="pk-mut">{VIS_ICON[s.tier] + " " + s.tier + " · " + nm(s.a) + " · " + s.id}</div>
          <div className="pk-kv"><span>Auto-renew</span><button className={"pk-sw" + (s.auto ? " on" : "")} role="switch" aria-checked={s.auto} aria-label="Auto-renew" onClick={() => toggleAuto(s.id)} /></div>
          <div className="pk-acts pk-col">
            <button className="btn-p pk-sm" onClick={() => setModal({ k: "renew", id: s.id })}>{"Renew +30 days · " + inr(TIER_PRICE[s.tier])}</button>
            {ups.map((t) => <button key={"up-" + t} className="btn-g pk-sm" onClick={() => setModal({ k: "plan", plan: planOf(t) })}>{"Upgrade to " + t}</button>)}
            {downs.map((t) => <button key={"dn-" + t} className="btn-g pk-sm" onClick={() => setModal({ k: "plan", plan: planOf(t) })}>{"Downgrade to " + t}</button>)}
            <button className="btn-g pk-sm" onClick={() => setModal({ k: "det", id: s.id })}>View details</button>
            <button className="btn-g pk-sm pk-danger" onClick={() => setModal({ k: "cx", id: s.id })}>Cancel plan</button>
          </div>
          <div className="pk-acts">{close}</div>
        </>
      );
    }
    if (m.k === "cx") {
      const s = subs.find((x) => x.id === m.id);
      return (
        <>
          <h2 className="pk-h2">{"Cancel " + s.tier + " plan?"}</h2>
          <p className="pk-p">{"Access to " + s.tier + " content and your remaining benefit questions with " + nm(s.a) + " ends now. You will keep following them."}</p>
          <div className="pk-acts">
            <button className="btn-p pk-sm pk-danger" onClick={() => { cancelSub(s.id); setModal(null); say("Plan cancelled. Locked posts are now restricted"); }}>Cancel plan</button>
            <button className="btn-g pk-sm" onClick={() => setModal(null)}>Keep plan</button>
          </div>
        </>
      );
    }
    if (m.k === "det") {
      const s = subs.find((x) => x.id === m.id);
      const card = app.exCards.find((x) => x.id === s.a);
      return <SubDetails sub={s} status={subStatus(s, now)} name={nm(s.a)} spec={card ? card.specLabel : ""} onClose={() => setModal(null)} />;
    }
    if (m.k === "ap") {
      return plat.auto ? (
        <>
          <h2 className="pk-h2">Turn off AutoPay?</h2>
          <p className="pk-p">{"Your Plus benefits stay active until " + fmtDate(plat.next) + ". After that the plan ends unless you renew it."}</p>
          <div className="pk-acts"><button className="btn-p pk-sm pk-danger" onClick={() => { togglePlatAuto(); setModal({ k: "msg", t: "AutoPay turned off", b: "Your Plus benefits stay active until " + fmtDate(plat.next) + ".", btn: "Back to My Plans", go: "My Plans" }); }}>Turn off AutoPay</button><button className="btn-g pk-sm" onClick={() => setModal(null)}>Keep AutoPay</button></div>
        </>
      ) : (
        <>
          <h2 className="pk-h2">Turn on AutoPay?</h2>
          <p className="pk-p">{inr(PLATFORM_PRICE) + " will be taken from your Wallet on " + fmtDate(plat.next) + " and each month after."}</p>
          <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => { togglePlatAuto(); setModal({ k: "msg", t: "AutoPay is on", b: "Next debit on " + fmtDate(plat.next) + ".", btn: "Back to My Plans", go: "My Plans" }); }}>Turn on AutoPay</button><button className="btn-g pk-sm" onClick={() => setModal(null)}>Cancel</button></div>
        </>
      );
    }
    if (m.k === "payd") {
      const x = m.x;
      const isPlat = !!x.pl, isSub = /^SUB-/.test(x.r);
      const sub = isSub ? subs.find((y) => y.id === x.r) : null;
      const offer = !isPlat && !isSub ? OFFERS.find((o) => o.t === x.t) : null;
      const got = offer ? perk.bought.filter((b) => b.n === x.t).sort((a, b) => Math.abs(a.at - x.d) - Math.abs(b.at - x.d))[0] : null;
      const rows = [
        ["Item", x.t],
        ["Type", isPlat ? "AstroConnect Plus" : isSub ? "Astrologer subscription" : "Offer purchase"],
        ["Amount", inr(x.amt) + " · Paid ✓"],
        ["Date", fmtDate(x.d)],
        ["Reference", x.r],
      ];
      if (x.via) rows.splice(3, 0, ["Paid with", x.via]); // older payments have no saved method
      if (sub) rows.push(["Astrologer", nm(sub.a)], ["Plan", VIS_ICON[sub.tier] + " " + sub.tier], ["Valid", fmtDate(sub.s) + " – " + fmtDate(sub.e)], ["Status", subStatus(sub, now)], ["Auto-renew", sub.auto ? "On" : "Off"], ["Benefit questions", String(TIER_QUESTIONS[sub.tier])]);
      if (offer) {
        rows.push(["Offer type", offer.ty], ["Astrologer", nm(offer.by)], ["Includes", offer.inc], ["Valid for", plural(offer.days, "day")]);
        if (got) rows.push(["Used", got.used + " of " + got.tot], [got.exp < now ? "Expired on" : "Valid until", fmtDate(got.exp)]);
      }
      if (isPlat) rows.push(["Price", inr(PLATFORM_PRICE) + " / month"], ["Includes", PLATFORM_PERKS.map((k) => k.n).join(", ")], ["AutoPay", plat.auto ? "On · Wallet" : "Off"], ["Next debit", plat.on ? fmtDate(plat.next) : "—"]);
      return (
        <>
          <h2 className="pk-h2">Payment details</h2>
          {rows.map((r) => <div key={r[0]} className="pk-kv"><span>{r[0]}</span><span>{r[1]}</span></div>)}
          <div className="pk-acts"><button className="btn-p pk-sm" onClick={() => setModal({ k: "pay", f: m.f })}>Back to payments</button>{close}</div>
        </>
      );
    }
    // payment history
    const rows = perk.pay.filter((x) => (m.f === "plat" ? x.pl : true)).slice().sort((x, y) => y.d - x.d);
    return (
      <>
        <h2 className="pk-h2">{m.f === "plat" ? "AstroConnect Plus payments" : "Payment history"}</h2>
        <p className="pk-p pk-mut">Tap a payment to see its full details.</p>
        {rows.map((x, i) => <button key={i} type="button" className="pk-kv pk-pr" aria-label={"Payment details: " + x.t + ", " + inr(x.amt)} onClick={() => setModal({ k: "payd", x, f: m.f })}><span>{fmtDate(x.d) + " · " + x.t}</span><span>{inr(x.amt) + " ✓"}<i aria-hidden="true">›</i></span></button>)}
        <div className="pk-acts">{close}</div>
      </>
    );
  };

  const openPost = open ? POSTS.find((p) => p.id === open) : null;
  return (
    <div className="perks-page page">
      {openPost ? null : <BackButton fallback="/profile" />}
      <div className="pk-top">
        {openPost ? <button className="btn-g u-16" onClick={() => (postIsStep ? navigate(-1) : postParam ? goBackFromLink() : setOpen(null))}>← Perks &amp; Benefits</button> : null}
        <h1 className="pk-h1">{openPost ? "Content" : "Perks & Benefits"}</h1>
      </div>
      {openPost ? postDetail(openPost) : (
        <div>
          <div className="pk-tabrow">
          <div className="pk-tabs" role="tablist">
            {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={"pk-tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          {tab === "Contents" ? <button type="button" className={"pk-savb" + (savedOnly ? " on" : "")} aria-pressed={savedOnly} aria-label={"Saved posts, " + savedPosts.length} title={savedOnly ? "Show all posts" : "Saved posts"} onClick={() => setSavedOnly(!savedOnly)}><svg width="20" height="20" viewBox="0 0 24 24" fill={savedOnly ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg><b>{savedPosts.length}</b></button> : null}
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
