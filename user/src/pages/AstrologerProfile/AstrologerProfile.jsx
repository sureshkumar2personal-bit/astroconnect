import React, { Fragment, useLayoutEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useInstant } from "../Instant/InstantContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { LiveCoverflow } from "../../components/ui/LiveCoverflow";
import ProfileMenu from "./ProfileMenu";
import { useBlocked, unblock } from "../../data/blockStore";
import "./AstrologerProfile.css";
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
    <div className="astrologer-profile-page page">
      {/* Top Banner */}
      <header className="ap-banner">
        <div className="ap-banner-inner">
          <div className="ap-banner-left">
            <button
              type="button"
              className="ico ap-back-btn"
              aria-label="Back"
              onClick={goBack}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="ap-breadcrumb">
              Astrologers / <strong>{app.cur.name}</strong>
            </span>
          </div>

          <div className="ap-banner-actions">
            {block ? null : <SaveAstroButton id={app.cur.id} name={app.cur.name} label />}
            {block ? null : <ProfileMenu key={app.cur.id} id={app.cur.id} name={app.cur.name} />}
          </div>
        </div>
      </header>

      <div className="ap-main-stack">
      {block ? (
        <section className="card ap-unavail">
          <h2 className="u-28">You blocked {app.cur.name}</h2>
          <p className="u-30">Unblock to see this profile again. What you already paid for continues.</p>
          <div><button type="button" className="btn-p" onClick={() => { unblock(block.id); app.homeToast(app.cur.name + " unblocked"); }}>Unblock</button></div>
        </section>
      ) : app.pf.dnd ? (
        <section className="card ap-unavail">
          <h2 className="u-28">This astrologer is unavailable</h2>
          <p className="u-30">
            The profile is hidden while the astrologer is in Do Not Disturb. Nothing can be bought, booked, asked or started right now. Your existing confirmed appointments and valid slots keep their rules.
          </p>
        </section>
      ) : (
        <>
          {/* Hero Profile Card */}
          <section aria-label="Astrologer overview">
            <article className="card ap-hero">
              <div className="ap-hero-main">
                <div className="ap-hero-identity">
                  <div className="ap-avatar-wrap">
                    <AstroAvatar id={app.cur.id} size={100} name={app.cur.name} status={(app.exCards.find((a) => a.id === app.cur.id) || {}).avail} />
                  </div>
                  <div className="ap-hero-info">
                    <div className="ap-name-row">
                      <h1 className="ap-name">{app.cur.name}</h1>
                      {app.fp.subStatus ? (
                        <span className="tag ap-sub-badge">{app.fp.subStatus}</span>
                      ) : null}
                    </div>
                    <p className="ap-spec">
                      {app.cur.spec}
                    </p>
                    <p className="ap-langs">{app.cur.langs}</p>
                    <p className="ap-facts">
                      {((app.exCards.find((a) => a.id === app.cur.id) || {}).yearsN || 0) + " yrs exp · "}
                      {app.pf.noReviews ? null : <span className="ap-star-icon" aria-hidden="true">★ </span>}
                      <b>{app.pf.rating.replace("★ ", "")}</b>
                    </p>
                    <p className="ap-bio">{app.pf.bio}</p>
                  </div>
                </div>

                <div className="ap-hero-actions">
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
          <section aria-labelledby="services-heading" className="ap-section">
            <h2 id="services-heading" className="ap-section-title">Services</h2>
            <div className="ap-services-grid">
              {app.astroSvc.map((v, i1) => {
                const handleStart = v.kind ? () => instant.begin(app.cur, v.kind, "book") : v.go;
                return (
                  <article key={i1} className="card ap-service-card">
                    <div className="ap-service-top">
                      <div className="ap-service-icon">
                        <ServiceIcon name={v.name} />
                      </div>
                      <div className="ap-service-text">
                        <h3 className="ap-service-name">{v.name}</h3>
                        {v.price ? <p className="ap-service-price">{v.price}</p> : null}
                        <p className="ap-service-note">{v.note}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-g ap-service-btn"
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

          {/* Live sessions */}
          <section aria-labelledby="live-heading" className="ap-section">
              <h2 id="live-heading" className="ap-section-title">Live sessions</h2>
              {app.fp.hasLive ? (
                <LiveCoverflow items={app.fp.lives} onJoin={handleJoinLive} />
              ) : (
                <div className="card ap-live-empty">
                  <div className="ap-live-empty-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 2l20 20" />
                      <path d="M8.5 16.5a5 5 0 0 1 0-9" />
                      <path d="M15.5 7.5a5 5 0 0 1 1.3 6.7" />
                      <circle cx="12" cy="12" r="1" />
                    </svg>
                  </div>
                  <p className="ap-live-empty-title">No live session right now.</p>
                  <p className="ap-live-empty-desc">
                    Only the audience the astrologer selects gets a Live notification.
                  </p>
                </div>
              )}
          </section>

          {/* Posts Band */}
          <section aria-labelledby="posts-heading" className="ap-section">
            <h2 id="posts-heading" className="ap-section-title">Posts</h2>
            <div className="ap-two-col-grid">
              {app.fp.posts.map((p, i1) => (
                <article key={i1} className={`card ap-post-card ${!p.general ? "ap-post-sub" : ""}`}>
                  <div className="ap-post-body">
                    <span className="pill ap-post-kind">{p.kind}</span>
                    <h3 className="ap-post-title">{p.title}</h3>
                    {p.locked ? (
                      <p className="ap-lock">
                        {"🔒 "}
                        {p.why}
                      </p>
                    ) : (
                      <p className="ap-post-text">{p.text}</p>
                    )}
                  </div>
                  {p.general ? (
                    <div className="ap-post-actions">
                      <div className="ap-row">
                        <button
                          className={p.liked ? "chip on" : "chip"}
                          onClick={p.like}
                        >
                          {p.liked ? "♥ Liked" : "♡ Like"}
                          {" · "}
                          {p.likes}
                        </button>
                      </div>
                      {p.comments.map((c, i2) => (
                        <Fragment key={i2}>
                          <div className="ap-cm">{c}</div>
                        </Fragment>
                      ))}
                      <div className="ap-row">
                        <input
                          className="inp"
                          aria-label={"Comment on " + p.title}
                          placeholder="Write a comment"
                          value={p.draft}
                          onChange={p.onDraft}
                        />
                        <button className="btn-g" onClick={p.comment}>
                          Comment
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          {/* Reviews Grid (2-Column) */}
          <section aria-labelledby="reviews-heading" className="ap-section">
            <div className="ap-section-header">
              <h2 id="reviews-heading" className="ap-section-title">Reviews</h2>
              {!app.pf.noReviews ? (
                <span className="ap-reviews-count">
                  {app.pf.reviews.length} {app.pf.reviews.length === 1 ? "review" : "reviews"}
                </span>
              ) : null}
            </div>
            <div className="ap-two-col-grid">
              {app.pf.reviews.map((r, i1) => {
                const isMine = String(r.src || "").toLowerCase().includes("your review");
                const isNoFeedback = r.text === "No written feedback";
                return (
                  <article key={i1} className={`card ap-review-card ${isMine ? "ap-review-mine" : ""}`}>
                    <div className="ap-review-head">
                      <div className="ap-stars" aria-label={r.stars}>
                        {String(r.stars || "").split("").map((ch, sIdx) => (
                          <span key={sIdx} className={ch === "☆" ? "ap-star-empty" : "ap-star-filled"} aria-hidden="true">
                            {ch === "☆" ? "★" : ch}
                          </span>
                        ))}
                      </div>
                      <span className={`ap-review-src ${isMine ? "ap-review-src-mine" : ""}`}>{r.src}</span>
                    </div>
                    <p className={`ap-review-text ${isNoFeedback ? "ap-review-empty" : ""}`}>
                      {"“"}
                      {r.text}
                      {"”"}
                    </p>
                  </article>
                );
              })}
              {app.pf.noReviews ? (
                <div className="card ap-review-card">
                  <p className="u-30">No reviews yet.</p>
                </div>
              ) : null}
            </div>
          </section>
        </>
      )}
      </div>
    </div>
  );
}

export default AstrologerProfile;
