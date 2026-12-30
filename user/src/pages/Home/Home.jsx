import React, { Fragment, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import heroImg from "../../assets/images/hero.jpg";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import HeroWheel from "../../components/HeroWheel/HeroWheel";
import { astrologyUpdates, panchang } from "./homeData";
import { useInstant } from "../Instant/InstantContext";
import { usePerkStore } from "../../data/perkStore";
import { useBlocked } from "../../data/blockStore";

const PERK_NAMES = { 0: "Meenakshi Iyer", 1: "Arvind Nair", 3: "Karthik Subramanian" };
import { rateOf, offersService } from "../../data/instantRates";


// Tailwind classes used in more than one place. light: gives the light theme's own colour where it differs.
const PAGE = "text-ink font-text text-[15px]/[1.5] [&_*]:box-border";
const DIM = "text-muted light:text-[#5E6866] ";
const LINK_INK = "text-acc light:text-[#0E4D4A] ";
const OUTLINE = "border-[1.5px] border-solid border-acc light:border-[#0E4D4A] ";
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] light:bg-[rgba(255,255,255,.55)] ";
const PANEL = "border border-[rgba(var(--ln),.22)] bg-[color-mix(in_srgb,rgb(var(--gl))_6%,var(--glass-base))] light:border-[rgba(255,255,255,.75)] light:bg-[rgba(255,255,255,.5)] light:shadow-[0_6px_24px_rgba(40,80,170,.14),inset_0_1px_0_rgba(255,255,255,.85)] light:[backdrop-filter:blur(16px)_saturate(1.4)] ";
const SECTION = "flex flex-col gap-[18px]";
const HEAD = "flex items-center justify-between gap-[12px]";
const H2 = "m-0 font-text text-[32px] font-bold to-640:text-[26px]";
const LINK_BASE = "items-center border-0 bg-transparent py-0 font-bold whitespace-nowrap " + LINK_INK, LINK = LINK_BASE + "h-[40px] px-[6px] text-[14.5px] ";
const LINK_BOX = "inline-flex items-center rounded-[12px] bg-transparent px-[14px] py-0 text-[13.5px] font-bold whitespace-nowrap to-640:h-[42px] " + OUTLINE + LINK_INK;
const ACT_FILL = "bg-acc2 text-(--ctaink) light:bg-[#0E4D4A] ", ACT_LINE = GLASS + LINK_INK + OUTLINE + "light:[backdrop-filter:blur(12px)] ";
const ACT_ROW = "h-[34px] rounded-[12px] border-0 px-[14px] py-0 text-[13.5px] font-bold whitespace-nowrap to-640:h-[42px] " + ACT_FILL;
const ROWS = "flex flex-col gap-[12px]";
const ROW = PANEL + "overflow-hidden rounded-[20px]";
const ROW_HEAD = "flex w-full min-w-0 items-center gap-[14px] border-0 bg-transparent px-[18px] py-[14px] text-left text-inherit to-640:gap-[10px] to-640:px-[14px] to-640:py-[12px]";
const ROW_ICON = "flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-green light:bg-[#E5F0E8] light:text-[#2F6B47]";
const ROW_MAIN = "flex min-w-0 flex-1 flex-col gap-[2px]";
const ROW_TITLE = "text-[15.5px] font-bold";
const ROW_SUM = "truncate text-[13.5px] " + DIM;
const BADGE = "rounded-[999px] px-[10px] py-[4px] text-[12px] font-bold whitespace-nowrap to-640:hidden ";
const BADGE_GOLD = "bg-[color-mix(in_srgb,rgb(var(--gd))_10%,var(--glass-base))] text-gold light:bg-[#FBF1DE] light:text-[#7D5E1E]", BADGE_RED = "bg-[#b3261e] text-white", BADGE_QUIET = "bg-[rgba(var(--ln),.22)] text-inherit";
const ARROW = "shrink-0 [transition:transform_.2s_ease] " + DIM, ARROW_RIGHT = "[transform:rotate(-90deg)]";
const TEXT = "m-0 text-[14px]/[1.45]";
const PAN_CELL = "m-0 py-[9px] text-[14.5px] [border-bottom:1px_dashed_rgba(var(--ln),.22)] last-of-type:[border-bottom:0]! light:[border-bottom:1px_dashed_#EFE4CF] ";
const GUIDE = "flex min-w-0 flex-col items-start gap-[14px] rounded-[22px] border border-solid border-[rgba(28,43,42,.05)] p-[18px] text-left text-ink [background-image:radial-gradient(circle_260px_at_100%_0%,rgba(195,169,255,.3),rgba(195,169,255,.1)_45%,transparent_100%)] [backdrop-filter:blur(12px)_saturate(1.15)] [transition:transform_.15s_ease,box-shadow_.15s_ease] to-1024:gap-[10px] active:[transform:translateY(0)_scale(.995)]! light:text-[#1C2B2A] light:shadow-[0_6px_24px_rgba(40,80,170,.14),inset_0_1px_0_rgba(255,255,255,.85)] light:[background-image:radial-gradient(circle_260px_at_100%_0%,rgba(154,124,255,.2),rgba(154,124,255,.07)_45%,transparent_100%)] light:[backdrop-filter:blur(16px)_saturate(1.4)] [&:hover]:shadow-[0_10px_24px_rgba(28,43,42,.1)] [&:hover]:[transform:translateY(-2px)] ";
const LINE = "truncate text-[13px] " + DIM;

const SVC = {
  "Text Question": { desc: "Have a question? Get a personal answer from an astrologer.", bg: "bg-[color-mix(in_srgb,rgb(240,176,96)_13%,var(--glass-base))] light:bg-[rgba(253,240,225,.55)]", ink: "text-[#f0b060] light:text-[#9A5B13]", btn: "bg-[#e9a24a] light:bg-[#8A4E0E]" },
  Appointment: { desc: "Schedule a personal session at your convenient time.", bg: "bg-[color-mix(in_srgb,rgb(120,170,240)_14%,var(--glass-base))] light:bg-[rgba(230,238,248,.55)]", ink: "text-[#8fb8ec] light:text-[#2B5C93]", btn: "bg-[#7fb0ea] light:bg-[#24507F]" },
  Call: { desc: "Talk or chat with an astrologer and get guidance right away.", bg: "bg-[color-mix(in_srgb,rgb(var(--gn))_14%,var(--glass-base))] light:bg-[rgba(229,240,232,.55)]", ink: "text-green light:text-[#2F6B47]", btn: "bg-[#5fd699] light:bg-[#275C3C]" },
  Live: { desc: "Join free live sessions from master astrologers.", bg: "bg-[color-mix(in_srgb,rgb(200,150,236)_14%,var(--glass-base))] light:bg-[rgba(241,233,246,.55)]", ink: "text-[#d0a8ec] light:text-[#6B3F86]", btn: "bg-[#c898ea] light:bg-[#5E3478]" },
};
const ICONS = {
  cal: <><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path><path d="m9 15 2 2 4-4"></path></>,
  q: <><path d="M4 5h16v11H9l-5 4z"></path><path d="M9 10.5h6M12 7.5v6"></path></>,
  rm: <><path d="M12 21c-5-3-8-7-8-12 4 0 6.5 1.5 8 4 1.5-2.5 4-4 8-4 0 5-3 9-8 12z"></path></>,
};
const DAY_MS = 86400000;
const VIS_LABEL = { "Followers Only": "Followers", "Subscribers Only": "Subscribers", Silver: "Silver members", Gold: "Gold members", Platinum: "Platinum members" };

// One "Needs Your Attention" row: a summary line that expands inline to show the details and the action, or opens its page at once (direct).
// The body holds rows (label, value), a short text or a set of choices (new times).
function AttentionItem({ item, open, onToggle }) {
  const m = item.rem; // today's remedy: progress and its actions
  return (
    <article className={ROW + (open ? " flex flex-1 flex-col" : "")}>
      <button className={ROW_HEAD + (open ? " flex-none" : "")} onClick={item.direct || onToggle} aria-expanded={item.direct ? undefined : open}>
        <span className={ROW_ICON} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[item.icon] || ICONS.q}</svg>
        </span>
        <span className={ROW_MAIN}>
          <span className={ROW_TITLE}>{item.label}</span>
          <span className={ROW_SUM}>{item.summary}</span>
          {item.badge ? <span className={"hidden text-[12.5px] to-640:block " + (item.n ? "font-bold text-gold light:text-[#7D5E1E]" : "font-semibold " + DIM)}>{item.badge}</span> : null}
        </span>
        {item.badge ? <span className={BADGE + (item.urgent ? BADGE_RED : item.n ? BADGE_GOLD : BADGE_QUIET)}>{item.badge}</span> : null}
        <svg className={ARROW + (item.direct ? ARROW_RIGHT : open ? "[transform:rotate(180deg)]" : "")} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
      </button>
      {open ? (
        <div className="flex flex-1 flex-col gap-[10px] pt-0 pr-[18px] pb-[12px] pl-[72px] to-640:px-[14px] to-640:pb-[16px]">
          {item.text ? <p className={TEXT}>{item.text}</p> : null}
          {m ? (
            <>
              <p className={TEXT}><b>{m.title}</b></p>
              <div className={"flex items-center gap-[12px] text-[13px] whitespace-nowrap " + DIM}>
                <span className="h-[8px] flex-1 overflow-hidden rounded-[999px] bg-[rgba(var(--ln),.28)]" aria-hidden="true"><i className="block h-full rounded-[999px] bg-acc" style={{ width: Math.round((m.doneN / m.daysN) * 100) + "%" }} /></span>
                <span>{m.doneN + " of " + m.daysN + (m.daysN === 1 ? " day done" : " days done")}</span>
              </div>
              <div className="mt-auto flex items-center gap-[10px] to-640:flex-wrap">
                <button className={ACT_ROW} onClick={m.needsProof ? m.open : m.done}>{m.needsProof ? "Add photo proof" : "Mark as Completed"}</button>
                <button className={LINK_BOX + "h-[34px]"} onClick={m.open}>View</button>
              </div>
            </>
          ) : null}
          {item.rows ? (
            <div className="grid grid-cols-[110px_1fr] gap-x-[12px] gap-y-[6px] text-[14px] to-640:grid-cols-[96px_1fr] [&_span]:text-muted light:[&_span]:text-[#5E6866]">
              {item.rows.map((r, i) => (<Fragment key={i}><span>{r[0]}</span><b>{r[1]}</b></Fragment>))}
            </div>
          ) : null}
          {item.choices && item.choices.length ? (
            <div className="flex flex-wrap gap-[8px]" role="group" aria-label={item.choicesLabel}>
              {item.choices.map((c) => (<button key={c.t} className={LINK_BOX + "h-[38px]"} onClick={c.go}>{c.label}</button>))}
            </div>
          ) : null}
          {item.cta ? (
            <div className="mt-auto flex items-center gap-[10px] to-640:flex-wrap">
              <button className={ACT_ROW} onClick={item.go}>{item.cta}</button>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function Home() {
  const app = useApp();
  const blocked = useBlocked().map((b) => b.astro);
  const inst = useInstant();
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
  const now = app.nowMs;
  const pan = panchang(now);

  const [openKey, setOpenKey] = useState(null);
  const perks = usePerkStore();
  const istDay = (t) => Math.floor((t + 19800000) / DAY_MS);
  const inDays = (t) => istDay(t) - istDay(now); // calendar days in IST (D-28)
  const left = (t) => { const d = inDays(t); return d <= 0 ? "Ends today" : d + (d === 1 ? " day left" : " days left"); };
  const dateOf = (t) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const act = app.homeActions, rem = app.homeRemedies;
  // Always three rows (user, 2026-12-24): remedies, subscription, text question. Several of one kind share its row; with nothing due the row is quiet.
  // One rare extra on top: an appointment cancelled by the astrologer, because the new time or refund is chosen only here.
  // n: how many the row adds to the number in the heading. direct: a tap opens the page at once.
  const endsSoon = (t) => t - now <= 7 * DAY_MS;
  const names = (list) => [...new Set(list)].join(", ");
  const cancelled = act.cancelled.map((c) => ({
    key: "cx" + c.id, icon: "cal", n: 1, urgent: true, label: c.who + " cancelled your appointment", summary: "It was on " + c.dayText + ", " + c.timeText, badge: "Choose now",
    text: (c.times.length ? "Choose a new time at no extra charge, or get" : "Get") + " a full refund of ₹" + c.price + " to your Wallet.", choices: c.times, choicesLabel: "New times", cta: "Get full refund", go: c.refund,
  }));

  const remRow = { key: "rm", icon: "rm", n: rem.length, badge: "Due today",
    ...(rem.length === 1 ? { label: "Today's remedy", summary: rem[0].who + " · Day " + rem[0].dayN + " of " + rem[0].daysN, rem: rem[0] }
      : rem.length ? { label: rem.length + " remedies due today", summary: names(rem.map((m) => m.who)), direct: () => navigate("/remedy?due=today&focus=" + rem.map((m) => "rem-" + m.id).join("|") + "&all=1") }
      : { label: "No remedies due today", summary: "See all your remedies", badge: "", direct: () => navigate("/remedy") }) };

  // A plan with auto-renew on renews by itself, so it is never due.
  const plans = perks.subs.filter((x) => x.st === "Active" && x.e > now).sort((x, y) => x.e - y.e);
  const ending = plans.filter((x) => !x.auto && endsSoon(x.e)), plan = ending[0] || plans[0];
  const planName = (x) => x.tier + " · " + (PERK_NAMES[x.a] || "Astrologer");
  const renews = (t) => { const d = inDays(t); return d <= 0 ? "Renews today" : "Renews in " + d + (d === 1 ? " day" : " days"); };
  const subRow = { key: "sub", icon: "cal", n: ending.length,
    ...(ending.length > 1 ? { label: ending.length + " subscriptions to renew", summary: ending.map(planName).join(", "), badge: left(plan.e), direct: () => navigate("/perks/plans?focus=" + ending.map((x) => x.id).join("|") + "&all=1") }
      : ending.length ? { label: "Renew subscription", summary: planName(plan), badge: left(plan.e), rows: [["Ends on", dateOf(plan.e)]], cta: "View my plans", go: () => navigate("/perks/plans?focus=" + plan.id) }
      : plan ? { label: "Subscription", summary: planName(plan), badge: plan.auto ? renews(plan.e) : left(plan.e), direct: () => navigate("/perks/plans?focus=" + plan.id) }
      : { label: "No active subscription", summary: "Find an astrologer", badge: "", direct: () => navigate("/explore") }) };

  // Paid questions not asked yet: single slots, and question packs (each question counts). A pack is due in its last 7 days.
  const packs = perks.bought.filter((x) => x.kind === "q" && x.exp > now && x.tot - x.used > 0).sort((x, y) => x.exp - y.exp);
  const slots = act.slots.slice().sort((x, y) => x.expiresAt - y.expiresAt), duePacks = packs.filter((x) => endsSoon(x.exp));
  const qN = slots.length + duePacks.reduce((n, x) => n + x.tot - x.used, 0), pack = packs[0];
  const goSlots = () => navigate("/text/purchased?focus=" + slots.map((x) => x.pid).join("|") + "&all=1"), goPacks = () => navigate("/perks/benefits?focus=" + duePacks.map((x) => x.id).join("|") + "&all=1");
  const qRow = { key: "q", icon: "q", n: qN,
    ...(slots.length === 1 && !duePacks.length ? { label: "Submit your question", summary: "Paid Text Question · " + slots[0].who, badge: left(slots[0].expiresAt), direct: slots[0].go } // opens Purchased Slots with this slot expanded
      : !slots.length && packs.length && duePacks.length < 2 ? { label: "Use your benefit", summary: pack.n + " · " + pack.link, badge: left(pack.exp), rows: [["Questions left", pack.tot - pack.used], ["Expires", dateOf(pack.exp)]], cta: "Ask your question", go: () => navigate("/perks/benefits?focus=" + pack.id) }
      : qN ? { label: qN + " questions to submit", summary: names(slots.map((x) => x.who).concat(duePacks.map((x) => x.link))), badge: left(Math.min(...slots.map((x) => x.expiresAt), ...duePacks.map((x) => x.exp))),
        // Slots and packs are listed on two pages, so with both the user picks one.
        ...(slots.length && duePacks.length ? { text: "Choose which one to use.", choicesLabel: "Your paid questions", choices: [
          { t: "slots", label: "Paid Text Question · " + left(slots[0].expiresAt), go: slots.length === 1 ? slots[0].go : goSlots },
          { t: "packs", label: (duePacks.length === 1 ? duePacks[0].n : "Question packs") + " · " + left(duePacks[0].exp), go: duePacks.length === 1 ? () => navigate("/perks/benefits?focus=" + duePacks[0].id) : goPacks },
        ] } : { direct: slots.length ? goSlots : goPacks }) }
      : { label: "No question waiting", summary: "Ask an astrologer", badge: "", direct: () => navigate("/text/new") }) };

  const attention = cancelled.concat(remRow, subRow, qRow);
  const attCount = attention.reduce((n, x) => n + x.n, 0);
  // An opened row fills the section and hides the others until it is closed.
  const opened = attention.find((x) => x.key === openKey && !x.direct);
  const attShown = opened ? [opened] : attention;

  // ----- Get Guidance Your Way -----
  const svcGo = (name) => (app.services.find((v) => v.name === name) || {}).go || app.goServices;
  const guide = [
    { ...SVC["Text Question"], title: "Ask an Astrologer", label: "Ask Question", go: () => navigate("/text/new"), isText: true },
    { ...SVC.Appointment, title: "Appointment", label: "Book Appointment", go: svcGo("Appointment"), isAppt: true },
    { ...SVC.Call, title: "Instant Call & Chat", label: "Connect Now", go: () => navigate("/services/call"), isCall: true },
    { ...SVC.Live, title: "Live", label: "Watch Live", go: () => navigate("/services/live"), isLive: true },
  ];

  // ----- Astrologers Available Now -----
  const astros = app.homeAvail.map((a) => ({
    id: a.id, name: a.name, spec: a.spec, status: a.avail || "Online", busy: a.avail === "Busy",
    langs: a.langList.join(", "), years: a.yearsN, rating: a.ratingAvg, reviews: a.ratingN, kinds: ["call", "chat"].map((k) => ({ k, name: k === "call" ? "Call" : "Chat", takes: offersService(a.id, k), go: () => inst.begin(a, k) })),
    fol: a.fol, tier: a.sub ? (app.planInfo[a.id] || {}).tier : "", open: a.open,
  }));

  // ----- Astrology Updates (none from blocked astrologers) -----
  const updates = astrologyUpdates(app.homeRel, now, 3, blocked);

  return (
    <div className="page">
      <div className={PAGE}>
<main className="mx-auto my-0 flex max-w-[1200px] flex-col gap-[40px] px-[32px] pt-[32px] pb-[56px] to-1024:px-[24px] to-1024:pt-[24px] to-1024:pb-[48px] to-640:gap-[28px] to-640:px-[16px] to-640:pt-[18px] to-640:pb-[56px]">
  <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-[20px] to-1024:grid-cols-1">
    <section className="relative flex min-h-[260px] flex-col justify-between gap-[20px] overflow-hidden rounded-[28px] bg-[#0E4D4A] p-[32px] text-white shadow-[0_14px_30px_rgba(14,77,74,.18)] to-640:min-h-0 to-640:p-[22px] light:border light:border-[rgba(255,255,255,.8)] light:bg-[#cfe0ff] light:text-[#1d1440] light:shadow-[0_6px_24px_rgba(40,80,170,.18)]">
      <img src={heroImg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center light:hidden" />
      <HeroWheel />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,10,38,.78),rgba(14,10,38,.35)_55%,rgba(14,10,38,.05))] light:bg-[linear-gradient(90deg,rgba(255,255,255,.62),rgba(255,255,255,.25)_50%,rgba(255,255,255,0)_70%)]" />
      <div className="relative flex flex-col gap-[4px]">
        <div className="flex flex-wrap items-center gap-[10px]">
          <span className="text-[15px] text-[#CFE3DF] light:text-[#3d3566]">{greeting},</span>
        </div>
        <h1 className="m-0 font-text text-[44px]/[1.05] font-bold to-640:text-[34px]">{app.pname}{" "}<span aria-hidden="true">🙏</span></h1>
      </div>
      <div className="relative flex max-w-[460px] flex-col gap-[12px]">
        <span className="h-[2px] w-[44px] rounded-[2px] bg-[linear-gradient(90deg,#E8C987,rgba(232,201,135,0))] light:bg-[linear-gradient(90deg,#8a5a12,rgba(138,90,18,0))]" aria-hidden="true" />
        <p className="relative m-0 [font-family:'Cormorant_Garamond',Georgia,'Times_New_Roman',serif] text-[34px]/[1.18] font-semibold tracking-[.2px] italic [text-shadow:0_2px_14px_rgba(14,10,38,.55)] to-1024:text-[27px] light:[text-shadow:none]"><span className="mr-[4px] align-[-.12em] text-[1.25em] leading-[0] text-[#E8C987] light:text-[#3d3566]" aria-hidden="true">“</span>A calm mind is a quiet strength.</p>
      </div>
    </section>
    <section id="home-astro" className={PANEL + "flex min-w-0 flex-col gap-[12px] rounded-[22px] p-[22px] to-640:p-[18px]"} aria-label="Today's Astrology">
      <div className="flex items-center justify-between gap-[10px]">
        <h2 className="m-0 font-text text-[28px]/[normal] font-bold normal-nums to-640:text-[22px]">Today's Astrology</h2>
      </div>
      <div className={"text-[14px] " + DIM}>{pan.dayText} · {pan.dateText}</div>
      <dl className="m-0 grid flex-1 grid-cols-[auto_1fr] content-between gap-x-0">
        {pan.rows.map((r) => (<Fragment key={r[0]}><dt className={PAN_CELL + "pr-[24px] " + DIM}>{r[0]}</dt><dd className={PAN_CELL + "text-right font-bold"}>{r[1]}</dd></Fragment>))}
      </dl>
    </section>
  </div>
  <div className="grid grid-cols-2 items-stretch gap-[24px] to-1024:grid-cols-1">
  <section className={SECTION + " min-w-0"}>
    <div className={HEAD}>
      <h2 className={H2}>Needs Your Attention{attCount ? <span className="ml-[12px] box-border inline-block min-w-[28px] rounded-[999px] bg-[#5a3cc0] px-[8px] py-0 text-center align-middle text-[15px]/[28px] text-white to-640:ml-[8px]" aria-label={attCount + (attCount === 1 ? " item" : " items")}>{attCount}</span> : null}</h2>
    </div>
    <div className={ROWS + (opened ? " flex-1" : "")}>
      {attShown.map((x) => (<AttentionItem key={x.key} item={x} open={x === opened} onToggle={() => setOpenKey(x === opened ? null : x.key)} />))}
    </div>
  </section>
  <section className={SECTION + " min-w-0"}>
    <div className={HEAD}>
      <h2 className={H2}>Astrology Updates</h2>
      <button onClick={() => navigate("/perks/contents")} className={LINK + "inline-flex"}>View All →</button>
    </div>
    <div className={ROWS}>
      {updates.map(({ p, locked, name }) => (
        <article key={p.id} className={ROW}>
          <button className={ROW_HEAD} onClick={() => navigate("/perks/contents?post=" + p.id)}>
            <span className={ROW_ICON + " relative overflow-hidden"} aria-hidden="true">
              {p.img ? <img className={"block h-full w-full object-cover" + (locked ? " [filter:blur(4px)_brightness(.8)]" : "")} src={p.img} alt="" /> : <span>✦</span>}
              {locked ? <span className="absolute inset-0 grid place-items-center text-[16px]">🔒</span> : null}
            </span>
            <span className={ROW_MAIN}>
              <span className={ROW_TITLE}>{p.t}</span>
              <span className={ROW_SUM}>{locked ? (p.vis === "Followers Only" ? "Follow " + name + " to read this" : "Subscription required") : name + " · " + p.d}</span>
            </span>
            <span className={BADGE + BADGE_GOLD}>{p.vis !== "Public" ? VIS_LABEL[p.vis] : p.cat.replace(" Predictions", "")}</span>
            <svg className={ARROW + ARROW_RIGHT} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
          </button>
        </article>
      ))}
    </div>
  </section>
  </div>
  <section className={SECTION}>
    <div>
      <h2 className={H2}>Get Guidance Your Way</h2>
    </div>
    <div className="grid grid-cols-4 gap-[16px] to-1024:grid-cols-2 to-480:grid-cols-1 to-480:gap-[12px]">
      {guide.map((c, i_c) => (<Fragment key={i_c}>
        <button onClick={c.go} className={GUIDE + c.bg}>
          <span className={GLASS + "flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[16px] " + c.ink}>
            {c.isText ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path><path d="M8 9h8M8 12h5"></path></svg></>) : null}
            {c.isAppt ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path><circle cx="12" cy="15" r="1.4"></circle></svg></>) : null}
            {c.isCall ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"></path></svg></>) : null}
            {c.isLive ? (<><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4z"></path><path d="M17 10.5 21.5 8v8L17 13.5"></path></svg></>) : null}
          </span>
          <span className="flex min-w-0 flex-col gap-[3px]">
            <span className="text-[16.5px] font-bold">{c.title}</span>
            <span className="text-[13.5px]/[1.4] text-muted light:text-[#484E50]">{c.desc}</span>
          </span>
          <span className={"mt-auto inline-flex h-[38px] max-w-full shrink-0 items-center rounded-[999px] px-[16px] py-0 text-[13.5px] font-bold whitespace-nowrap text-(--ctaink) " + c.btn}>{c.label}</span>
        </button>
      </Fragment>))}
    </div>
  </section>
  <section className={SECTION}>
    <div className={HEAD}>
      <h2 className={H2}>Astrologers Available Now</h2>
      <button onClick={app.goExplore} className={LINK + "inline-flex to-640:hidden"}>See All →</button>
    </div>
    {astros.length ? (
      <div className="grid grid-cols-3 gap-[16px] to-1024:grid-cols-2 to-640:grid-cols-1">
        {astros.map((a) => (
          <article key={a.id} className={PANEL + "flex min-w-0 flex-col gap-[12px] rounded-[20px] p-[16px]"}>
            <AstroRibbons tier={a.tier} following={a.fol} />
            <button className="flex min-w-0 items-center gap-[12px] border-0 bg-transparent p-0 text-left text-inherit" onClick={a.open} aria-label={"Open " + a.name + " profile, " + a.status}>
              <span className="shrink-0">
                <AstroAvatar id={a.id} size={62} name={a.name} status={a.status} />
              </span>
              <span className="flex min-w-0 flex-col gap-[1px]">
                <span className="truncate font-text text-[21px]/[1.15] font-bold normal-nums">{a.name}</span>
                <span className={LINE}>{a.spec}</span>
                <span className={LINE}>{a.langs}</span>
                <span className="text-[13px]">{a.years + " yrs exp · "}<span className="text-gold light:text-[#B07F1F]">★</span> {a.rating} <span className={"text-[12.5px] font-medium " + DIM}>({a.reviews})</span></span>
              </span>
            </button>
            <div className="mt-auto grid grid-cols-2 gap-[10px]">
              {a.kinds.map((s) => (<button key={s.k} className={"h-[40px] rounded-[12px] p-0 text-[14px] font-bold whitespace-nowrap " + (s.k === "chat" ? ACT_LINE : "border-0 " + ACT_FILL) + (s.takes ? "" : "cursor-not-allowed opacity-50")} disabled={!s.takes} onClick={s.go}>{s.name}{s.takes ? " ₹" + rateOf(a.id, s.k) + "/min" : <small className="block text-[11px]/[1]">Not available</small>}</button>))}
            </div>
          </article>
        ))}
      </div>
    ) : (
      <div className={"rounded-[20px] border border-dashed border-[rgba(var(--ln),.22)] bg-[color-mix(in_srgb,rgb(var(--gl))_6%,var(--glass-base))] p-[20px] text-center light:border-[#EFE4CF] light:bg-[#FFFCF6] " + DIM}>No astrologers are available right now. See All lists every astrologer.</div>
    )}
    <button onClick={app.goExplore} className={ACT_LINE + "hidden h-[48px] items-center justify-center rounded-[14px] text-[14.5px] font-bold to-640:flex"}>See All Astrologers →</button>
  </section>
</main>
      </div>
    </div>
  );
}

export default Home;
