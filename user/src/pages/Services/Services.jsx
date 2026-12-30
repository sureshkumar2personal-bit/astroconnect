import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import BackButton from "../../components/BackButton/BackButton";

// Tints: icon, background and border colour of a card. Dark theme tints the glass; light theme uses soft pastel fills.
const GREEN = "[--ic:#8fd0a0] [--bg:color-mix(in_srgb,#8fd0a0_13%,var(--glass-base))] [--bd:color-mix(in_srgb,#8fd0a0_32%,transparent)] light:[--bg:#E6EEE3] light:[--bd:#CCDBC8] light:[--ic:#456B53]";
const ORANGE = "[--ic:#f0b060] [--bg:color-mix(in_srgb,#f0b060_13%,var(--glass-base))] [--bd:color-mix(in_srgb,#f0b060_32%,transparent)] light:[--bg:#F7E9D8] light:[--bd:#EBD5B9] light:[--ic:#9A5B24]";
const TEAL = "[--ic:#6fd4c8] [--bg:color-mix(in_srgb,#6fd4c8_13%,var(--glass-base))] [--bd:color-mix(in_srgb,#6fd4c8_32%,transparent)] light:[--bg:#DDEFEC] light:[--bd:#BFDDD8] light:[--ic:#23706E]";
const PURPLE = "[--ic:#c9a8f0] [--bg:color-mix(in_srgb,#c9a8f0_13%,var(--glass-base))] [--bd:color-mix(in_srgb,#c9a8f0_32%,transparent)] light:[--bg:#ECE7F3] light:[--bd:#D8CFE6] light:[--ic:#62528F]";

const CARD = "group card flex min-h-[220px] flex-col items-start gap-[10px] bg-(color:--bg)! p-[18px] text-left border-(color:--bd)! [transition:transform_.15s,border-color_.2s] [&:hover]:[transform:translateY(-2px)] [&:hover]:border-(color:--ic)! [&:active]:[transform:scale(.985)]! focus-visible:outline-(color:--ic) to-640:min-h-[200px] to-640:p-[14px] ";

// Card look per service: tint, description and the two icon paths.
const META = {
  "Text Question": { tint: GREEN, title: "Ask an Astrologer", desc: "Have a question? Get a personal answer from an astrologer.", d1: "M4 5h16v11H9l-5 4z", d2: "M8 9.5h8M8 12.5h5" },
  Appointment: { tint: ORANGE, desc: "Schedule a voice consultation at your convenience.", d1: "M4 6h16v14H4zM4 10.5h16", d2: "M8 3.5v4M16 3.5v4M8.5 14.5h2M13.5 14.5h2M8.5 17.5h2" },
  "Instant Call": { tint: TEAL, desc: "Speak directly with an available astrologer.", d1: "M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z", d2: "M15 4.5a5 5 0 0 1 4.5 4.5M15 8a2 2 0 0 1 1.5 1.5" },
  "Instant Chat": { tint: PURPLE, desc: "Connect instantly with an astrologer through live chat.", d1: "M3.5 4.5h11v8h-6l-3.5 3v-3h-1.5z", d2: "M17.5 9h3v8.5h-1.5v3l-3.5-3h-5v-2.5" },
  "Instant Call & Chat": { tint: TEAL, desc: "Talk or chat with an available astrologer right now.", d1: "M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z", d2: "M14 3.5h6.5v5H18l-2 2v-2h-2z" },
  Live: { tint: PURPLE, desc: "Join free live sessions from astrologers.", d1: "M4 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4z", d2: "M17 10.5 21.5 8v8L17 13.5" },
};

function Services() {
  const app = useApp();
  const navigate = useNavigate();
  // Instant Call and Instant Chat share one card; Live takes the fourth slot.
  const pick = (n) => app.services.find((v) => v.name === n);
  const cards = [
    pick("Text Question"),
    pick("Appointment"),
    { name: "Instant Call & Chat", go: () => navigate("/services/call") },
    { name: "Live", go: () => navigate("/services/live") },
  ].filter(Boolean);
  return (
    <div className="page">
      <BackButton fallback="/" />
      <section aria-labelledby="sv-choose">
        <h2 className="mx-0 mt-0 mb-[28px] font-heading text-[36px]/[1.1] font-bold to-640:mb-[20px] to-640:text-[30px]/[1.1]" id="sv-choose">Choose Your Service</h2>
        <div className="grid grid-cols-2 gap-[18px] to-640:gap-[12px]">
          {cards.map((v) => {
            const m = META[v.name] || META["Text Question"];
            return (
              <button key={v.name} className={CARD + m.tint} onClick={v.go}>
                <span className="flex size-[46px] flex-none items-center justify-center rounded-[14px] border border-(color:--bd) bg-[rgba(255,255,255,.12)] light:bg-[rgba(255,255,255,.75)]">
                  <svg className="stroke-(--ic)" width="26" height="26" viewBox="0 0 24 24" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={m.d1}></path><path d={m.d2}></path></svg>
                </span>
                <h3 className="m-0 font-heading text-[25px]/[1.1] font-bold to-640:text-[22px]/[1.1]">{m.title || v.name}</h3>
                <p className="m-0 text-[17px]/[1.3] text-muted to-640:text-[16px]/[1.3]">{m.desc}</p>
                <span className="mt-auto inline-flex min-h-[36px] items-center gap-[6px] rounded-[999px] border border-(color:--bd) bg-[rgba(255,255,255,.1)] px-[14px] py-[6px] text-[16px] font-semibold text-ink light:bg-[rgba(255,255,255,.85)]">
                  Explore
                  <svg className="[transition:transform_.15s] group-[:hover]:[transform:translateX(2px)]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <section className="flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px] rounded-[16px] border-[1.5px] border-dashed border-[rgba(var(--ln),.4)] px-[18px] py-[14px]" aria-labelledby="sv-prev-h">
        <div>
          <h2 className="m-0 font-heading text-[21px] font-bold" id="sv-prev-h">Your Previous Services</h2>
        </div>
        <button className="min-h-[44px] border-0 bg-transparent px-[6px] py-0 text-[17px] font-semibold text-acc underline underline-offset-[4px]" onClick={app.goActivity}>View Activity →</button>
      </section>
    </div>
  );
}

export default Services;
