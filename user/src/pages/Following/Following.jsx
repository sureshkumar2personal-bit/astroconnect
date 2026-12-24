import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { useSavedAstros } from "../../data/savedAstroStore";
import "./Following.css";
import { useGoBack } from "../../components/BackButton/BackButton";

// My Astrologers: Subscribed on top, Following below, all with the same small card: photo, then name and special fields beside it. An astrologer who is both is only under Subscribed.
// The search icon beside the title opens the search box. The save icon at the top shows only the saved ones.
function Following() {
  const app = useApp();
  const goBack = useGoBack("/profile");
  const navigate = useNavigate();
  const savedIds = useSavedAstros();
  const all = app.relAll;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null), iconRef = useRef(null);
  const [savedView, setSavedView] = useState(false);

  const saved = all.filter((a) => savedIds.includes(a.id));
  const subscribed = all.filter((a) => a.sub), following = all.filter((a) => a.fol && !a.sub);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  const clear = () => { setQ(""); setOpen(false); };
  const closeSearch = () => { clear(); iconRef.current?.focus(); };
  // Leaving the search box closes it only when it is empty, so a search in use stays visible
  const onLeave = (e) => { if (!q.trim() && !e.currentTarget.contains(e.relatedTarget)) clear(); };

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (a) => [a.name, a.specLabel, a.spec].concat(a.expertise, a.topics).join(" ").toLowerCase();
  const pass = (a) => words.every((w) => hay(a).includes(w));

  // ribbons: the top space for the ribbon is kept only where a list can have ribbons.
  const card = (a, ribbons) => (
      <article key={a.id} className="fa-card" aria-label={a.name}>
        {ribbons ? <AstroRibbons tier={a.sub ? a.tierText : ""} /> : null}
        <div className="fa-top">
          <button className="fa-ph" onClick={a.open} aria-label={"View profile of " + a.name + ", " + a.avail}><AstroAvatar id={a.id} size={52} name={a.name} status={a.avail} /></button>
          <div className="fa-id">
            <h3 className="fa-name"><button type="button" onClick={a.open} title={a.name}>{a.name}</button></h3>
            <div className="fa-spec" title={a.spec}>{a.spec}</div>
          </div>
          <SaveAstroButton id={a.id} name={a.name} />
        </div>
      </article>
  );
  // One list with its heading. none: the text when the list is empty without a search.
  const group = (title, list, none, ribbons = false) => {
    const shown = list.filter(pass);
    return (
      <section aria-label={title}>
        <h2 className="fa-h2">{title}<span className="fa-cnt">{shown.length}</span></h2>
        {shown.length ? <div className="fa-grid">{shown.map((a) => card(a, ribbons))}</div> : (
          <div className="fa-empty">
            <p>{list.length ? "No match for your search." : none}</p>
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
        <h1 className={"fa-h1" + (open ? " srch" : "")}>My Astrologers</h1>
        <div className={"fa-search" + (open ? " open" : "")} role="search" onBlur={onLeave} onKeyDown={(e) => { if (e.key === "Escape" && open) closeSearch(); }}>
          <button type="button" ref={iconRef} className="fa-sico" aria-expanded={open} aria-label="Search my astrologers" title="Search" onClick={() => (open ? inputRef.current?.focus() : setOpen(true))}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          <input ref={inputRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or field" aria-label="Search by name, specialization or expertise" />
          <button type="button" className="fa-sx" aria-label="Close search" title="Close search" onClick={closeSearch}>✕</button>
        </div>
        <button type="button" className={"fa-sumbtn fa-savb" + (savedView ? " on" : "")} aria-pressed={savedView} aria-label={"Saved astrologers, " + saved.length} title={savedView ? "Show all" : "Saved astrologers"} onClick={() => setSavedView(!savedView)}><svg width="20" height="20" viewBox="0 0 24 24" fill={savedView ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg><b>{saved.length}</b></button>
      </header>

      {savedView ? group("Saved", saved, "No saved astrologers yet. Tap the save icon on an astrologer to keep them here.", true) : (
        <>
          {group("Subscribed", subscribed, "No subscriptions yet.", true)}
          {group("Following", following, "You are not following anyone else yet.")}
        </>
      )}
    </div>
  );
}

export default Following;
