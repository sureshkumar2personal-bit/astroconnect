import React, { useEffect, useRef, useState } from "react";
import { ICON } from "../Live/liveData";

const Ico = ({ d, size }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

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
    <dialog className="pm-win lb-win" aria-labelledby="lb-title" ref={box} onCancel={(e) => { e.preventDefault(); close(); }} onMouseDown={outside}>
      <div className="pm-head"><h2 id="lb-title">Live now</h2><button type="button" className="pm-x" aria-label="Close" onClick={close}>✕</button></div>
      <ul className="lb-list">
        {lives.map((l) => (
          <li key={l.id}>
            <button type="button" className="lb-row" disabled={!l.eligible} onClick={() => onJoin(l)}>
              <span className="lb-txt"><b>{l.title}</b><small>{l.eligible ? l.audience : l.audience + " only"}</small></span>
              <Ico size={18} d={l.eligible ? "M9 5l7 7-7 7" : ICON.lock} />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="lb-all" onClick={onAll}>See all lives</button>
    </dialog>
  );
}

export default function LiveBadge({ lives, onJoin, onAll }) {
  const [open, setOpen] = useState(false);
  if (!lives.length) return null;
  const label = lives.length + (lives.length === 1 ? " live now" : " lives now");
  return (
    <>
      <button type="button" className="lb-btn" aria-haspopup="dialog" aria-label={label} title={label} onClick={() => setOpen(true)}><Ico size={16} d={ICON.radio} />{lives.length}</button>
      {open ? <LiveList lives={lives} onJoin={onJoin} onAll={onAll} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
