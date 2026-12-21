import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { useSavedAstros, toggleSavedAstro } from "../../data/savedAstroStore";
import { rateOf } from "../../data/instantRates";
import "./Following.css";
import { useGoBack } from "../../components/BackButton/BackButton";

const Star = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" /></svg>);
const REL_FILTERS = ["All", "Following", "Subscribed", "Saved", "Following & Subscribed"];
const EMPTY_F = { status: "all", rating: "all", spec: "all", lang: "all", exp: "all", rel: "All" };
// Follow, Subscribe and Save are independent: the label lists every relationship that is active.
const relOf = (a) => [a.saved ? "Saved" : "", a.sub ? "Subscribed" : "", a.fol ? "Following" : ""].filter(Boolean).join(" · ");

// My Astrologers: "Your Astrologers" (followed, subscribed and/or saved, each shown once) and "Recommended for You" (everyone else).
// Following, subscribing and saving are separate states, so any of them moves a card between the two sections at once.
function Following() {
  const app = useApp();
  const goBack = useGoBack("/profile");
  const navigate = useNavigate();
  const savedIds = useSavedAstros();
  const all = app.relAll.map((a) => ({ ...a, saved: savedIds.includes(a.id) }));
  const [q, setQ] = useState("");
  const [f, setF] = useState(EMPTY_F);
  const [panel, setPanel] = useState(false);
  const [more, setMore] = useState(6);

  const mine = all.filter((a) => a.fol || a.sub || a.saved);
  const others = all.filter((a) => !a.fol && !a.sub && !a.saved);
  const followN = mine.filter((a) => a.fol).length, subN = mine.filter((a) => a.sub).length, savedN = mine.filter((a) => a.saved).length;
  const specs = useMemo(() => Array.from(new Set(all.map((a) => a.specLabel))).sort(), [all]);
  const langs = useMemo(() => Array.from(new Set(all.flatMap((a) => a.langList))).sort(), [all]);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (a) => [a.name, a.specLabel, a.spec].concat(a.expertise, a.topics).join(" ").toLowerCase();
  const pass = (a) => words.every((w) => hay(a).includes(w))
    && (f.status === "all" || (f.status === "online" ? a.avail !== "Offline" : a.avail === "Offline"))
    && (f.rating === "all" || Number(a.ratingAvg) >= Number(f.rating))
    && (f.spec === "all" || a.specLabel === f.spec)
    && (f.lang === "all" || a.langList.includes(f.lang))
    && (f.exp === "all" || a.yearsN >= Number(f.exp));
  const relPass = (a) => f.rel === "All" || (f.rel === "Following" ? a.fol : f.rel === "Subscribed" ? a.sub : f.rel === "Saved" ? a.saved : a.fol && a.sub);
  const yours = mine.filter((a) => pass(a) && relPass(a));

  // Why an astrologer is suggested: only reasons the data supports (shared specialization or topic with your astrologers, rating, new, followers).
  const mySpecs = new Set(mine.map((a) => a.specLabel)), myTopics = new Set(mine.flatMap((a) => a.topics));
  const reasonOf = (a) => {
    if (mySpecs.has(a.specLabel)) return "Similar to your astrologers · " + a.specLabel;
    const t = a.topics.find((x) => myTopics.has(x)); if (t) return "Matches your interest in " + t;
    if (Number(a.ratingAvg) >= 4.6) return "Highly rated · ★ " + a.ratingAvg;
    if (a.isNew) return "New on AstroConnect";
    if (a.followersN >= 5000) return "Popular · " + a.followers.replace(" Followers", "") + " followers";
    return "";
  };
  const score = (a) => (mySpecs.has(a.specLabel) ? 3 : 0) + (a.topics.some((x) => myTopics.has(x)) ? 2 : 0) + (Number(a.ratingAvg) || 0) / 5 + a.followersN / 20000;
  const recs = others.filter(pass).sort((x, y) => score(y) - score(x));

  const fCount = Object.keys(f).filter((k) => f[k] !== EMPTY_F[k]).length;
  const filtering = !!words.length || fCount > 0;
  const clear = () => { setQ(""); setF(EMPTY_F); };
  const setK = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setMore(6); };
  const sel = (k, label, opts) => (
    <label className="fa-fld">{label}<select value={f[k]} onChange={setK(k)}>{opts.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}</select></label>
  );

  const card = (a, rec) => {
    const online = a.avail !== "Offline";
    const reason = rec ? reasonOf(a) : "";
    return (
      <article key={a.id} className={"fa-card" + (rec ? " rec" : "")} aria-label={a.name}>
        <div className="fa-top">
          <button className="fa-ph" onClick={a.open} aria-label={"View profile of " + a.name}><AstroAvatar id={a.id} size={64} name={a.name} /><i className={"fa-dot" + (online ? (a.avail === "Busy" ? " busy" : " on") : "")} /></button>
          <div className="fa-id">
            <h3 className="fa-name">{a.name}</h3>
            <div className="fa-spec">{a.specLabel}</div>
            <div className="fa-stats"><span className="fa-rt"><Star />{a.ratingAvg}<small>{" (" + a.ratingN + ")"}</small></span><span>{a.years}</span><span>{a.followers.replace(" Followers", "") + " followers"}</span></div>
          </div>
          <SaveAstroButton id={a.id} name={a.name} />
        </div>
        <div className="fa-line">
          <span className={"fa-st" + (online ? (a.avail === "Busy" ? " busy" : " on") : "")}>{a.avail}</span>
          {rec ? (reason ? <span className="fa-reason">{reason}</span> : null) : <span className={"fa-rel " + (a.sub ? "sub" : a.fol ? "fol" : "sav")}>{relOf(a)}</span>}
        </div>
        <div className="fa-lang">{a.langList.join(", ")}</div>
        <div className="fa-tags">{a.expertise.slice(0, 3).map((t) => (<span key={t}>{t}</span>))}{a.isNew ? <span className="new">New</span> : null}</div>
        <div className="fa-price">{"Call ₹" + rateOf(a.id, "call") + "/min · Chat ₹" + rateOf(a.id, "chat") + "/min"}<small>{" · min 5 min"}</small></div>
        {!rec && a.sub ? <div className="fa-plan">{a.tierText + " plan · until " + a.until}</div> : null}
        <div className="fa-acts">
          {rec ? (
            <>
              <button className="btn-p fa-b" onClick={a.subscribe}>Subscribe</button>
              <button className="btn-g fa-b" onClick={a.follow}>Follow</button>
              <button className="fa-link" onClick={a.open}>View Profile</button>
            </>
          ) : (
            <>
              <button className="btn-g fa-b" onClick={a.open}>View Profile</button>
              {a.sub ? <button className="btn-g fa-b" onClick={() => navigate("/perks/plans")}>Manage Subscription</button> : null}
              {a.fol ? <button className="fa-link" onClick={a.unfollow}>Unfollow</button> : null}
              {a.saved ? <button className="fa-link" onClick={() => toggleSavedAstro(a.id)}>Remove from Saved</button> : null}
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="following-page page">
      <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
      <header className="fa-head">
        <div>
          <h1 className="fa-h1">My Astrologers</h1>
        </div>
        <div className="fa-summary" aria-label="Summary">
          {[["Following", followN], ["Subscribed", subN], ["Saved", savedN]].map(([label, n]) => (
            <button key={label} type="button" className={"fa-sumbtn" + (f.rel === label ? " on" : "")} aria-pressed={f.rel === label} title={f.rel === label ? "Show all" : "Show only " + label} onClick={() => { setF({ ...f, rel: f.rel === label ? "All" : label }); setMore(6); }}><b>{n}</b> {label}</button>
          ))}
        </div>
      </header>

      <div className="fa-tools">
        <label className="fa-search"><span className="sr-only">Search astrologers</span><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setMore(6); }} placeholder="Search name, specialization or expertise" /></label>
        <button className="fa-fbtn" aria-expanded={panel} onClick={() => setPanel(!panel)}>{fCount ? "Filters (" + fCount + ")" : "Filters"}</button>
      </div>
      {panel ? (
        <div className="fa-panel">
          {sel("status", "Status", [["all", "All"], ["online", "Online"], ["offline", "Offline"]])}
          {sel("rating", "Rating", [["all", "Any rating"], ["4.5", "4.5 and above"], ["4", "4.0 and above"]])}
          {sel("spec", "Specialization", [["all", "All"]].concat(specs.map((x) => [x, x])))}
          {sel("lang", "Language", [["all", "All"]].concat(langs.map((x) => [x, x])))}
          {sel("exp", "Experience", [["all", "Any"], ["5", "5+ years"], ["10", "10+ years"]])}
          {sel("rel", "Relationship (Your Astrologers)", REL_FILTERS.map((x) => [x, x]))}
          {filtering ? <button className="fa-link" onClick={clear}>Clear all</button> : null}
        </div>
      ) : null}

      <section aria-label="Your Astrologers">
        <h2 className="fa-h2">Your Astrologers<span className="fa-cnt">{yours.length}</span></h2>
        {yours.length ? <div className="fa-grid">{yours.map((a) => card(a, false))}</div> : (
          <div className="fa-empty">
            <span className="fa-eico" aria-hidden="true">✦</span>
            <b>{mine.length === 0 ? "You are not following anyone yet" : "No astrologers match your search or filters"}</b>
            <p>{mine.length === 0 ? "Follow, subscribe to or save astrologers to see them here. You can discover astrologers below." : "Try a different search or clear the filters."}</p>
            {mine.length && filtering ? <button className="btn-g fa-b" onClick={clear}>Clear search and filters</button> : null}
          </div>
        )}
      </section>

      <section aria-label="Recommended for You">
        <h2 className="fa-h2">Recommended for You<span className="fa-cnt">{recs.length}</span></h2>
        {recs.length ? (
          <>
            <div className="fa-grid">{recs.slice(0, more).map((a) => card(a, true))}</div>
            {recs.length > more ? <div className="fa-more"><button className="btn-g fa-b" onClick={() => setMore(more + 6)}>{"Show more (" + (recs.length - more) + ")"}</button></div> : null}
          </>
        ) : (
          <div className="fa-empty">
            <span className="fa-eico" aria-hidden="true">✦</span>
            <b>{others.length === 0 ? "No new recommendations right now" : "No recommendations match your search or filters"}</b>
            <p>{others.length === 0 ? "You already follow, subscribe to or have saved every astrologer we can suggest." : "Try a different search or clear the filters."}</p>
            {others.length && filtering ? <button className="btn-g fa-b" onClick={clear}>Clear search and filters</button> : null}
          </div>
        )}
      </section>
    </div>
  );
}

export default Following;
