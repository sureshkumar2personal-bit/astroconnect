import React, { Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useInstant } from "../Instant/InstantContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { LiveCoverflow } from "../../components/ui/LiveCoverflow";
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
            <SaveAstroButton id={app.cur.id} name={app.cur.name} label />
            <button type="button" className="btn-g ap-banner-btn" onClick={app.openReport}>
              Share or report
            </button>
          </div>
        </div>
      </header>

      <div className="ap-main-stack">
      {app.pf.dnd ? (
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
                    <AstroAvatar id={app.cur.id} size={96} name={app.cur.name} />
                  </div>
                  <div className="ap-hero-info">
                    <div className="ap-name-row">
                      <h1 className="ap-name">{app.cur.name}</h1>
                      {app.fp.subStatus ? (
                        <span className="tag ap-sub-badge">{app.fp.subStatus}</span>
                      ) : null}
                    </div>
                    <p className="ap-spec">
                      {app.cur.spec}{" "}
                      <span className="ap-langs">· {app.cur.langs}</span>
                    </p>
                    <p className="ap-bio">{app.pf.bio}</p>
                  </div>
                </div>

                <div className="ap-hero-actions">
                  <button className={app.fp.followCls} onClick={app.fp.toggleFollow}>
                    {app.fp.followLabel}
                  </button>
                  <button className={app.subCls} onClick={app.toggleSub}>
                    {app.subLabel}
                  </button>
                </div>
              </div>

              {/* Metadata & Rating Footer Strip */}
              <div className="ap-hero-footer">
                <div className="ap-rating-strip">
                  <span className="ap-star-icon" aria-hidden="true">★</span>
                  <span className="ap-rating-val">{app.pf.rating}</span>
                  <span className="ap-rating-note">· rating counts Published reviews only</span>
                </div>
                <div className="ap-footer-links">
                  {app.fp.subStatus ? (
                    <span className="ap-footer-status">{app.fp.subStatus}</span>
                  ) : null}
                  <button type="button" className="ap-link-btn" onClick={app.openTerms}>
                    Subscription terms
                  </button>
                  <button type="button" className="ap-link-btn ap-link-muted" onClick={app.openReport}>
                    Share or report
                  </button>
                </div>
              </div>
            </article>
          </section>

          {/* 4-Column Horizontal Services Strip */}
          <section aria-labelledby="services-heading" className="ap-section">
            <h2 id="services-heading" className="ap-section-title">Services</h2>
            <div className="ap-services-grid">
              {app.astroSvc.map((v, i1) => {
                const lower = (v.name || "").toLowerCase();
                const isInstant = lower === "instant call" || lower === "instant chat";
                const handleStart = isInstant
                  ? () => instant.begin(app.cur, lower === "instant call" ? "call" : "chat", "book")
                  : v.go;
                return (
                  <article key={i1} className="card ap-service-card">
                    <div className="ap-service-top">
                      <div className="ap-service-icon">
                        <ServiceIcon name={v.name} />
                      </div>
                      <div className="ap-service-text">
                        <h3 className="ap-service-name">{v.name}</h3>
                        <p className="ap-service-note">{v.note}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-g ap-service-btn"
                      onClick={handleStart}
                    >
                      Start
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Packages + Live Sessions Band */}
          <section aria-labelledby="packages-heading" className="ap-band-grid">
            <div className="ap-band-main ap-section">
              <h2 id="packages-heading" className="ap-section-title">
                Instant Call and Instant Chat packages
              </h2>
              <div className="ap-pkgs-grid">
                {app.pf.pkgs.map((k, i1) => {
                  const instantKind = String(k.kind || "").toLowerCase().includes("chat") ? "chat" : "call";
                  const rows = Array.isArray(k.rows)
                    ? k.rows
                    : String(k.items || "")
                        .split(/\s{2,}·\s{2,}|\s*,\s*/)
                        .filter(Boolean)
                        .map((item) => {
                          const parts = item.split(/\s*[·:]\s*/);
                          const m = parseInt(parts[0], 10) || 5;
                          return { mins: m, label: parts[0], price: parts[1] };
                        });
                  return (
                    <div key={i1} className="card ap-pkg-card">
                      <button
                        type="button"
                        className="ap-pkg-head ap-pkg-head-btn"
                        onClick={() => instant.begin(app.cur, instantKind, "book")}
                      >
                        <ServiceIcon name={k.kind} />
                        <span>{k.kind}</span>
                      </button>
                      <div className="ap-pkg-list">
                        {rows.map((row, rIdx) => (
                          <button
                            key={rIdx}
                            type="button"
                            className="ap-pkg-row"
                            onClick={() => instant.begin(app.cur, instantKind, "book", row.mins)}
                          >
                            <span>{row.mins ? `${row.mins} min` : row.label}</span>
                            {row.price != null ? (
                              <span className="ap-pkg-price">
                                {typeof row.price === "number" ? `₹${row.price}` : row.price}
                              </span>
                            ) : null}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ap-band-side ap-section">
              <h2 className="ap-section-title">Live sessions</h2>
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
            </div>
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
                  {app.pf.reviews.length} published reviews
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
