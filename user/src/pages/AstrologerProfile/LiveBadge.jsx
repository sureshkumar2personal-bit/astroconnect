import React, { useEffect, useRef, useState } from "react";
import { ICON } from "../Live/liveData";
import { WIN, WIN_HEAD, WIN_POP, WIN_TITLE, WIN_X } from "./ProfilePosts";

const Ico = ({ d, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none"><path d={d} /></svg>;

// Live now: a small icon with the number of lives. A click opens the list in a window.
// The window is a native <dialog>: Esc closes it and Tab stays inside. ✕ and a click outside close it too.
function LiveList({ lives, onJoin, onAll, onClose }) {
  const box = useRef(null);
  useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  const close = () => { box.current.close(); onClose(); }; // close() gives the focus back to the icon
  const outside = (e) => {
    const r = box.current.getBoundingClientRect();
    if (e.target === box.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
  };
  return (
    <dialog className={WIN + WIN_POP} aria-labelledby="lb-title" ref={box} onCancel={(e) => { e.preventDefault(); close(); }} onMouseDown={outside}>
      <div className={WIN_HEAD}><h2 id="lb-title" className={WIN_TITLE}>Live now</h2><button type="button" className={WIN_X} aria-label="Close" onClick={close}>✕</button></div>
      <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
        {lives.map((l) => (
          <li key={l.id}>
            <button type="button" className="flex min-h-[56px] w-full items-center justify-between gap-[12px] rounded-[12px] border border-solid border-[rgba(var(--ln),.35)] bg-transparent px-[12px] py-[9px] text-left text-ink [font:inherit] disabled:cursor-not-allowed disabled:opacity-65 [&:hover:not(:disabled)]:bg-[rgba(var(--gl),.15)]" disabled={!l.eligible} onClick={() => onJoin(l)}>
              <span className="flex min-w-0 flex-col gap-[2px]"><b className="text-[15px]/[1.3] font-semibold">{l.title}</b><small className="text-[13px] text-muted">{l.eligible ? l.audience : l.audience + " only"}</small></span>
              <Ico size={18} d={l.eligible ? "M9 5l7 7-7 7" : ICON.lock} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="min-h-[44px] self-center border-0 bg-transparent px-[12px] py-0 font-text text-[15px]/[normal] font-semibold text-acc normal-nums underline [text-underline-offset:3px]" onClick={onAll}>See all lives</button>
    </dialog>
  );
}

export default function LiveBadge({ lives, onJoin, onAll }) {
  const [open, setOpen] = useState(false);
  if (!lives.length) return null;
  const label = lives.length + (lives.length === 1 ? " live now" : " lives now");
  return (
    <>
      <button type="button" className="relative inline-flex min-h-[32px] flex-none items-center gap-[5px] rounded-[999px] border-0 bg-[#c62828] px-[10px] py-0 font-text text-[14px]/[1] font-bold text-white lining-nums after:absolute after:inset-[-6px] after:content-[''] [&:hover]:bg-[#a81f1f]" aria-haspopup="dialog" aria-label={label} title={label} onClick={() => setOpen(true)}><Ico size={16} d={ICON.radio} />{lives.length}</button>
      {open ? <LiveList lives={lives} onJoin={onJoin} onAll={onAll} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
