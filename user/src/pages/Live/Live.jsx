import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { TIERS } from "../../data/mockData";
import { FEATURED, OTHERS, UPCOMING, ICON, findLive } from "./liveData";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { useGoBack } from "../../components/BackButton/BackButton";

// Classes used in more than one place on this page
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]";
const CHIPS = "flex flex-wrap items-center gap-[6px]";
// The labels in a card are stacked in the middle
const CARD_CHIPS = "mt-[8px] flex min-h-[56px] flex-1 flex-col flex-wrap items-center gap-[6px] px-0 py-[6px] text-[13px] text-subtle";
const CHIP = "inline-flex h-[24px] items-center gap-[4px] rounded-[999px] px-[8px] py-0 text-[12px] ";
const CHIP_LARGE = "inline-flex h-[28px] items-center gap-[5px] rounded-[999px] px-[11px] py-0 text-[13px] ";
const CHIP_PLAIN = "bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] font-medium text-muted";
const CHIP_OK = "bg-[rgba(var(--gn),.2)] font-semibold text-green";
const JOIN = "btn-p inline-flex items-center justify-center gap-[8px] disabled:cursor-not-allowed disabled:opacity-50";
const OUTLINE = "inline-flex min-h-[44px] cursor-pointer items-center gap-[6px] rounded-[10px] border-[1.5px] px-[14px] py-0 text-[13px] font-semibold ";
const COUNT = "inline-flex h-[24px] items-center rounded-[999px] px-[9px] py-0 text-[12px] font-bold ";
const COUNT_OFF = "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-muted";
const CARD = "flex min-w-0 flex-col gap-[12px] rounded-[14px] border border-[rgba(var(--ln),.25)] p-[14px] text-ink " + GLASS;
// The photo circle: rings and borders stay on the circle, the photo fills it
const AVATAR = "flex shrink-0 items-center justify-center rounded-[999px] font-heading font-semibold text-white overflow-hidden [&_.astro-avatar]:size-full! [&_.astro-avatar]:rounded-[999px] ";
const DIALOG_TITLE = "m-0 font-heading text-[26px] font-bold";
const OPTION = "flex min-h-[56px] cursor-pointer flex-col items-start gap-[2px] rounded-[12px] border-[1.5px] px-[14px] py-[8px] text-left disabled:cursor-not-allowed disabled:opacity-55 ";

export function Ic({ name, size = 12, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none"><path d={ICON[name]} /></svg>
  );
}
const Play = () => (<span className="inline-flex size-[24px] items-center justify-center rounded-[999px] bg-[#D4AF63] text-[#13294B]"><svg width="11" height="11" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg></span>);
const pad = (n) => String(n).padStart(2, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const startOf = (x) => new Date(x.at[0], x.at[1], x.at[2], x.at[3], x.at[4]);
const fmtDT = (d) => d.getDate() + " " + MON[d.getMonth()] + ", " + ((d.getHours() % 12) || 12) + ":" + pad(d.getMinutes()) + " " + (d.getHours() >= 12 ? "PM" : "AM");
const REMIND_OPTS = [{ h: 1, label: "1 hour before" }, { h: 24, label: "24 hours before" }];
const hrsLabel = (arr) => arr.slice().sort((p, q) => p - q).map((h) => (h === 1 ? "1 hr" : h + " hrs")).join(" & ") + " before";
const leftLabel = (d) => {
  const ms = d.getTime() - Date.now();
  if (ms <= 0) return "Starting now";
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  return h >= 48 ? "Starts in " + Math.floor(h / 24) + " days" : "Starts in " + (h ? h + " hr " : "") + m + " min";
};

function StatusChip({ ok }) {
  return ok
    ? <span className={CHIP + CHIP_OK}><Ic name="check" size={11} stroke={2.5} />Eligible</span>
    : <span className={CHIP + "bg-[rgba(var(--gd),.2)] font-semibold text-gold"}><Ic name="lock" size={11} stroke={2.5} />Locked</span>;
}

// Astrologer Live (Services > Live): live sessions the user can watch and upcoming lives. Prototype data only: no real follow, subscription or reminder is processed.
function Live() {
  const app = useApp();
  const goBack = useGoBack("/services");
  const navigate = useNavigate();
  const [st, setSt] = useState({ reminded: {}, unlocked: {}, modalId: null, modalDone: false });
  const [rem, setRem] = useState(null); // reminder box: { id, sel: [hours before] }
  const ok = (x) => x.eligible || !!st.unlocked[x.id];
  const watch = (id) => navigate("/services/live/watch?id=" + encodeURIComponent(id));
  const closeModal = () => setSt((s) => ({ ...s, modalId: null, modalDone: false }));
  useEffect(() => {
    if (!st.modalId && !rem) return undefined;
    const onKey = (e) => { if (e.key === "Escape") { closeModal(); setRem(null); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [st.modalId, rem]);

  const lives = [FEATURED].concat(OTHERS);
  const hasLive = lives.length > 0;
  const hasUp = UPCOMING.length > 0;

  const lockedPanel = (x) => (
    <div className="mt-auto box-border flex min-h-[76px] items-center gap-[10px] rounded-[10px] border border-[rgba(var(--gd),.3)] bg-[rgba(var(--gd),.12)] py-[8px] pr-[8px] pl-[12px] text-gold">
      <Ic name="lock" size={16} />
      <span className="min-w-0 flex-1 text-[13px]/[1.35] text-ink">{x.reason}</span>
      <button type="button" className={OUTLINE + "border-[rgba(var(--gd),.7)] text-gold " + GLASS} onClick={() => setSt((s) => ({ ...s, modalId: x.id, modalDone: false }))}>{x.actionLabel}</button>
    </div>
  );

  const liveCard = (x) => {
    const e = ok(x);
    const note = st.unlocked[x.id] ? "Unlocked" : x.note;
    return (
      <article key={x.id} className={CARD} aria-label={x.name + ": " + x.topic}>
        <div className="flex items-start gap-[14px]">
          <div className="relative h-[66px] w-[60px] shrink-0"><div className={AVATAR + "m-[2px] size-[56px] text-[19px] shadow-[0_0_0_2px_var(--surf),0_0_0_4px_#ff7a7a] light:shadow-[0_0_0_2px_var(--surf),0_0_0_4px_#e5484d]"} role="img" aria-label={x.name + " profile photo"} style={{ background: x.avatarBg }}><AstroAvatar id={x.photo} size={56} name={x.name} /></div><span className="absolute bottom-0 left-[50%] rounded-[4px] bg-[#c8312b] px-[5px] py-[1px] text-[9px] font-bold tracking-[.08em] text-white [transform:translateX(-50%)]">LIVE</span></div>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <p className="m-0 text-[15px] font-semibold">{x.name}</p>
            <p className="m-0 text-[12.5px] text-muted">{x.spec}</p>
            <p className="mx-0 mt-[4px] mb-0 text-[15px]/[1.35] font-medium text-ink">{x.topic}</p>
            <div className={CARD_CHIPS}>
              <span className={CHIP + CHIP_PLAIN}><Ic name={x.aud} />{x.audience}</span>
              <StatusChip ok={e} />
              {x.viewers ? <span className="inline-flex items-center gap-[4px] text-[12px] text-muted"><Ic name="eye" size={13} />{x.viewers}</span> : null}
            </div>
          </div>
        </div>
        {e ? (
          <div className="mt-auto box-border flex min-h-[76px] flex-wrap items-center justify-between gap-[10px] border-t border-t-[rgba(var(--ln),.18)] pt-[12px]">
            <span className="text-[12.5px]/[1.35] text-muted">{(note ? note + " · " : "") + x.duration}</span>
            <button type="button" className={JOIN} onClick={() => watch(x.id)}>Join Live</button>
          </div>
        ) : lockedPanel(x)}
      </article>
    );
  };

  const upCard = (x) => {
    const e = ok(x);
    const set = st.reminded[x.id];
    const isSet = !!(set && set.length);
    const openRem = () => setRem({ id: x.id, sel: isSet ? set.slice() : [1] });
    return (
      <article key={x.id} className={CARD} aria-label={x.name + ": " + x.topic}>
        <div className="flex items-start gap-[14px]">
          <div className="box-border flex h-[64px] w-[56px] shrink-0 flex-col items-center justify-center gap-[2px] rounded-[10px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-center"><span className="text-[11px] font-bold tracking-[.12em] text-gold">{x.mon}</span><span className="font-heading text-[24px]/[1] font-bold">{x.day}</span></div>
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <div className="flex items-center gap-[8px]">
              <div className={AVATAR + "size-[28px] text-[11px]"} role="img" aria-label={x.name + " profile photo"} style={{ background: x.avatarBg }}><AstroAvatar id={x.photo} size={28} name={x.name} /></div>
              <div className="flex min-w-0 flex-col"><span className="text-[14px] font-semibold">{x.name}</span><span className="m-0 text-[12.5px] text-muted">{x.spec}</span></div>
            </div>
            <p className="mx-0 mt-[4px] mb-0 text-[15px]/[1.35] font-semibold text-ink">{x.topic}</p>
            <span className="inline-flex items-center gap-[6px] text-[13px] font-medium text-muted"><Ic name="cal" size={14} />{x.when}</span>
            <div className={CARD_CHIPS}><span className={CHIP + CHIP_PLAIN}><Ic name={x.aud} />{x.audience}</span><StatusChip ok={e} /></div>
          </div>
        </div>
        {e ? (
          <div className="mt-auto box-border flex min-h-[76px] flex-wrap items-center justify-between gap-[10px] border-t border-t-[rgba(var(--ln),.18)] pt-[12px]">
            <span className="text-[12.5px]/[1.35] text-muted">{isSet ? "Reminder: " + hrsLabel(set) : (st.unlocked[x.id] ? "Unlocked · " : "") + x.short}</span>
            <button type="button" className={OUTLINE + (isSet ? "border-[rgba(var(--gn),.5)] bg-[rgba(var(--gn),.18)] text-green" : "border-[rgba(var(--ln2),.55)] text-ink " + GLASS)} onClick={openRem} aria-haspopup="dialog">
              {isSet ? <><Ic name="check" size={15} stroke={2.5} />Reminder set</> : <><Ic name="bell" size={15} />Remind me</>}
            </button>
          </div>
        ) : lockedPanel(x)}
      </article>
    );
  };

  const modal = () => {
    const m = findLive(st.modalId);
    if (!m) return null;
    const first = m.name.split(" ")[0];
    const tier = m.aud === "tier" ? m.audience.split(" ")[0] : "";
    let title, cta, plan = null, doneTitle;
    if (m.actionLabel === "Follow") {
      title = "Follow " + m.name; cta = "Follow"; doneTitle = "You’re following " + first;
    } else if (m.actionLabel === "Subscribe") {
      title = "Subscribe to " + m.name; cta = "Subscribe"; doneTitle = "You’re subscribed";
      plan = [first + " · Subscriber plan", "All subscriber-only lives", "From ₹" + TIERS[0].price + " / month"];
    } else {
      title = "Upgrade to " + tier + " tier"; cta = "Upgrade"; doneTitle = "You’re on " + tier + " tier";
      const tp = TIERS.find((t) => t.name === tier);
      plan = [tier + " tier", tier + " tier lives and everything in Basic", tp ? "₹" + tp.price + " / month" : ""];
    }
    const doneBody = m.isLive ? "This live is now unlocked. You can join it now." : "This session is now unlocked. Set a reminder from the Upcoming list.";
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
        <div className="flex max-h-[90vh] w-full max-w-[440px] flex-col gap-[16px] overflow-auto rounded-[18px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[24px] text-ink shadow-[0_24px_60px_rgba(8,4,30,.5)]" role="dialog" aria-modal="true" aria-labelledby="lv-modal-title">
          <div className="flex items-center justify-end gap-[12px]">
            <button type="button" className="flex size-[44px] cursor-pointer items-center justify-center rounded-[12px] border-0 bg-transparent text-muted" aria-label="Close" onClick={closeModal}><Ic name="close" size={20} /></button>
          </div>
          <div className="flex items-center gap-[12px]">
            <div className={AVATAR + "size-[48px] text-[17px]"} role="img" aria-label={m.name + " profile photo"} style={{ background: m.avatarBg }}><AstroAvatar id={m.photo} size={48} name={m.name} /></div>
            <div className="flex min-w-0 flex-col"><span className="text-[14px] font-semibold">{m.name}</span><span className="m-0 text-[12.5px] text-muted">{m.topic}</span></div>
          </div>
          {st.modalDone ? (
            <>
              <div className="flex items-center gap-[10px]"><span className="flex size-[36px] items-center justify-center rounded-[999px] bg-[rgba(var(--gn),.2)] text-green"><Ic name="check" size={18} stroke={2.5} /></span><h2 className="m-0 font-heading text-[22px] font-bold" id="lv-modal-title">{doneTitle}</h2></div>
              <p className="m-0 text-[14px]/[1.5] text-muted">{doneBody}</p>
              <div className="flex flex-wrap justify-end gap-[10px]">
                <button type="button" className="btn-g" onClick={closeModal}>Back to list</button>
                {m.isLive ? <button type="button" className={JOIN} onClick={() => watch(m.id)}>Join Live</button> : null}
              </div>
            </>
          ) : (
            <>
              <h2 className={DIALOG_TITLE} id="lv-modal-title">{title}</h2>
              {plan ? (<div className="flex items-center justify-between gap-[12px] rounded-[12px] border-[1.5px] border-[rgba(var(--gd),.6)] bg-[rgba(var(--gd),.1)] px-[16px] py-[14px]"><div className="flex flex-col gap-[2px]"><span className="text-[15px] font-semibold text-ink">{plan[0]}</span><small className="text-[12.5px] text-muted">{plan[1]}</small></div><b className="text-[15px] whitespace-nowrap text-gold">{plan[2]}</b></div>) : null}
              <div className="flex flex-wrap justify-end gap-[10px]">
                <button type="button" className="btn-g" onClick={closeModal}>Cancel</button>
                <button type="button" className={JOIN} onClick={() => setSt((s) => ({ ...s, unlocked: { ...s.unlocked, [m.id]: true }, modalDone: true }))}>{cta}</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  const remBox = () => {
    const m = findLive(rem.id);
    if (!m) return null;
    const start = startOf(m);
    const had = !!(st.reminded[m.id] && st.reminded[m.id].length);
    const toggleH = (h) => setRem((r) => ({ ...r, sel: r.sel.indexOf(h) >= 0 ? r.sel.filter((v) => v !== h) : r.sel.concat([h]) }));
    const save = () => { setSt((s) => ({ ...s, reminded: { ...s.reminded, [m.id]: rem.sel.slice() } })); setRem(null); };
    const remove = () => { setSt((s) => { const r = { ...s.reminded }; delete r[m.id]; return { ...s, reminded: r }; }); setRem(null); };
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) setRem(null); }}>
        <div className="flex max-h-[90vh] w-full max-w-[440px] flex-col gap-[16px] overflow-auto rounded-[18px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[24px] text-ink shadow-[0_24px_60px_rgba(8,4,30,.5)]" role="dialog" aria-modal="true" aria-labelledby="lv-rem-title">
          <div className="flex items-center justify-end gap-[12px]">
            <button type="button" className="flex size-[44px] cursor-pointer items-center justify-center rounded-[12px] border-0 bg-transparent text-muted" aria-label="Close" onClick={() => setRem(null)}><Ic name="close" size={20} /></button>
          </div>
          <div className="flex items-center gap-[12px]">
            <div className={AVATAR + "size-[48px] text-[17px]"} role="img" aria-label={m.name + " profile photo"} style={{ background: m.avatarBg }}><AstroAvatar id={m.photo} size={48} name={m.name} /></div>
            <div className="flex min-w-0 flex-col"><span className="text-[14px] font-semibold">{m.name}</span><span className="m-0 text-[12.5px] text-muted">{m.topic}</span></div>
          </div>
          <h2 className={DIALOG_TITLE} id="lv-rem-title">Remind me</h2>
          <div className="flex items-center gap-[10px] rounded-[12px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[14px] py-[12px] text-gold"><Ic name="cal" size={16} /><span className="flex flex-col gap-[2px]"><b className="text-[16px] text-ink">{fmtDT(start)}</b><small className="text-[13px] text-muted">{leftLabel(start)}</small></span></div>
          <div className="grid grid-cols-2 gap-[10px] to-480:grid-cols-1" role="group" aria-label="Remind me before the live">
            {REMIND_OPTS.map((o) => {
              const t = new Date(start.getTime() - o.h * 3600000);
              const past = t.getTime() <= Date.now();
              const on = rem.sel.indexOf(o.h) >= 0 && !past;
              return (
                <button key={o.h} type="button" className={OPTION + (on ? "border-acc2 bg-[#5a3cc0] text-white" : "border-[rgba(var(--ln),.4)] text-ink " + GLASS)} aria-pressed={on} disabled={past} onClick={() => toggleH(o.h)}>
                  <b className="text-[14px] font-semibold">{o.label}</b><span className={"text-[12.5px] " + (on ? "text-[#e8dcff]" : "text-muted")}>{past ? "Already passed" : fmtDT(t)}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap justify-end gap-[10px]">
            {had ? <button type="button" className="btn-g" onClick={remove}>Remove reminder</button> : <button type="button" className="btn-g" onClick={() => setRem(null)}>Cancel</button>}
            <button type="button" className={JOIN} disabled={!rem.sel.length} onClick={save}>Set reminder</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="page gap-[28px]">
      <div><button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button></div>
      <header className="flex flex-col gap-[2px]">
        <h1 className="m-0 font-heading text-[36px]/[1.1] font-bold to-640:text-[30px]/[1.1]">Astrologer Live</h1>
      </header>

      <section className="flex flex-col gap-[18px]" aria-labelledby="lv-now-h">
        <div className="flex flex-col gap-[4px]">
          <div className="flex items-center gap-[10px]">
            <span className={"size-[8px] rounded-[999px] " + (hasLive ? "animate-[live-pulse_1.8s_infinite] bg-[#ff7a7a] motion-reduce:animate-none light:bg-[#e5484d]" : "bg-subtle")} />
            <h2 className="m-0 text-[15px] font-bold tracking-[.14em]" id="lv-now-h">LIVE NOW</h2>
            <span className={COUNT + (hasLive ? "bg-[rgba(240,120,120,.2)] text-red" : COUNT_OFF)}>{pad(lives.length)} Live</span>
          </div>
        </div>
        {!hasLive ? (
          <div className="flex flex-col items-center justify-center gap-[8px] rounded-[18px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[32px] py-[40px] text-center" role="status">
            <span className="flex size-[56px] items-center justify-center rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-gold"><Ic name="radio" size={26} stroke={1.8} /></span>
            <p className="mx-0 mt-[4px] mb-0 text-[17px] font-semibold">No astrologers are live right now</p>
            <p className="m-0 max-w-[380px] text-[14px]/[1.5] text-muted">Live sessions will appear here as soon as an astrologer goes live. Check the upcoming lives below.</p>
          </div>
        ) : (
          <>
            <article className="flex flex-wrap overflow-hidden rounded-[18px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] shadow-[0_8px_24px_rgba(8,4,30,.25)]">
              <div className="relative flex min-h-[300px] flex-[1_1_420px] items-center justify-center overflow-hidden bg-[#13294B]">
                <svg className="absolute inset-0 size-full" viewBox="0 0 520 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#D4AF63" strokeOpacity="0.28" strokeWidth="1" fill="none"><path d="M40 230 L100 180 L160 200 L215 140" /><path d="M330 70 L380 105 L440 88 L478 140" /></g><g fill="#D4AF63" fillOpacity="0.55"><circle cx="40" cy="230" r="2.2" /><circle cx="100" cy="180" r="2.8" /><circle cx="160" cy="200" r="2" /><circle cx="215" cy="140" r="2.4" /><circle cx="330" cy="70" r="2.4" /><circle cx="380" cy="105" r="2" /><circle cx="440" cy="88" r="2.8" /><circle cx="478" cy="140" r="2.2" /><circle cx="80" cy="60" r="1.4" /><circle cx="440" cy="250" r="1.6" /><circle cx="290" cy="265" r="1.2" /></g></svg>
                <div className="relative flex size-[136px] items-center justify-center rounded-[999px] border-[3px] border-[#D4AF63] bg-[#0F4C5C] font-heading text-[46px] font-semibold text-[#fffdf8] shadow-[0_0_0_6px_rgba(229,72,77,.55)] overflow-hidden [&_.astro-avatar]:size-full! [&_.astro-avatar]:rounded-[999px]" role="img" aria-label={FEATURED.name + " profile photo"}><AstroAvatar id={FEATURED.photo} size={136} name={FEATURED.name} /></div>
                <span className="absolute top-[16px] left-[16px] inline-flex h-[26px] items-center gap-[6px] rounded-[6px] bg-[#c8312b] px-[10px] py-0 text-[12px] font-bold tracking-[.1em] text-white"><i className="size-[6px] rounded-[999px] bg-white" />LIVE</span>
                <span className="absolute inline-flex h-[26px] items-center gap-[6px] rounded-[999px] bg-[rgba(6,14,30,.62)] px-[10px] py-0 text-[13px] font-semibold text-white" style={{ top: 16, right: 16 }}><Ic name="eye" size={15} />{FEATURED.viewers}</span>
                <span className="absolute inline-flex h-[26px] items-center gap-[6px] rounded-[999px] bg-[rgba(6,14,30,.62)] px-[10px] py-0 text-[13px] font-semibold text-white" style={{ bottom: 16, left: 16, fontWeight: 500 }}><Ic name="clock" size={14} />{FEATURED.duration.replace("Live for", "Live for")}</span>
              </div>
              <div className="flex min-w-0 flex-[1_1_360px] flex-col justify-center gap-[14px] p-[28px] to-640:p-[20px]">
                <span className="text-[11px] font-bold tracking-[.14em] text-gold">FEATURED LIVE</span>
                <div><h3 className="m-0 font-heading text-[28px] font-bold">{FEATURED.name}</h3><p className="m-0 text-[14px] text-muted">{FEATURED.spec}</p></div>
                <p className="m-0 text-[20px]/[1.3] font-semibold">{FEATURED.topic}</p>
                <div className={CHIPS}><span className={CHIP_LARGE + CHIP_PLAIN}><Ic name="public" size={14} />Public</span><span className={CHIP_LARGE + CHIP_OK}><Ic name="check" size={13} stroke={2.5} />Eligible</span></div>
                <button type="button" className="btn-p mt-[6px] inline-flex h-[52px] items-center justify-center gap-[10px] self-start px-[28px] py-0 text-[16px]" onClick={() => watch(FEATURED.id)}><Play />Join Live</button>
              </div>
            </article>
            <div className="flex flex-col gap-[12px]">
              <div className="flex items-baseline gap-[10px] [&>span]:text-[13px] [&>span]:text-muted"><h3 className="m-0 text-[16px] font-semibold">More live sessions</h3><span>{OTHERS.length} sessions</span></div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] items-stretch gap-[16px]">{OTHERS.map(liveCard)}</div>
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-[18px]" aria-labelledby="lv-up-h">
        <div className="flex flex-col gap-[4px]">
          <div className="flex items-center gap-[10px]"><h2 className="m-0 text-[15px] font-bold tracking-[.14em]" id="lv-up-h">UPCOMING LIVES</h2><span className={COUNT + COUNT_OFF}>{pad(UPCOMING.length)} Scheduled</span></div>
        </div>
        {!hasUp ? (
          <div className="flex flex-col items-center justify-center gap-[8px] rounded-[18px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] px-[32px] py-[40px] text-center" role="status">
            <span className="flex size-[56px] items-center justify-center rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-gold"><Ic name="cal" size={26} stroke={1.8} /></span>
            <p className="mx-0 mt-[4px] mb-0 text-[17px] font-semibold">No upcoming lives scheduled</p>
            <p className="m-0 max-w-[380px] text-[14px]/[1.5] text-muted">When astrologers schedule a live session, it will be listed here.</p>
          </div>
        ) : (<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-stretch gap-[16px]">{UPCOMING.map(upCard)}</div>)}
      </section>

      {st.modalId ? modal() : null}
      {rem ? remBox() : null}
    </div>
  );
}

export default Live;
