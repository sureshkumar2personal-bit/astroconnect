import React from "react";
import { useApp } from "../../context/AppContext";
import { useSavedAstros, toggleSavedAstro } from "../../data/savedAstroStore";

// "sa-bm" has no style of its own: pages use the name to place the button.
const BTN = "sa-bm inline-flex h-[40px] min-w-[40px] flex-none cursor-pointer items-center justify-center gap-[6px] border border-solid bg-transparent py-0 font-text text-[14px]/[normal] font-semibold normal-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc2 [&:hover]:bg-[rgba(var(--gl),.15)] ";
const ICON_ONLY = "rounded-[12px] border-transparent px-[8px] ", WITH_WORD = "min-h-[44px] rounded-[999px] border-[rgba(var(--ln),.4)] px-[14px] ";

// Bookmark for saving an astrologer's profile (not a post). Outline = not saved, filled = saved; the state is shared everywhere.
export default function SaveAstroButton({ id, name, label }) {
  const app = useApp();
  const saved = useSavedAstros().includes(id);
  const click = (e) => { e.stopPropagation(); app.homeToast(toggleSavedAstro(id) ? name + " saved to My Astrologers" : name + " removed from saved astrologers"); };
  return (
    <button type="button" className={BTN + (label ? WITH_WORD : ICON_ONLY) + (saved ? "text-gold" : "text-muted")} aria-pressed={saved} aria-label={(saved ? "Remove " : "Save ") + name + (saved ? " from saved astrologers" : " to saved astrologers")} onClick={click}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
      {label ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
