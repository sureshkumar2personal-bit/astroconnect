import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import { useApp } from "../../context/AppContext";

// Tailwind classes also used by the other files of the profile and by the post page
export const SECTION = "flex flex-col gap-[14px]";
export const ROW_HEAD = "flex min-h-[44px] items-center justify-between gap-[12px]", ROW_FOOT = "mt-[14px] flex items-center justify-center gap-[16px]";
// One row that scrolls sideways; add the width of its cards with auto-cols
export const STRIP = "relative m-[-6px] grid grid-flow-col gap-[16px] overflow-x-auto p-[6px] [scroll-padding:6px] [scroll-snap-type:x_mandatory] [scrollbar-width:none] motion-safe:[scroll-behavior:smooth] to-640:auto-cols-[100%] [&::-webkit-scrollbar]:hidden ";
export const CARD = "m-0 box-border min-w-0 snap-start rounded-[16px] border border-[rgba(var(--ln),.22)] bg-(--surf) text-ink shadow-[0_4px_14px_rgba(20,12,60,.12)] ";
export const NONE = CARD + "p-[18px] text-[14px] text-muted!";
export const PIC = "relative flex-none bg-[#1a0f4a] bg-[url(../assets/images/hero.jpg)] bg-no-repeat ";
// Windows over the page
const WIN_BASE = "box-border flex flex-col gap-[14px] overflow-y-auto rounded-[18px] border border-solid border-[rgba(var(--ln),.35)] bg-(--surf) px-[20px] pt-[18px] pb-[20px] font-text text-[15px]/[1.45] font-normal text-ink normal-nums [outline:0] [&_*]:box-border [&_a:focus-visible]:[outline-offset:2px] [&_a:focus-visible]:[outline:2px_solid_var(--acc2)] [&_p]:m-0 [&_p]:text-muted ";
export const WIN = WIN_BASE + "max-h-full w-[min(420px,100%)]", WIN_WIDE = WIN_BASE + "max-h-[calc(100%-32px)] w-[min(560px,calc(100%-24px))]";
export const WIN_POP = " m-auto backdrop:bg-[rgba(8,5,26,.6)]"; // for a native <dialog>
export const WIN_HEAD = "flex items-center justify-between gap-[12px]", WIN_TITLE = "m-0 font-text text-[19px]/[1.3] font-semibold normal-nums";
export const WIN_X = "mr-[-10px] h-[40px] w-[40px] flex-none rounded-[10px] border-0 bg-transparent text-[16px] text-muted";
export const WIN_ACTS = "flex flex-wrap gap-[10px] [&>*]:inline-flex [&>*]:min-h-[44px] [&>*]:flex-auto [&>*]:items-center [&>*]:justify-center [&>*]:px-[16px] [&>*]:py-[8px] [&>*]:font-text [&>*]:text-[15px]/[normal] [&>*]:font-semibold [&>*]:normal-nums [&>*]:no-underline [&>:disabled]:cursor-not-allowed [&>:disabled]:opacity-50";

const ACT = "inline-flex min-h-[44px] items-center gap-[7px] border-0 bg-transparent p-0 font-text text-[14.5px]/[normal] whitespace-nowrap normal-nums [&:hover]:text-acc ", ACT_INK = ACT + "font-medium text-ink";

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
// side: on wide screens the arrow stands beside the row
export function Arrow({ strip, dir, what, side }) {
  const back = dir < 0;
  return <button type="button" className={"grid h-[44px] w-[44px] flex-none place-items-center rounded-[50%] border border-solid border-[rgba(var(--ln),.25)] bg-(--surf) p-0 text-ink shadow-[0_3px_10px_rgba(20,12,60,.18)] disabled:cursor-default disabled:opacity-45" + (side ? " min-[1180px]:absolute min-[1180px]:top-[calc(50%-34px)] " + (back ? "min-[1180px]:left-[-58px]" : "min-[1180px]:right-[-58px]") : "")} aria-label={(back ? "Previous " : "Next ") + what} disabled={back ? strip.page === 0 : strip.page === strip.pages - 1} onClick={() => strip.go(dir)}><Ico d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></button>;
}
export const Dots = ({ strip }) => <span className="flex gap-[10px]" aria-hidden="true">{Array.from({ length: strip.pages }, (_, i) => <i key={i} className={"h-[9px] w-[9px] rounded-[50%] bg-acc" + (i === strip.page ? "" : " opacity-35")} />)}</span>;
export const Heading = ({ id, children }) => <h2 id={id} className="m-0 flex items-center gap-[10px] font-heading text-[24px]/[1.25] font-bold text-ink normal-nums"><svg className="flex-none text-acc" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" /></svg><span className="border-b-[2px] border-acc pb-[3px]">{children}</span></h2>;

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
    <dialog className={WIN_WIDE + WIN_POP} aria-labelledby="ps-win-title" ref={box} onCancel={(e) => { e.preventDefault(); close(); }} onMouseDown={outside}>
      <div className={WIN_HEAD}><h2 id="ps-win-title" className={WIN_TITLE}>{title}</h2><button type="button" className={WIN_X} aria-label="Close" onClick={close}>✕</button></div>
      {children}
    </dialog>
  );
}

const Like = ({ p, onNeed }) => <button type="button" className={ACT_INK + (p.liked ? " [&_svg]:text-[#d6336c]" : "")} aria-pressed={p.liked} onClick={p.need ? onNeed : p.like}><Ico d={HEART} fill={p.liked ? "currentColor" : "none"} />{(p.liked ? "Liked" : "Like") + " · " + p.likes}</button>;
const Picture = ({ p }) => <div className={PIC + "h-[170px] to-640:h-[150px] " + (p.general ? "bg-[position:91%_48%] bg-[size:220%_auto]" : "bg-[position:48%_39%] bg-[size:300%_auto]")}><span className={"absolute top-[14px] left-[14px] rounded-[999px] px-[12px] py-[6px] font-text text-[13px]/[1.2] font-semibold normal-nums " + (p.general ? "bg-[#5a3cc0] text-white" : "bg-[#f3cf74] text-[#2b1c00]")}>{p.kind}</span></div>;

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
      <div className={WIN_ACTS}>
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
    <section aria-labelledby="posts-heading" className={SECTION}>
      <div className={ROW_HEAD}>
        <Heading id="posts-heading">Posts</Heading>
        {strip.pages > 1 ? <div className="flex gap-[10px]"><Arrow strip={strip} dir={-1} what="posts" /><Arrow strip={strip} dir={1} what="posts" /></div> : null}
      </div>
      <div className={STRIP + "auto-cols-[calc((100%-16px)/2)]"} ref={strip.ref} onScroll={strip.onScroll}>
        {posts.map((p) => (
          // The title button covers the whole card, so a click anywhere opens the post; the row of actions stays above it
          <article key={p.id} className={CARD + "relative flex flex-col overflow-hidden [&:has(h3_button:focus-visible)]:[outline-offset:2px] [&:has(h3_button:focus-visible)]:[outline:2px_solid_var(--acc2)]"}>
            <Picture p={p} />
            <div className="flex flex-1 flex-col gap-[6px] px-[18px] pt-[16px] pb-[8px]">
              <h3 className="m-0 font-heading text-[18px]/[1.3] font-semibold normal-nums"><button type="button" className="border-0 bg-transparent p-0 text-left text-inherit [font:inherit] after:absolute after:inset-0 after:content-[''] focus-visible:[outline:0]! [article:hover_&]:text-acc" onClick={() => open(p)}>{p.title}</button></h3>
              <p className={"m-0 line-clamp-2 text-[14.5px]/[1.45] " + (p.locked ? "pb-[10px] text-gold" : "text-muted")}>{p.locked ? "🔒 " + p.why : p.text}</p>
              <div className="relative z-[1] mt-auto flex flex-wrap items-center gap-x-[18px]">
                <Like p={p} onNeed={() => open(p)} />
                <button type="button" className={ACT_INK} onClick={() => open(p, true)}><Ico d={BUBBLE} />{"Comment" + (p.comments.length ? " · " + p.comments.length : "")}</button>
                <button type="button" className={ACT + "ml-auto font-semibold text-acc"} aria-label={"Read more: " + p.title} onClick={() => open(p)}>Read more<Ico size={16} d={ARROW} /></button>
              </div>
            </div>
          </article>
        ))}
        {posts.length ? null : <p className={NONE}>No posts yet.</p>}
      </div>
      {strip.pages > 1 ? <div className={ROW_FOOT}><Dots strip={strip} /></div> : null}
      {message}
    </section>
  );
}
