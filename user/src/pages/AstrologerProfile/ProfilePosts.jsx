import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import { useApp } from "../../context/AppContext";

export const Ico = ({ d, size = 18, fill = "none" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const HEART = "M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1z";
const BUBBLE = "M12 4a8 8 0 1 1-3.6 15.1L4.5 20l.9-3.7A8 8 0 0 1 12 4z";
const ARROW = "M4 12h15M13 6l6 6-6 6";

// One row of cards that scrolls sideways. pages is 1 when every card fits, and then no arrows or dots are shown.
export function useStrip(count) {
  const ref = useRef(null);
  const [at, setAt] = useState({ page: 0, pages: 1 });
  const step = () => ref.current.clientWidth + (parseFloat(getComputedStyle(ref.current).columnGap) || 0);
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const room = el.scrollWidth - el.clientWidth, pages = room > 4 ? Math.ceil(room / step() - 0.02) + 1 : 1;
    const page = el.scrollLeft >= room - 4 ? pages - 1 : Math.min(pages - 1, Math.round(el.scrollLeft / step()));
    setAt((o) => (o.page === page && o.pages === pages ? o : { page, pages }));
  };
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [count]);
  const go = (d) => ref.current.scrollTo({ left: (at.page + d) * step() });
  return { ref, onScroll: measure, go, ...at };
}
export function Arrow({ strip, dir, what }) {
  const back = dir < 0;
  return <button type="button" className={"ps-arrow " + (back ? "prev" : "next")} aria-label={(back ? "Previous " : "Next ") + what} disabled={back ? strip.page === 0 : strip.page === strip.pages - 1} onClick={() => strip.go(dir)}><Ico d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></button>;
}
export const Dots = ({ strip }) => <span className="ps-dots" aria-hidden="true">{Array.from({ length: strip.pages }, (_, i) => <i key={i} className={i === strip.page ? "on" : ""} />)}</span>;
export const Heading = ({ id, children }) => <h2 id={id} className="ps-title"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" /></svg><span>{children}</span></h2>;

// A window over the page: a native <dialog>, so Esc closes it, Tab stays inside, and the focus returns to the button that opened it.
// shut: a ref that receives the close function, for buttons inside.
export function Win({ title, onClose, shut, children }) {
  const box = useRef(null);
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  const close = () => { box.current.close(); onClose(); };
  if (shut) shut.current = close;
  const outside = (e) => {
    const r = box.current.getBoundingClientRect();
    if (e.target === box.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
  };
  return (
    <dialog className="pm-win lb-win ps-win" aria-labelledby="ps-win-title" ref={box} onCancel={(e) => { e.preventDefault(); close(); }} onMouseDown={outside}>
      <div className="pm-head"><h2 id="ps-win-title">{title}</h2><button type="button" className="pm-x" aria-label="Close" onClick={close}>✕</button></div>
      {children}
    </dialog>
  );
}

const Like = ({ p, onNeed }) => <button type="button" className={"ps-act" + (p.liked ? " on" : "")} aria-pressed={p.liked} onClick={p.need ? onNeed : p.like}><Ico d={HEART} fill={p.liked ? "currentColor" : "none"} />{(p.liked ? "Liked" : "Like") + " · " + p.likes}</button>;
const Picture = ({ p }) => <div className={"ps-pic" + (p.general ? "" : " sub")}><span className="ps-kind">{p.kind}</span></div>;

// What the user must do before reading a post (D-50), with its buttons. before runs first (closes the window). onRead runs after a follow, which opens the post.
export function Need({ p, before, onRead }) {
  const app = useApp();
  const navigate = useNavigate();
  const { id, name } = app.cur;
  const act = (fn) => () => { if (before) before(); fn(); };
  const plan = p.need === "upgrade" ? act(() => navigate("/perks/plans?focus=sub-" + id + "-" + app.planInfo[id].tier.toLowerCase() + "&manage=" + id)) : act(app.fp.openSub);
  return (
    <>
      <p>{p.need === "follow" ? "Follow " + name + " to read this post. Following is free." : p.need === "upgrade" ? "Your plan does not include this post. It is available with " + p.plans + "." : "Subscribe to " + name + " to read this post. Available with " + p.plans + "."}</p>
      <div className="pm-acts">
        {p.need === "follow" ? <button type="button" className="btn-p" onClick={act(() => { app.homeFollow(id); if (onRead) onRead(); })}>Follow</button> : null}
        <button type="button" className={p.need === "follow" ? "btn-g" : "btn-p"} onClick={plan}>{p.need === "upgrade" ? "Upgrade plan" : "Subscribe"}</button>
      </div>
    </>
  );
}
function NeedWindow({ p, onRead, onClose }) {
  const shut = useRef(null);
  return <Win title={p.need === "follow" ? "Follow to read" : p.need === "upgrade" ? "Upgrade to read" : "Subscribe to read"} onClose={onClose} shut={shut}><Need p={p} before={() => shut.current()} onRead={onRead} /></Win>;
}

let leftAt = null; // where the profile was scrolled when a post was opened, for Back
// Opens a post on its own page, or first asks the user to follow or subscribe. Returns [open(post, toWrite), the message window].
function usePostOpen() {
  const navigate = useNavigate();
  const { cur } = useApp();
  const [ask, setAsk] = useState(null); // { p, toWrite }
  const read = (p, toWrite) => { leftAt = { id: cur.id, y: window.scrollY }; navigate("/astro/post?id=" + cur.id + "&post=" + p.id, { state: { write: !!toWrite } }); };
  const open = (p, toWrite) => (p.need ? setAsk({ p, toWrite }) : read(p, toWrite));
  return [open, ask ? <NeedWindow p={ask.p} onRead={() => read(ask.p, ask.toWrite)} onClose={() => setAsk(null)} /> : null];
}

export default function ProfilePosts({ posts }) {
  const strip = useStrip(posts.length);
  const [open, message] = usePostOpen();
  const { cur } = useApp();
  const how = useNavigationType();
  useEffect(() => {
    const at = leftAt;
    leftAt = null;
    if (how !== "POP" || !at || at.id !== cur.id) return undefined;
    const t = setTimeout(() => window.scrollTo(0, at.y)); // after the app's own scroll to the top
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section aria-labelledby="posts-heading" className="ap-section">
      <div className="ps-head">
        <Heading id="posts-heading">Posts</Heading>
        {strip.pages > 1 ? <div className="ps-arrows"><Arrow strip={strip} dir={-1} what="posts" /><Arrow strip={strip} dir={1} what="posts" /></div> : null}
      </div>
      <div className="ps-strip ps-posts" ref={strip.ref} onScroll={strip.onScroll}>
        {posts.map((p) => (
          <article key={p.id} className="ps-card ps-post">
            <Picture p={p} />
            <div className="ps-body">
              <h3><button type="button" className="ps-open" onClick={() => open(p)}>{p.title}</button></h3>
              <p className={p.locked ? "ps-lock" : ""}>{p.locked ? "🔒 " + p.why : p.text}</p>
              <div className="ps-acts">
                <Like p={p} onNeed={() => open(p)} />
                <button type="button" className="ps-act" onClick={() => open(p, true)}><Ico d={BUBBLE} />{"Comment" + (p.comments.length ? " · " + p.comments.length : "")}</button>
                <button type="button" className="ps-act ps-more" aria-label={"Read more: " + p.title} onClick={() => open(p)}>Read more<Ico size={16} d={ARROW} /></button>
              </div>
            </div>
          </article>
        ))}
        {posts.length ? null : <p className="ps-card ps-none">No posts yet.</p>}
      </div>
      {strip.pages > 1 ? <div className="ps-foot"><Dots strip={strip} /></div> : null}
      {message}
    </section>
  );
}
