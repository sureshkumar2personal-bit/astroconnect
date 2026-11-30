import React from "react";
import { useApp } from "../../context/AppContext";
import { useSavedAstros, toggleSavedAstro } from "../../data/savedAstroStore";
import "./SaveAstroButton.css";

// Bookmark for saving an astrologer's profile (not a post). Outline = not saved, filled = saved; the state is shared everywhere.
export default function SaveAstroButton({ id, name, label }) {
  const app = useApp();
  const saved = useSavedAstros().includes(id);
  const click = (e) => { e.stopPropagation(); app.homeToast(toggleSavedAstro(id) ? name + " saved to My Astrologers" : name + " removed from saved astrologers"); };
  return (
    <button type="button" className={"sa-bm" + (saved ? " on" : "") + (label ? " lab" : "")} aria-pressed={saved} aria-label={(saved ? "Remove " : "Save ") + name + (saved ? " from saved astrologers" : " to saved astrologers")} onClick={click}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg>
      {label ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
