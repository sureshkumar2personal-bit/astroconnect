import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { useSavedAstros } from "../../data/savedAstroStore";
import "./Following.css";
import { useGoBack } from "../../components/BackButton/BackButton";

const EMPTY_F = { status: "all", rating: "all", spec: "all", lang: "all", exp: "all" };

// My Astrologers: Subscribed on the left, Following on the right. An astrologer who is both is only under Subscribed.
// The save icon at the top shows only the saved ones, without the split.
function Following() {
  const app = useApp();
  const goBack = useGoBack("/profile");
  const navigate = useNavigate();
  const savedIds = useSavedAstros();
  const all = app.relAll;
  const [q, setQ] = useState("");
  const [f, setF] = useState(EMPTY_F);
  const [panel, setPanel] = useState(false);
  const [savedView, setSavedView] = useState(false);

  const saved = all.filter((a) => savedIds.includes(a.id));
  const subscribed = all.filter((a) => a.sub), following = all.filter((a) => a.fol && !a.sub);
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

  const fCount = Object.keys(f).filter((k) => f[k] !== EMPTY_F[k]).length;
  const filtering = !!words.length || fCount > 0;
  const clear = () => { setQ(""); setF(EMPTY_F); };
  const sel = (k, label, opts) => (
    <label className="fa-fld">{label}<select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>{opts.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}</select></label>
  );

  const card = (a) => (
      <article key={a.id} className="fa-card" aria-label={a.name}>
        <AstroRibbons tier={a.sub ? a.tierText : ""} />
        <div className="fa-top">
          <button className="fa-ph" onClick={a.open} aria-label={"View profile of " + a.name + ", " + a.avail}><AstroAvatar id={a.id} size={68} name={a.name} status={a.avail} /></button>
          <div className="fa-id">
            <h3 className="fa-name"><button type="button" onClick={a.open} title={a.name}>{a.name}</button></h3>
            <div className="fa-spec" title={a.spec}>{a.spec}</div>
          </div>
          <SaveAstroButton id={a.id} name={a.name} />
        </div>
      </article>
  );
  // One list with its heading. none: the text when the list is empty without a search or filter.
  const side = (title, list, none) => {
    const shown = list.filter(pass);
    return (
      <section className="fa-side" aria-label={title}>
        <h2 className="fa-h2">{title}<span className="fa-cnt">{shown.length}</span></h2>
        {shown.length ? <div className="fa-grid">{shown.map(card)}</div> : (
          <div className="fa-empty">
            <p>{list.length ? "No match for your search or filters." : none}</p>
            {list.length ? <button className="fa-link" onClick={clear}>Clear</button> : <button className="fa-link" onClick={() => navigate("/explore")}>Explore astrologers</button>}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="following-page page">
      <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
      <header className="fa-head">
        <h1 className="fa-h1">My Astrologers</h1>
        <button type="button" className={"fa-sumbtn fa-savb" + (savedView ? " on" : "")} aria-pressed={savedView} aria-label={"Saved astrologers, " + saved.length} title={savedView ? "Show all" : "Saved astrologers"} onClick={() => setSavedView(!savedView)}><svg width="20" height="20" viewBox="0 0 24 24" fill={savedView ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg><b>{saved.length}</b></button>
      </header>

      <div className="fa-tools">
        <label className="fa-search"><span className="sr-only">Search astrologers</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, specialization or expertise" /></label>
        <button className="fa-fbtn" aria-expanded={panel} onClick={() => setPanel(!panel)}>{fCount ? "Filters (" + fCount + ")" : "Filters"}</button>
      </div>
      {panel ? (
        <div className="fa-panel">
          {sel("status", "Status", [["all", "All"], ["online", "Online"], ["offline", "Offline"]])}
          {sel("rating", "Rating", [["all", "Any rating"], ["4.5", "4.5 and above"], ["4", "4.0 and above"]])}
          {sel("spec", "Specialization", [["all", "All"]].concat(specs.map((x) => [x, x])))}
          {sel("lang", "Language", [["all", "All"]].concat(langs.map((x) => [x, x])))}
          {sel("exp", "Experience", [["all", "Any"], ["5", "5+ years"], ["10", "10+ years"]])}
          {filtering ? <button className="fa-link" onClick={clear}>Clear all</button> : null}
        </div>
      ) : null}

      {savedView ? side("Saved", saved, "No saved astrologers yet. Tap the save icon on an astrologer to keep them here.") : (
        <div className="fa-split">
          {side("Subscribed", subscribed, "No subscriptions yet.")}
          {side("Following", following, "You are not following anyone else yet.")}
        </div>
      )}
    </div>
  );
}

export default Following;
