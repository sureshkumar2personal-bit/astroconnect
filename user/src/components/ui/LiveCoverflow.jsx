import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import "./LiveCoverflow.css";

export function LiveCoverflow({ items, defaultIndex = 0, onJoin }) {
  const reduce = !!useReducedMotion();
  const [state, setState] = useState({ idx: defaultIndex, dir: 1 });
  const count = items.length;
  const activeIdx = count ? ((state.idx % count) + count) % count : 0;
  const item = count ? items[activeIdx] : null;

  if (!item) return null;

  const step = (delta) => {
    setState((prev) => ({
      idx: (prev.idx + delta + count) % count,
      dir: delta >= 0 ? 1 : -1,
    }));
  };

  return (
    <div className="card lc-slide-card" aria-roledescription="carousel" aria-label="Live sessions">
      <div className="lc-slide-viewport">
        <AnimatePresence mode="wait" initial={false} custom={state.dir}>
          <motion.div
            key={item.id || activeIdx}
            custom={state.dir}
            initial={reduce ? { opacity: 0 } : { x: state.dir * 36, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { x: state.dir * -36, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lc-slide-body"
          >
            <div className="lc-card-top">
              <strong className="lc-card-title">{item.title}</strong>
              <span className="pill ap-live-pill">
                <Radio size={12} aria-hidden="true" />
                Live · free
              </span>
            </div>
            <div className="lc-card-meta">
              {item.aud} · no recording or replay
            </div>
            {!item.eligible ? (
              <p className="lc-card-ineligible">
                You are not in the selected audience, so you cannot join or comment.
              </p>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {(item.eligible || count > 1) ? (
        <div className="lc-slide-footer">
          {item.eligible ? (
            <button
              type="button"
              className="btn-p ap-live-join-btn"
              onClick={() => onJoin(item)}
            >
              Join live
            </button>
          ) : (
            <span />
          )}

          {count > 1 ? (
            <div className="lc-arrows">
              <button
                type="button"
                className="ico lc-arrow-btn"
                aria-label="Previous live session"
                onClick={() => step(-1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <span className="lc-counter">
                {activeIdx + 1} / {count}
              </span>
              <button
                type="button"
                className="ico lc-arrow-btn"
                aria-label="Next live session"
                onClick={() => step(1)}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
