import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";

// The printer: it prints the paper line by line, then the user pulls the paper or presses Tear off. The paper itself comes in as children.
const TEAR = 74; // px of pulling before the paper gives
const HOLD = 0.24; // how much it follows until then
const REST = { y: 30, r: -2.2 };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// The motor: one line, a breath, the next line. Longer breaths where the layout changes.
const LINES = 21;
const feed = (() => {
  const at = [0], times = [0];
  const weight = Array.from({ length: LINES }, (_, i) => 1 + ((i * 7) % 5) * 0.13 + (i === 4 || i === 11 || i === 16 ? 0.9 : 0));
  const sum = weight.reduce((a, b) => a + b, 0);
  let t = 0;
  weight.forEach((w, i) => {
    at.push((i + 1) / LINES, (i + 1) / LINES);
    times.push((t + Math.min(0.62, w * 0.6)) / sum, i === LINES - 1 ? 1 : (t + w) / sum);
    t += w;
  });
  return { at, times };
})();

const ACTION = { idle: "Printing", printing: "Printing", printed: "Tear off", torn: "Done" };
const STATUS = { idle: "Paid", printing: "Printing", printed: "Pull to tear", torn: "Thank you" };

export default function ReceiptPrinter({ total, onDone, children }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState("idle"); // idle | printing | printed | torn
  const fed = useMotionValue(0); // 0 inside the printer, 1 fully out
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const grip = useMotionValue(0); // 1 while the teeth still hold, 0 once the hand has it
  const paper = useTransform([fed, x, y, r], ([f, dx, dy, deg]) => `translate(${dx.toFixed(2)}px, calc(${((f - 1) * 100).toFixed(2)}% + ${dy.toFixed(2)}px)) rotate(${deg.toFixed(2)}deg)`);

  useEffect(() => {
    if (reduce) { fed.set(1); setPhase("printed"); return undefined; }
    let run = null;
    const id = setTimeout(() => {
      setPhase("printing");
      run = animate(fed, feed.at, { duration: 2.3, times: feed.times, ease: "linear" });
    }, 350);
    // By the clock, so the paper is always ready to tear, even if the browser paused the animation.
    const end = setTimeout(() => { if (run) run.stop(); fed.set(1); setPhase("printed"); }, 2750);
    return () => { clearTimeout(id); clearTimeout(end); if (run) run.stop(); };
  }, [fed, reduce]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce ? { duration: 0 } : { type: "spring", duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };
  const tear = () => {
    setPhase("torn");
    if (navigator.vibrate) navigator.vibrate([8, 14, 12]);
  };

  // ---------- Pull ----------
  const drag = useRef(null);
  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      // The cutter holds the top edge: the paper only gives a little, and leans toward the hand.
      y.set(d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, "change", follow);
  const down = (e) => {
    if ((phase !== "printed" && phase !== "torn") || drag.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    const torn = phase === "torn";
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: x.get(), by: torn ? y.get() : 0, dx: 0, dy: 0, free: torn, held: 0 };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(reduce ? 0 : 1);
      if (!reduce) animate(grip, 0, { type: "spring", duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };
  const up = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) { settle(x.getVelocity(), y.getVelocity()); return; }
    [x, y, r].forEach((m) => animate(m, 0, { type: "spring", duration: 0.4, bounce: 0.3 }));
  };

  const press = () => {
    if (phase === "printed") { tear(); settle(0, 260); } else if (phase === "torn") onDone();
  };
  const busy = phase === "idle" || phase === "printing";
  const cut = phase === "torn";

  return (
    <div className="rp">
      <motion.div className="rp-box" animate={{ y: phase === "printing" && !reduce ? [0, 0.7, 0, 0.5, 0] : 0 }} transition={phase === "printing" ? { duration: 0.22, repeat: Infinity, ease: "linear" } : { duration: 0.1 }}>
        <div className="rp-screen">
          <div><p className="rp-dim">Total</p><p className="rp-total">{total}</p></div>
          <p role="status" className="rp-dim rp-status">{STATUS[phase]}<span aria-hidden="true" className={"rp-lamp" + (phase === "printing" ? " on" : "")} /></p>
        </div>
        <button type="button" className="rp-btn" onClick={press} aria-disabled={busy}>
          <AnimatePresence initial={false}>
            <motion.span key={ACTION[phase]} className={"rp-word" + (busy ? " busy" : "")} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -10 }} transition={{ duration: 0.18 }}>{ACTION[phase]}</motion.span>
          </AnimatePresence>
        </button>
        {/* The slot, with the stub that stays behind after tearing */}
        <div aria-hidden="true" className="rp-slot">{cut ? <span className="rp-stub" /> : null}</div>
      </motion.div>
      <div className="rp-out">
        <motion.div aria-hidden={busy} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ transform: paper, transformOrigin: "50% 0%" }} className={"rp-pull" + (busy ? "" : " ready") + (phase === "printed" ? " hold" : "")}>
          {cut ? null : <span aria-hidden="true" className="rp-roll" />}
          {children(cut)}
        </motion.div>
        <span aria-hidden="true" className={"rp-shade" + (cut ? " off" : "")} />
      </div>
    </div>
  );
}
