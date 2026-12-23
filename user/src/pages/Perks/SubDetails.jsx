import React from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { BENEFIT_DAYS, PLAN_DAYS, TIER_QUESTIONS, fmtDate } from "./perksData";
import "./SubDetails.css";

// Subscription Details (My Plans): astrologer, price, what the plan includes, dates. Details only, no usage or counts.
// Questions follow the tier (D-31); live access follows D-50.
export default function SubDetails({ sub, status, name, spec, onClose }) {
  const active = status === "Active", q = TIER_QUESTIONS[sub.tier];
  const benefits = [
    ["Benefit Questions", q + (q === 1 ? " question" : " questions") + ", valid " + BENEFIT_DAYS + " days"],
    ["Daily & Weekly Predictions", "Shared for subscribers"],
    ["Monthly Predictions", "Shared for subscribers"],
    ["Special Event Predictions", "Festivals, full moon and new moon"],
    ["Live Access", "Free subscriber live sessions"],
  ];
  const facts = [
    ["Start Date", fmtDate(sub.s)],
    [!active ? "Ended On" : sub.auto ? "Next Renewal" : "Valid Until", fmtDate(sub.e)],
    ["Auto-renew", sub.auto ? "On" : "Off"],
    ["Amount Paid", "₹" + sub.p],
  ];
  return (
    <div className="sd">
      <div className="sd-head"><h2>Subscription Details</h2><span className={"sd-st" + (active ? " on" : "")}>{status}</span></div>
      <div className="sd-who"><AstroAvatar id={sub.a} size={48} name={name} /><div><b>{name}</b>{spec ? <small>{spec}</small> : null}</div></div>
      <section>
        <p className="sd-price"><b>{"₹" + sub.p}</b><small>{" / " + PLAN_DAYS + " days"}</small></p>
        <b className="sd-plan">{sub.tier + " Plan"}</b>
      </section>
      <section>
        <h3>Plan Benefits</h3>
        <ul>{benefits.map(([t, d]) => (<li key={t}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="M7 12.500l3.400 3.400L17 9" /></svg><div><b>{t}</b><small>{d}</small></div></li>))}</ul>
      </section>
      <section><dl>{facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}</dl></section>
      <div className="sd-foot"><small>{"Subscription ID: " + sub.id}</small><button className="btn-g pk-sm" onClick={onClose}>Close</button></div>
    </div>
  );
}
