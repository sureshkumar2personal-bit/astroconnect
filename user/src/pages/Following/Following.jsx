import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { useSavedAstros } from "../../data/savedAstroStore";
import { useGoBack } from "../../components/BackButton/BackButton";

// Classes used in more than one place, or long ones that change with the state
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))]";
const LINK = "min-h-[42px] cursor-pointer border-0 bg-transparent px-[6px] py-0 text-[14px] font-semibold text-acc underline underline-offset-[3px]";
const SEARCH_BTN = "grid size-[42px] flex-none cursor-pointer place-items-center rounded-[11px] border-0 bg-transparent p-0 focus-visible:outline-offset-[-3px]";
const SEARCH = "box-border flex h-[44px] min-w-[44px] flex-initial items-center overflow-hidden rounded-[12px] border border-[rgba(var(--ln),.35)] [transition:width_.26s_ease] motion-reduce:[transition:none] [&:hover]:border-acc2 focus-within:border-acc2 ";
const SEARCH_OPEN = "w-[340px] bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] to-640:w-[calc(100%-74px)]";
const SAVED = "ml-auto inline-flex flex-none cursor-pointer items-center gap-[6px] rounded-[999px] border px-[14px] py-[6px] text-[14px] leading-[inherit] [font-variant-numeric:inherit] [font-weight:inherit] [transition:background-color_.15s,border-color_.15s,color_.15s] ";
const SAVED_ON = "border-[#5a3cc0] bg-[#5a3cc0] text-white";
const SAVED_OFF = "border-[rgba(var(--ln),.35)] text-muted [&:hover]:border-acc2 [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))] " + GLASS;
// Phones: the open search takes the place of the title, which stays readable for screen readers
const TITLE_HIDDEN = " to-640:absolute to-640:h-px to-640:w-px to-640:overflow-hidden to-640:[clip-path:inset(50%)]";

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
      <article key={a.id} className="relative flex min-w-0 flex-col gap-[8px] rounded-[18px] border border-[rgba(var(--ln),.28)] bg-[linear-gradient(160deg,color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base)),color-mix(in_srgb,rgb(var(--gl))_5%,var(--glass-base)))] pt-[12px] pr-[10px] pb-[12px] pl-[16px] shadow-[0_6px_20px_rgba(8,4,30,.18)]" aria-label={a.name}>
        {ribbons ? <AstroRibbons tier={a.sub ? a.tierText : ""} /> : null}
        {/* The save icon sits in the bottom right corner, beside the special fields; the medal has the top corner */}
        <div className="relative flex items-center gap-[10px] [&_.sa-bm]:absolute [&_.sa-bm]:right-[-6px] [&_.sa-bm]:bottom-[-9px]">
          <button className="relative flex-none cursor-pointer rounded-[50%] border-0 bg-transparent p-0" onClick={a.open} aria-label={"View profile of " + a.name + ", " + a.avail}><AstroAvatar id={a.id} size={52} name={a.name} status={a.avail} /></button>
          {/* One line each for the name and the special fields; the full text is in the tooltip */}
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <h3 className="m-0 flex font-heading text-[15px]/[1.25] font-semibold lining-nums"><button type="button" className="min-w-0 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-inherit [font:inherit] [&:hover]:underline [&:hover]:underline-offset-[3px]" onClick={a.open} title={a.name}>{a.name}</button></h3>
            <div className="mr-[26px] truncate text-[12px] text-muted" title={a.spec}>{a.spec}</div>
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
        <h2 className="m-0 flex items-center gap-[10px] font-heading text-[20px]/[normal] font-semibold lining-nums">{title}<span className="rounded-[999px] bg-[#5a3cc0] px-[10px] py-[2px] font-text normal-nums text-[13px]/[normal] font-semibold text-white">{shown.length}</span></h2>
        {shown.length ? <div className="mt-[10px] grid grid-cols-4 gap-[12px] to-1000:grid-cols-3 to-720:grid-cols-1 to-720:gap-[10px]">{shown.map((a) => card(a, ribbons))}</div> : (
          <div className="mt-[10px] flex flex-col items-center gap-[6px] rounded-[18px] border border-dashed border-[rgba(var(--ln),.4)] bg-[color-mix(in_srgb,rgb(var(--gl))_6%,var(--glass-base))] px-[18px] py-[30px] text-center">
            <p className="m-0 max-w-[420px] text-muted">{list.length ? "No match for your search." : none}</p>
            {list.length ? <button className={LINK} onClick={clear}>Clear</button> : <button className={LINK} onClick={() => navigate("/explore")}>Explore astrologers</button>}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="page mx-auto my-0 box-border w-full max-w-[1100px] font-text">
      <div><button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button></div>
      <header className="flex min-h-[48px] items-center gap-[12px]">
        <h1 className={"m-0 flex-none font-heading text-[38px]/[normal] font-semibold whitespace-nowrap lining-nums to-720:text-[28px]" + (open ? TITLE_HIDDEN : "")}>My Astrologers</h1>
        <div className={SEARCH + (open ? SEARCH_OPEN : "w-[44px] " + GLASS)} role="search" onBlur={onLeave} onKeyDown={(e) => { if (e.key === "Escape" && open) closeSearch(); }}>
          <button type="button" ref={iconRef} className={SEARCH_BTN + " text-ink"} aria-expanded={open} aria-label="Search my astrologers" title="Search" onClick={() => (open ? inputRef.current?.focus() : setOpen(true))}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          <input ref={inputRef} className={"h-full w-0 min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-[15px] leading-[inherit] [font-variant-numeric:inherit] text-ink shadow-none [font-family:inherit] [font-weight:inherit] [outline:0]! [&::-webkit-search-cancel-button]:hidden" + (open ? "" : " invisible")} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or field" aria-label="Search by name, specialization or expertise" />
          <button type="button" className={SEARCH_BTN + " text-[14px] text-muted" + (open ? "" : " invisible")} aria-label="Close search" title="Close search" onClick={closeSearch}>✕</button>
        </div>
        <button type="button" className={SAVED + (savedView ? SAVED_ON : SAVED_OFF)} aria-pressed={savedView} aria-label={"Saved astrologers, " + saved.length} title={savedView ? "Show all" : "Saved astrologers"} onClick={() => setSavedView(!savedView)}><svg width="20" height="20" viewBox="0 0 24 24" fill={savedView ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z" /></svg><b className="m-0 text-[14px]">{saved.length}</b></button>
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
