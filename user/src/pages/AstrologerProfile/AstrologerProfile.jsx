import React, { useLayoutEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useInstant } from "../Instant/InstantContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import LiveBadge from "./LiveBadge";
import ProfileMenu from "./ProfileMenu";
import ProfilePosts, { SECTION } from "./ProfilePosts";
import ProfileReviews from "./ProfileReviews";
import { useBlocked, unblock } from "../../data/blockStore";
import { useGoBack } from "../../components/BackButton/BackButton";

function ServiceIcon({ name }) {
  const lower = (name || "").toLowerCase();
  if (lower.includes("question") || lower.includes("text")) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    );
  }
  if (lower.includes("appointment") || lower.includes("schedule")) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    );
  }
  if (lower.includes("call")) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function AstrologerProfile() {
  const app = useApp();
  const goBack = useGoBack("/explore");
  const navigate = useNavigate();
  const instant = useInstant();
  const [params] = useSearchParams();
  const linkId = params.get("id");
  const block = useBlocked().find((b) => b.astro === app.cur.id);
  // The address decides which astrologer is shown; an old address without an id gets one.
  useLayoutEffect(() => {
    if (linkId === null) navigate("/astro?id=" + app.cur.id, { replace: true });
    else if (!/^\d+$/.test(linkId) || !app.showAstro(Number(linkId))) { app.homeToast("This profile was not found"); navigate("/explore", { replace: true }); }
  }, [linkId]);
  const handleJoinLive = (live) => {
    const audKey =
      live.audience === "Followers"
        ? "followers"
        : live.audience === "Subscribers"
          ? "subs"
          : live.audience === "Gold & Platinum"
            ? "tier"
            : "public";
    navigate("/services/live/watch?id=" + encodeURIComponent(live.id || "mi-live"), {
      state: {
        fromAstro: true,
        live: {
          id: live.id || "mi-live",
          photo: app.cur.id,
          initials: app.cur.ini,
          name: app.cur.name,
          spec: app.cur.spec,
          topic: live.title,
          audience: live.audience || "Public",
          aud: audKey,
          viewers: "418 watching",
          duration: "Live now",
        },
      },
    });
  };

  return (
    <div className="page gap-0">
      {/* Top Banner */}
      <header className="mt-[-32px] mr-[calc(50%-50vw)] ml-[calc(50%-50vw)] border-b border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,var(--acc)_18%,var(--surf))] px-[24px] pt-[20px] pb-[80px] to-640:mt-[-16px] to-640:px-[16px] to-640:pt-[14px] to-640:pb-[64px]">
        <div className="mx-auto my-0 flex max-w-[1024px] flex-wrap items-center justify-between gap-[16px]">
          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              className="ico min-h-[40px] min-w-[40px] p-0"
              aria-label="Back"
              onClick={goBack}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-[14px] text-muted">
              Astrologers / <strong className="font-semibold text-ink">{app.cur.name}</strong>
            </span>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-[10px]">
            {block ? null : <SaveAstroButton id={app.cur.id} name={app.cur.name} label />}
            {block ? null : <ProfileMenu key={app.cur.id} id={app.cur.id} name={app.cur.name} />}
          </div>
        </div>
      </header>

      <div className="relative z-[1] m-[-56px_auto_0] box-border flex w-full max-w-[1024px] flex-col gap-[40px] px-[24px] pt-0 pb-[64px] to-640:gap-[24px] to-640:px-[4px] to-640:pb-[36px]">
      {block ? (
        <section className="card flex flex-col gap-[12px] p-[24px]">
          <h2 className="m-0 font-heading text-[22px]/[1.2] font-semibold lining-nums">You blocked {app.cur.name}</h2>
          <p className="m-0 leading-[1.4] text-muted">Unblock to see this profile again. What you already paid for continues.</p>
          <div><button type="button" className="btn-p" onClick={() => { unblock(block.id); app.homeToast(app.cur.name + " unblocked"); }}>Unblock</button></div>
        </section>
      ) : app.pf.dnd ? (
        <section className="card flex flex-col gap-[12px] p-[24px]">
          <h2 className="m-0 font-heading text-[22px]/[1.2] font-semibold lining-nums">This astrologer is unavailable</h2>
          <p className="m-0 leading-[1.4] text-muted">
            The profile is hidden while the astrologer is in Do Not Disturb. Nothing can be bought, booked, asked or started right now. Your existing confirmed appointments and valid slots keep their rules.
          </p>
        </section>
      ) : (
        <>
          {/* Hero Profile Card */}
          <section aria-label="Astrologer overview">
            <article className="card flex flex-col gap-[22px] p-[28px]">
              <div className="flex flex-wrap items-center justify-between gap-[24px]">
                <div className="flex flex-[1_1_320px] items-start gap-[20px]">
                  <div className="shrink-0">
                    <AstroAvatar id={app.cur.id} size={100} name={app.cur.name} status={(app.exCards.find((a) => a.id === app.cur.id) || {}).avail} />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <div className="flex flex-wrap items-center gap-[10px]">
                      <h1 className="m-0 font-heading text-[28px] font-bold tracking-[-.01em] text-ink">{app.cur.name}</h1>
                      <LiveBadge key={app.cur.id} lives={app.fp.lives} onJoin={handleJoinLive} onAll={() => navigate("/services/live")} />
                      {app.fp.subStatus ? (
                        <span className="tag text-[12px] font-semibold">{app.fp.subStatus}</span>
                      ) : null}
                    </div>
                    <p className="m-0 text-[15px] font-semibold text-em">
                      {app.cur.spec}
                    </p>
                    <p className="m-[2px_0_0] text-[14px] font-normal text-muted">{app.cur.langs}</p>
                    <p className="m-[2px_0_0] text-[14px] text-ink">
                      {((app.exCards.find((a) => a.id === app.cur.id) || {}).yearsN || 0) + " yrs exp · "}
                      {app.pf.noReviews ? null : <span className="text-[17px]/[1] text-[color-mix(in_srgb,var(--gold)_78%,#fff3b0)]" aria-hidden="true">★ </span>}
                      <b>{app.pf.rating.replace("★ ", "")}</b>
                    </p>
                    <p className="m-[4px_0_0] max-w-[60ch] text-[14px]/[1.5] text-muted">{app.pf.bio}</p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-[10px] to-640:w-full to-640:[&>button]:flex-auto">
                  <button className={app.fp.followCls} onClick={app.fp.toggleFollow}>
                    {app.fp.followLabel}
                  </button>
                  {app.isSub ? (
                    <button className="btn-g" onClick={() => navigate("/perks/plans?focus=sub-" + app.cur.id + "-" + app.planInfo[app.cur.id].tier.toLowerCase() + "&manage=" + app.cur.id)}>Manage Subscription</button>
                  ) : (
                    <button className={app.subCls} onClick={app.toggleSub}>{app.subLabel}</button>
                  )}
                </div>
              </div>
            </article>
          </section>

          {/* 4-Column Horizontal Services Strip */}
          <section aria-labelledby="services-heading" className={SECTION}>
            <h2 id="services-heading" className="m-0 font-heading text-[22px] font-semibold text-ink">Services</h2>
            <div className="grid grid-cols-4 items-stretch gap-[16px] to-1024:grid-cols-2 to-560:grid-cols-[1fr]">
              {app.astroSvc.map((v, i1) => {
                const handleStart = v.kind ? () => instant.begin(app.cur, v.kind, "book") : v.go;
                return (
                  <article key={i1} className="card flex flex-col justify-between gap-[18px] p-[20px]">
                    <div className="flex flex-col gap-[12px]">
                      <div className="flex h-[40px] w-[40px] items-center justify-center rounded-[10px] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-em">
                        <ServiceIcon name={v.name} />
                      </div>
                      <div className="flex flex-col gap-[4px]">
                        <h3 className="m-0 text-[16px] font-semibold text-ink">{v.name}</h3>
                        {v.price ? <p className="m-0 text-[20px] font-bold text-ink lining-nums tabular-nums">{v.price}</p> : null}
                        <p className="m-0 text-[13px]/[1.4] text-muted">{v.note}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-g w-full px-[10px] text-center whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-55"
                      disabled={v.off}
                      aria-label={v.label + ": " + v.name + " with " + app.cur.name}
                      onClick={handleStart}
                    >
                      {v.label}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <ProfilePosts key={"p" + app.cur.id} posts={app.fp.posts} />
          <ProfileReviews key={"r" + app.cur.id} reviews={app.pf.reviews} me={app.pini} />
        </>
      )}
      </div>
    </div>
  );
}

export default AstrologerProfile;
