import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

// Back = the page or screen the user was on just before, exactly like the browser's back button.
// When there is no earlier page inside the app (opened directly or refreshed), go to the given parent page.
export function useGoBack(fallback = "/") {
  const navigate = useNavigate();
  const { key } = useLocation();
  return () => (key && key !== "default" ? navigate(-1) : navigate(fallback));
}

// Several step changes in one click (for example "close post" + "change tab") become one history step.
let busy = false;

// An inner screen of a page (a tab, an opened post, a booking step) that is kept in the browser history,
// so both the app's Back and the browser's back button return to it one step at a time.
// The page address does not change. Returns [value, set, isStep]; isStep is true when the current
// value came from a step the user opened (not from the page's starting value).
export function useStep(name, initial) {
  const navigate = useNavigate();
  const { pathname, search, state } = useLocation();
  const isStep = !!state && Object.prototype.hasOwnProperty.call(state, name);
  const value = isStep ? state[name] : initial;
  const set = (next, opts = {}) => {
    const h = window.history.state || {};
    const latest = h.usr && typeof h.usr === "object" ? h.usr : state || {};
    const cur = Object.prototype.hasOwnProperty.call(latest, name) ? latest[name] : value;
    const v = typeof next === "function" ? next(cur) : next;
    if (v === cur) return;
    navigate(pathname + search, { state: { ...latest, [name]: v }, replace: !!opts.replace || busy });
    busy = true;
    Promise.resolve().then(() => { busy = false; });
  };
  return [value, set, isStep];
}

// The standard "← Back" button used at the top of User App pages.
export default function BackButton({ fallback = "/", className = "" }) {
  const goBack = useGoBack(fallback);
  return (
    <div className={className}>
      <button type="button" className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button>
    </div>
  );
}
