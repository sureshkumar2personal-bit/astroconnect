import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { POSTS, PERK_ASTROS } from "../Perks/perksData";
import { useSavedJournals, toggleJournal } from "../../data/journalStore";
import "./SavedJournals.css";
import { useGoBack } from "../../components/BackButton/BackButton";

// Saved Astro Journals: journals bookmarked from Perks > Contents. Separate from Saved Posts; saving never follows or subscribes.
function SavedJournals() {
  const navigate = useNavigate();
  const goBack = useGoBack("/profile");
  const ids = useSavedJournals();
  const [toast, setToast] = useState("");
  const tt = useRef(null);
  useEffect(() => () => clearTimeout(tt.current), []);
  const items = ids.map((id) => POSTS.find((p) => p.id === id)).filter(Boolean);
  const remove = (p) => { toggleJournal(p.id); setToast("Removed from Saved Astro Journals"); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(""), 2600); };
  return (
    <div className="sj-page page">
      <div className="sj-wrap">
        <div className="sj-top"><button className="sj-ib" aria-label="Back" onClick={goBack}>←</button><h1>Saved Astro Journals</h1></div>
        <div className="sj-mut">Journals you saved. Saving does not follow or subscribe to the astrologer.</div>
        <section className="sj-list">
          {items.map((p) => (
            <article className="sj-item" key={p.id}>
              <AstroAvatar id={p.by} size={40} name={PERK_ASTROS[p.by].name} />
              <button className="sj-body" onClick={() => navigate("/perks/contents?post=" + p.id)}>
                <span className="sj-t">{p.t}</span>
                <span className="sj-mut">{PERK_ASTROS[p.by].name + " · " + p.cat + " · " + p.d}</span>
              </button>
              <button className="sj-bm" aria-label={"Remove " + p.t + " from Saved Astro Journals"} onClick={() => remove(p)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
              </button>
            </article>
          ))}
          {items.length === 0 ? (
            <div className="sj-empty"><div className="sj-t">No saved journals yet</div><div className="sj-mut">Tap the bookmark on any journal in Contents to save it here.</div><button className="sj-btn" onClick={() => navigate("/perks/contents")}>Browse journals</button></div>
          ) : null}
        </section>
      </div>
      {toast ? <div role="status" className="sj-toast">{toast}</div> : null}
    </div>
  );
}

export default SavedJournals;
