import React, { useEffect, useRef, useState } from "react";
import InstantSession from "../Instant/InstantSession";

// Tailwind classes also used by Appointment.jsx (its windows and lists look the same)
const FILL = "bg-[#5a3cc0] text-white";
export const OVERLAY = "fixed inset-0 z-50 flex items-center justify-center bg-[rgba(10,6,30,.6)] p-[16px]";
export const DIALOG = "max-h-[90vh] w-full max-w-[460px] overflow-auto rounded-[16px] border border-[rgba(var(--ln),.3)] bg-(--surf) p-[20px] text-ink";
export const H2 = "m-[0_0_8px] font-heading text-[17px] font-semibold text-em";
export const DIM = "text-[13px] text-muted";
export const ROWS = "m-0 p-0 [&_dd]:m-0 [&_dd]:text-right [&_dd]:font-semibold [&_div]:flex [&_div]:justify-between [&_div]:gap-[16px] [&_div]:border-b [&_div]:border-[rgba(var(--ln),.18)] [&_div]:px-0 [&_div]:py-[9px] [&_div:last-child]:border-b-0 [&_dt]:text-muted";
export const ACTIONS = "flex flex-wrap gap-[8px]";
export const BTN = "inline-flex min-h-[44px] items-center justify-center gap-[8px] rounded-[12px] border border-solid py-0 font-semibold disabled:cursor-not-allowed ";
export const BTN_OFF = "disabled:border-[rgba(var(--ln),.2)] disabled:bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] disabled:text-muted ";
export const PRIMARY = BTN + BTN_OFF + "border-transparent " + FILL + " ";
export const BIG = "px-[18px] text-[14px]";

const MIN = 60000;
const mmss = (t) => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };

// A booked appointment call, shown with the instant-call panel: voice only, fixed length, no extending, no charges.
// The call can be joined 5 minutes early; the countdown runs from the scheduled start to the scheduled end (D-42).
// A dropped call reconnects for up to 5 minutes and the remaining time is kept.
export default function AppointmentSession({ rec, appId, name, startMs, onClose }) {
  const [, tick] = useState(0);
  const [pausedAt, setPausedAt] = useState(null);
  const [pausedMs, setPausedMs] = useState(0);
  const [ended, setEnded] = useState(null);
  const joined = useRef(Date.now());
  const total = rec.dur * 60;
  const end = startMs + rec.dur * MIN + pausedMs + (pausedAt ? Date.now() - pausedAt : 0);
  const now = Date.now();
  const waiting = now < startMs;
  const rem = waiting ? total : Math.max(0, Math.floor((end - now) / 1000));
  const finish = (why) => { setEnded({ why, secs: Math.max(0, total - rem), reached: !waiting }); };
  useEffect(() => {
    if (ended) return undefined;
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [ended]);
  useEffect(() => {
    if (ended) return;
    if (!waiting && rem <= 0) finish("The appointment time is over.");
    else if (pausedAt && Date.now() - pausedAt >= 5 * MIN) finish("The call could not reconnect within 5 minutes.");
  });
  if (ended) {
    return (
      <div className={OVERLAY}>
        <div className={DIALOG + " flex flex-col items-center gap-[8px] text-center"} role="dialog" aria-modal="true" aria-label="Call ended">
          <h2 className={H2}>Call ended</h2>
          <p className={DIM}>{ended.why || "You ended the call."}</p>
          <dl className={ROWS + " w-full text-left"}>
            <div><dt>Astrologer</dt><dd>{name}</dd></div>
            <div><dt>Appointment</dt><dd>{rec.id}</dd></div>
            <div><dt>Time on call</dt><dd>{ended.reached ? mmss(ended.secs) : "0:00 (not started)"}</dd></div>
          </dl>
          <p className={DIM}>Your astrologer shares notes and guidance after the consultation. The appointment is marked Completed then.</p>
          <div className={ACTIONS + " justify-center"}><button className={PRIMARY + BIG} onClick={onClose}>Back to appointments</button></div>
        </div>
      </div>
    );
  }
  const apt = {
    id: rec.id, start: startMs,
    onEnd: () => finish(""),
    si: {
      status: "live", kind: "Call", astro: appId, name, mins: rec.dur, startedAt: Math.max(joined.current, startMs), endsAt: end, skew: 0,
      disc: !!pausedAt, waiting, fixed: rem, msgs: [], paid: 0, info: rec.form ? { name: rec.form.name, dob: rec.form.dob, tob: rec.form.tobUnknown ? "" : rec.form.tob, pob: rec.form.pob } : {},
    },
  };
  return <InstantSession apt={apt} />;
}
