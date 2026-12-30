import React from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { FEATURED, findLive } from "./liveData";
import { Ic } from "./Live";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import { useGoBack } from "../../components/BackButton/BackButton";

// Join Live placeholder: confirms where Join Live leads. Streaming, comments, reactions and gifting are not designed or built.
function LiveWatch() {
  const { state } = useLocation();
  const [params] = useSearchParams();
  const x = (state && state.live) || findLive(params.get("id")) || FEATURED;
  const back = useGoBack(state && state.fromAstro ? "/astro" : "/services/live");
  return (
    <div className="page gap-[20px]">
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <button type="button" className="inline-flex min-h-[44px] cursor-pointer items-center gap-[6px] border-0 bg-transparent py-0 pr-[8px] pl-0 text-[15px] font-semibold text-em" onClick={back}>
          <Ic name="back" size={20} />
          Back
        </button>
      </div>
      <div className="flex flex-wrap items-stretch gap-[24px]">
        <div className="relative flex aspect-[16/9] min-h-[300px] min-w-0 flex-[999_1_560px] items-center justify-center overflow-hidden rounded-[18px] bg-[#13294B]">
          <div className="flex size-[150px] items-center justify-center rounded-[999px] border-[3px] border-[#D4AF63] bg-[#0F4C5C] font-heading text-[52px] font-semibold text-[#fffdf8] overflow-hidden [&_.astro-avatar]:size-full! [&_.astro-avatar]:rounded-[999px]" role="img" aria-label={x.name + " profile photo"}><AstroAvatar id={x.photo} size={150} name={x.name} /></div>
          <div>
            <span className="absolute top-[16px] left-[16px] inline-flex h-[26px] items-center gap-[6px] rounded-[6px] bg-[#c8312b] px-[10px] py-0 text-[12px] font-bold tracking-[.1em] text-white"><i className="size-[6px] rounded-[999px] bg-white" />LIVE</span>
            <span className="absolute top-[16px] right-[16px] inline-flex h-[26px] items-center gap-[6px] rounded-[999px] bg-[rgba(6,14,30,.62)] px-[10px] py-0 text-[13px] font-semibold text-white"><Ic name="eye" size={15} />{x.viewers || "418 watching"}</span>
            <span className="absolute right-[16px] bottom-[16px] left-[16px] text-center text-[13px] text-[#C9D2E3]">Live video would appear here</span>
          </div>
        </div>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-[16px] rounded-[18px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] p-[24px] text-ink">
          <div className="flex items-center gap-[12px]">
            <div className="flex size-[52px] shrink-0 items-center justify-center rounded-[999px] border-[2px] border-[#D4AF63] bg-[#0F4C5C] font-heading text-[18px] font-semibold text-[#fffdf8] overflow-hidden [&_.astro-avatar]:size-full! [&_.astro-avatar]:rounded-[999px]" role="img" aria-label={x.name + " profile photo"}><AstroAvatar id={x.photo} size={52} name={x.name} /></div>
            <div><h1 className="m-0 font-heading text-[24px] font-bold">{x.name}</h1><p className="m-0 text-[13px] text-muted">{x.spec}</p></div>
          </div>
          <p className="m-0 text-[18px]/[1.35] font-semibold">{x.topic}</p>
          <div className="flex flex-wrap gap-[6px]"><span className="inline-flex h-[26px] items-center gap-[5px] rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] px-[10px] py-0 text-[12px] font-medium text-ink"><Ic name={x.aud || "public"} size={14} />{x.audience || "Public"}</span><span className="inline-flex h-[26px] items-center gap-[5px] rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] px-[10px] py-0 text-[12px] font-medium text-ink"><Ic name="clock" size={14} />{x.duration || "Live for 18 min"}</span></div>
          <div className="flex min-h-[160px] flex-1 items-center justify-center rounded-[12px] border border-dashed border-[rgba(var(--ln),.5)] p-[18px] text-center text-[13px]/[1.5] text-muted">Live streaming, comments and reactions will be available here soon.</div>
        </aside>
      </div>
    </div>
  );
}

export default LiveWatch;
