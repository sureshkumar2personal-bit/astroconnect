import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useBlocked } from "../../data/blockStore";
import { useSavedJournals, toggleJournal } from "../../data/journalStore";
import { RASI, RASI_GLYPH, rasiLines } from "../Perks/perksData";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import BackButton from "../../components/BackButton/BackButton";
import { Need } from "./ProfilePosts";
import "./AstrologerProfile.css";
import "./PostPage.css";

// One post of an astrologer on its own page: /astro/post?id=<astrologer>&post=<post>. The full text is given only when the user may read it (D-50).
export default function PostPage() {
  const app = useApp();
  const navigate = useNavigate();
  const [query] = useSearchParams();
  const { state } = useLocation();
  const id = query.get("id"), postId = query.get("post");
  const profile = "/astro?id=" + id;
  const known = /^\d+$/.test(id || "");
  const blocked = useBlocked().some((b) => b.astro === Number(id));
  const savedIds = useSavedJournals();
  const field = useRef(null);
  useLayoutEffect(() => { if (known && app.cur.id !== Number(id) && !app.showAstro(Number(id))) navigate("/explore", { replace: true }); }, [id]);
  const ready = known && app.cur.id === Number(id);
  const p = ready ? app.fp.posts.find((x) => String(x.id) === postId) : null;
  const write = !!(state && state.write) && !!p && !p.need;
  useEffect(() => { window.scrollTo(0, 0); if (write && field.current) field.current.focus(); }, [postId, write]);
  if (!known) return <Navigate to="/explore" replace />;
  if (!ready) return null;
  if (!p || blocked || app.pf.dnd) return <Navigate to={profile} replace />;
  const key = "ap-" + p.id, saved = savedIds.includes(key);
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); app.homeToast("Link copied"); } catch (e) { app.homeToast("Could not copy. Copy the link from the address bar"); }
  };
  return (
    <div className="post-page page">
      <div className="po-top"><BackButton fallback={profile} /><h1>Content</h1></div>
      <article className="card po-card">
        <header className="po-head">
          <button type="button" className="po-by" onClick={() => navigate(profile)}><AstroAvatar id={app.cur.id} size={40} name="" /><span><b>{app.cur.name}</b><small>{p.when}</small></span></button>
          <span className={"po-tag" + (p.general ? " gen" : " sub")}>{(p.general ? "🌐 " : "⭐ ") + p.kind}</span>
          <button type="button" className={"po-save" + (saved ? " on" : "")} aria-pressed={saved} aria-label={saved ? "Remove from saved posts" : "Save post"} onClick={() => app.homeToast(toggleJournal(key) ? "Post saved" : "Removed from saved posts")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
          </button>
        </header>
        <h2>{p.title}</h2>
        <span className="po-tag po-cat">{p.cat}</span>
        <div className={"ps-pic" + (p.general ? "" : " sub")} />
        {p.need ? <div className="po-need"><Need p={p} /></div> : (
          <>
            {p.body.map((t, i) => <p key={i}>{t}</p>)}
            {p.rasi === undefined ? null : <div className="po-rasi">{rasiLines(p.rasi).map((t, i) => <div key={RASI[i]}><b>{RASI_GLYPH[i] + " " + RASI[i]}</b>{t}</div>)}</div>}
            <div className="po-acts">
              <span>{"♥ " + p.likes + " · 💬 " + p.comments.length}</span>
              <button type="button" className={p.liked ? "on" : ""} aria-pressed={p.liked} onClick={p.like}>{p.liked ? "♥ Liked" : "♡ Like"}</button>
              <button type="button" onClick={() => field.current.focus()}>💬 Comment</button>
              <button type="button" onClick={share}>↗ Share</button>
            </div>
            <h3>{"Comments (" + p.comments.length + ")"}</h3>
            {p.comments.length ? <ul className="po-cms">{p.comments.map((c, i) => <li key={i}><b>You</b>{c}</li>)}</ul> : <p className="po-mut">No comments yet.</p>}
            <form className="po-form" onSubmit={(e) => { e.preventDefault(); p.comment(); }}>
              <input ref={field} className="inp" aria-label={"Comment on " + p.title} placeholder="Add a comment" value={p.draft} onChange={p.onDraft} />
              <button type="submit" className="btn-p" disabled={!p.draft.trim()}>Post</button>
            </form>
          </>
        )}
      </article>
    </div>
  );
}
