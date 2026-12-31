import React from "react";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { BENEFIT_DAYS, PLAN_DAYS, TIER_QUESTIONS, fmtDate } from "./perksData";

const HEADING = "m-0 font-heading text-[18px]/[1.3] font-bold text-ink normal-nums";
const PART = "mt-[20px] border-t border-t-[rgba(var(--ln),.25)] pt-[20px]";

// Subscription Details (My Plans): astrologer, price, what the plan includes, dates. Details only, no usage or counts.
// Questions follow the Silver plan (D-31); live access follows D-50.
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
    <div className="[&_b]:font-bold [&_b]:text-ink [&_small]:text-[13px]/[1.4] [&_small]:text-muted">
      <div className="mb-[20px] flex items-center justify-between gap-[12px]"><h2 className={HEADING}>Subscription Details</h2><span className={"rounded-[999px] px-[12px] py-[3px] text-[13px] font-bold " + (active ? "bg-[color-mix(in_srgb,rgb(var(--gn))_16%,transparent)] text-green" : "bg-[rgba(var(--ln),.16)] text-muted")}>{status}</span></div>
      <div className="flex items-center gap-[14px] [&_b]:block [&_b]:text-[17px]/[1.3] [&_small]:block"><AstroAvatar id={sub.a} size={48} name={name} /><div><b>{name}</b>{spec ? <small>{spec}</small> : null}</div></div>
      <section className={PART}>
        <p className="mx-0 mt-0 mb-[8px]"><b className="text-[24px]/[1.2]">{"₹" + sub.p}</b><small>{" / " + PLAN_DAYS + " days"}</small></p>
        <b className="block text-[17px]/[1.3]">{sub.tier + " Plan"}</b>
      </section>
      <section className={PART}>
        <h3 className={HEADING}>Plan Benefits</h3>
        <ul className="mx-0 mt-[16px] mb-0 flex list-none flex-col gap-[16px] p-0">{benefits.map(([t, d]) => (<li key={t} className="m-0 flex items-center gap-[14px]"><svg className="h-[20px] w-[20px] flex-none" viewBox="0 0 24 24" aria-hidden="true"><circle className="fill-[#15803d]" cx="12" cy="12" r="11" /><path className="fill-none stroke-white stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]" d="M7 12.500l3.400 3.400L17 9" /></svg><div><b className="block text-[16px]/[1.3]">{t}</b><small className="block">{d}</small></div></li>))}</ul>
      </section>
      <section className={PART}><dl className="m-0 grid grid-cols-2 gap-x-[16px] gap-y-[20px]">{facts.map(([k, v]) => (<div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mx-0 mt-[2px] mb-0 text-[16px] font-bold text-ink">{v}</dd></div>))}</dl></section>
      <div className={PART + " flex flex-wrap items-center justify-between gap-[12px]"}><small>{"Subscription ID: " + sub.id}</small><button className="btn-g min-h-[44px] rounded-[10px] px-[18px] py-[8px] text-[15px]" onClick={onClose}>Close</button></div>
    </div>
  );
}
