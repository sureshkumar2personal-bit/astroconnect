import React, { useEffect, useLayoutEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useBlocked } from "../../data/blockStore";
import { useSavedJournals, toggleJournal } from "../../data/journalStore";
import { RASI, RASI_GLYPH, rasiLines } from "../Perks/perksData";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import BackButton from "../../components/BackButton/BackButton";
import { Need, PIC } from "./ProfilePosts";

const TAG = "flex-none rounded-[999px] border px-[10px] py-[3px] text-[13px] font-semibold whitespace-nowrap to-640:px-[8px] to-640:text-[12px] ";
const ACT = "min-h-[44px] rounded-[10px] border-0 bg-transparent px-[10px] py-[8px] font-text text-[14px]/[normal] normal-nums [&:hover]:bg-[rgba(var(--gl),.15)] ", ACT_OFF = ACT + "font-medium text-muted";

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
    <div className="page text-ink">
      <div className="flex flex-col items-start gap-[10px]"><BackButton fallback={profile} /><h1 className="m-0 font-heading text-[40px]/[normal] font-semibold normal-nums to-640:text-[32px]">Content</h1></div>
      <article className="card m-[20px_auto_0] box-border flex w-full max-w-[640px] flex-col p-[16px] [&_p]:m-[0_0_10px] [&_p]:leading-[1.5]">
        <header className="flex items-center gap-[10px] to-640:gap-[6px]">
          <button type="button" className="flex min-w-0 flex-1 items-center gap-[12px] border-0 bg-transparent p-0 text-left text-inherit [font:inherit] [&:hover_b]:text-acc" onClick={() => navigate(profile)}><AstroAvatar id={app.cur.id} size={40} name="" /><span><b className="block text-[16px]">{app.cur.name}</b><small className="block text-[14px] text-subtle">{p.when}</small></span></button>
          <span className={TAG + (p.general ? "border-green text-green" : "border-gold text-gold")}>{(p.general ? "🌐 " : "⭐ ") + p.kind}</span>
          <button type="button" className={"grid h-[44px] w-[44px] flex-none place-items-center rounded-[10px] border-0 bg-transparent p-0 [&:hover]:bg-[rgba(var(--gl),.15)] " + (saved ? "text-acc" : "text-muted")} aria-pressed={saved} aria-label={saved ? "Remove from saved posts" : "Save post"} onClick={() => app.homeToast(toggleJournal(key) ? "Post saved" : "Removed from saved posts")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
          </button>
        </header>
        <h2 className="m-[10px_0_6px] font-heading text-[26px]/[1.25] font-semibold normal-nums">{p.title}</h2>
        <span className={TAG + "m-[4px_0_8px] self-start border-[rgba(var(--ln),.4)] text-subtle"}>{p.cat}</span>
        <div className={PIC + "m-[10px_0_12px] aspect-[16/9] rounded-[14px] " + (p.general ? "bg-[position:86%_42%] bg-[size:auto_150%]" : "bg-[position:53%_30%] bg-[size:auto_170%]")} />
        {p.need ? <div className="rounded-[12px] bg-[rgba(var(--gl),.12)] p-[16px] [&_button]:flex-initial"><Need p={p} /></div> : (
          <>
            {p.body.map((t, i) => <p key={i}>{t}</p>)}
            {p.rasi === undefined ? null : <div className="m-[10px_0] grid grid-cols-[1fr_1fr] gap-[8px] to-640:grid-cols-[1fr]">{rasiLines(p.rasi).map((t, i) => <div key={RASI[i]} className="rounded-[12px] bg-[rgba(var(--gl),.12)] px-[11px] py-[9px] text-[14px]/[1.45]"><b className="block text-em">{RASI_GLYPH[i] + " " + RASI[i]}</b>{t}</div>)}</div>}
            <div className="flex flex-wrap items-center gap-[2px] border-t border-[rgba(var(--ln),.25)] pt-[8px]">
              <span className="mr-auto text-[14px] text-subtle">{"♥ " + p.likes + " · 💬 " + p.comments.length}</span>
              <button type="button" className={p.liked ? ACT + "font-semibold text-acc" : ACT_OFF} aria-pressed={p.liked} onClick={p.like}>{p.liked ? "♥ Liked" : "♡ Like"}</button>
              <button type="button" className={ACT_OFF} onClick={() => field.current.focus()}>💬 Comment</button>
              <button type="button" className={ACT_OFF} onClick={share}>↗ Share</button>
            </div>
            <h3 className="m-[10px_0_4px] font-heading text-[21px]/[normal] font-semibold normal-nums">{"Comments (" + p.comments.length + ")"}</h3>
            {p.comments.length ? <ul className="m-0 list-none p-0">{p.comments.map((c, i) => <li key={i} className="border-t border-[rgba(var(--ln),.25)] px-0 py-[10px] text-[15px] [overflow-wrap:anywhere]"><b className="block">You</b>{c}</li>)}</ul> : <p className="text-[14.5px] text-subtle">No comments yet.</p>}
            <form className="mt-[10px] flex gap-[8px]" onSubmit={(e) => { e.preventDefault(); p.comment(); }}>
              <input ref={field} className="inp min-w-0 flex-1" aria-label={"Comment on " + p.title} placeholder="Add a comment" value={p.draft} onChange={p.onDraft} />
              <button type="submit" className="btn-p flex-none disabled:cursor-not-allowed disabled:opacity-50" disabled={!p.draft.trim()}>Post</button>
            </form>
          </>
        )}
      </article>
    </div>
  );
}
