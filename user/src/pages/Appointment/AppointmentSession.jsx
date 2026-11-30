import React, { useEffect, useRef, useState } from "react";
import InstantSession from "../Instant/InstantSession";
import "../Instant/Instant.css";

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
      <div className="overlay">
        <div className="dialog callbox" role="dialog" aria-modal="true" aria-label="Call ended">
          <h2 className="h2">Call ended</h2>
          <p className="muted sm">{ended.why || "You ended the call."}</p>
          <dl className="rows" style={{ textAlign: "left", width: "100%" }}>
            <div><dt>Astrologer</dt><dd>{name}</dd></div>
            <div><dt>Appointment</dt><dd>{rec.id}</dd></div>
            <div><dt>Time on call</dt><dd>{ended.reached ? mmss(ended.secs) : "0:00 (not started)"}</dd></div>
          </dl>
          <p className="muted sm">Your astrologer shares notes and guidance after the consultation. The appointment is marked Completed then.</p>
          <div className="actions" style={{ justifyContent: "center" }}><button className="btn btn-primary" onClick={onClose}>Back to appointments</button></div>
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
