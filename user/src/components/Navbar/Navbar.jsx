import React, { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import "./Navbar.css";

// ₹500, ₹1,25,000 or ₹500.50 (paise only when there are any)
const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

function Navbar() {
  const app = useApp();
  const profRef = useRef(null);
  const moreRef = useRef(null);
  const mobileRef = useRef(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobMore, setMobMore] = useState(false); // "More" group inside the ⋮ menu (phones)
  useEffect(() => { if (!mobileOpen) setMobMore(false); }, [mobileOpen]);
  const { pathname } = useLocation();
  const byLabel = (l) => app.nav.find((n) => n.label === l);
  const onWallet = pathname.startsWith("/wallet");
  const navigate = useNavigate();
  const moreItems = [
    { label: "Remedy Tracker", paths: ["/remedy"], go: app.goRemedy },
    { label: "My Astrologers", paths: ["/follow"], go: () => navigate("/follow") },
    { label: "Perks & Benefits", paths: ["/perks"], go: () => navigate("/perks") },
  ];
  const itemOn = (it) => it.paths.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const moreOn = moreItems.some(itemOn);
  // "More…" menu: close on an outside click or the Escape key.
  useEffect(() => {
    if (!moreOpen) return undefined;
    const onDown = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setMoreOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [moreOpen]);
  // Close the profile menu on an outside click or the Escape key.
  useEffect(() => {
    if (!app.profMenu) return undefined;
    const onDown = (e) => { if (profRef.current && !profRef.current.contains(e.target)) app.closeProf(); };
    const onKey = (e) => { if (e.key === "Escape") app.closeProf(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [app.profMenu]);
  // Close the mobile three-dot menu on an outside click or the Escape key.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onDown = (e) => { if (mobileRef.current && !mobileRef.current.contains(e.target)) setMobileOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setMobileOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [mobileOpen]);

  // Phones only (720px or less): hide on scroll down, show on scroll up (always shown near the top, after a page change, or while a navbar menu is open).
  // Wider screens keep the whole bar, including the More tab, on screen all the time.
  const headRef = useRef(null);
  const [hidden, setHidden] = useState(false);
  const menuOpen = moreOpen || mobileOpen || !!app.profMenu || !!app.notifOpen;
  const isHidden = hidden && !menuOpen;
  useEffect(() => {
    const el = headRef.current; if (!el) return undefined;
    const set = () => document.documentElement.style.setProperty("--nav-full", el.offsetHeight + "px");
    set();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(set) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); };
  }, []);
  useEffect(() => {
    let last = window.scrollY;
    const phone = () => window.innerWidth <= 720;
    const onScroll = () => {
      const y = window.scrollY;
      if (!phone()) { setHidden(false); last = y; return; }
      if (y < 80) setHidden(false);
      else if (y > last + 4) setHidden(true);
      else if (y < last - 4) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  useEffect(() => { setHidden(false); }, [pathname]);
  useEffect(() => { document.documentElement.style.setProperty("--nav-h", isHidden ? "0px" : "var(--nav-full, 72px)"); }, [isHidden]);

  return (
    <>
    <div className="navbar-spacer" aria-hidden="true" />
    <header ref={headRef} className={"navbar" + (isHidden ? " navbar-hidden" : "")}>
      <nav className="navbar-1" aria-label="Main">
        <button className="navbar-2" onClick={app.goHome}>
          <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1.5 13.6 10.4 22.5 12 13.6 13.6 12 22.5 10.4 13.6 1.5 12 10.4 10.4Z" fill="var(--em)" />
            <path
              d="M12 5.5 12.9 11.1 18.5 12 12.9 12.9 12 18.5 11.1 12.9 5.5 12 11.1 11.1Z"
              fill="var(--acc2)"
              transform="rotate(45 12 12)"
            />
          </svg>
          <span className="navbar-3">ASTROCONNECT</span>
        </button>
        <div className="navbar-4">
          {["Home", "Explore", "Services"].map((l) => byLabel(l) && (
            <button key={l} className={byLabel(l).cls} onClick={byLabel(l).go}>{l}</button>
          ))}
          <div className="navbar-more" ref={moreRef}>
            <button className={"nv navbar-morebtn" + (moreOn ? " on" : "")} onClick={() => setMoreOpen(!moreOpen)} aria-haspopup="menu" aria-expanded={moreOpen}>
              <span className="navbar-moretxt">More</span>
              <span className={"navbar-caretbox" + (moreOpen ? " open" : "")} aria-hidden="true">
                <svg className="navbar-caret" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
              </span>
            </button>
            {moreOpen ? (
              <div className="card navbar-menu navbar-more-menu" role="menu" aria-label="More">
                {moreItems.map((it) => (
                  <button key={it.label} className={"navbar-item" + (itemOn(it) ? " on" : "")} role="menuitem" aria-current={itemOn(it) ? "page" : undefined} onClick={() => { setMoreOpen(false); it.go(); }}>{it.label}</button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {/* Wallet balance: always visible (beside the ⋮ menu on phones); opens the Wallet page */}
        <button className={"ico navbar-wallet" + (onWallet ? " on" : "")} onClick={app.goWallet} aria-label={"Wallet, balance " + rupees(app.walletNow)} aria-current={onWallet ? "page" : undefined} title="Wallet">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5M16.500 13.500h.01" /></svg>
          <span>{rupees(app.walletNow)}</span>
        </button>
        <div className="navbar-desktop-actions">
        <button className="ico" onClick={app.toggleTheme} aria-label={app.themeLabel} title={app.themeLabel}>
          {app.isDark ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true">
              <path d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
            </svg>
          ) : null}
          {app.isLight ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
          ) : null}
        </button>
        <button className="ico navbar-bell" onClick={app.toggleNotif} aria-label={app.nfUnread ? "Notifications, " + app.nfUnread + " unread" : "Notifications"} aria-haspopup="dialog" aria-expanded={!!app.notifOpen}>
          {app.nfUnread ? <span className="navbar-badge" aria-hidden="true">{app.nfUnread > 9 ? "9+" : app.nfUnread}</span> : null}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--acc)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true">
            <path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4" />
          </svg>
        </button>
        <div className="navbar-prof" ref={profRef}>
          <button className="ico navbar-5" onClick={app.toggleProf} aria-label="Profile" aria-haspopup="menu" aria-expanded={app.profMenu}>{app.pini}</button>
          {app.profMenu ? (
            <div className="card navbar-menu" role="menu" aria-label="Profile menu">
              <button className="navbar-item" role="menuitem" onClick={app.viewProfile}>View profile</button>
              <button className="navbar-item" role="menuitem" onClick={app.logout}>Log out</button>
            </div>
          ) : null}
        </div>
        </div>
        <div className="navbar-mobile-actions" ref={mobileRef}>
          <button
            type="button"
            className="ico navbar-dots-btn"
            aria-label="Quick actions"
            aria-haspopup="menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>
          {mobileOpen ? (
            <div className="card navbar-menu" role="menu" aria-label="Quick actions">
              <button
                type="button"
                className="navbar-item"
                role="menuitem"
                onClick={() => { app.toggleTheme(); setMobileOpen(false); }}
              >
                {app.isDark ? "Light theme" : "Dark theme"}
              </button>
              <button
                type="button"
                className="navbar-item"
                role="menuitem"
                onClick={() => { app.toggleNotif(); setMobileOpen(false); }}
              >
                Notifications{app.nfUnread ? ` (${app.nfUnread > 9 ? "9+" : app.nfUnread})` : ""}
              </button>
              <button
                type="button"
                className="navbar-item"
                role="menuitem"
                onClick={() => { app.viewProfile(); setMobileOpen(false); }}
              >
                Profile
              </button>
              {/* Phones: the More links live here instead of in the tab row */}
              <div className="navbar-mob-more">
                <button
                  type="button"
                  className={"navbar-item navbar-mob-morebtn" + (moreOn ? " on" : "")}
                  aria-expanded={mobMore}
                  onClick={() => setMobMore((v) => !v)}
                >
                  More
                  <svg className={"navbar-caret" + (mobMore ? " open" : "")} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
                </button>
                {mobMore ? moreItems.map((it) => (
                  <button
                    key={it.label}
                    type="button"
                    role="menuitem"
                    className={"navbar-item navbar-subitem" + (itemOn(it) ? " on" : "")}
                    onClick={() => { it.go(); setMobileOpen(false); setMobMore(false); }}
                  >
                    {it.label}
                  </button>
                )) : null}
              </div>
            </div>
          ) : null}
        </div>
      </nav>
    </header>
    </>
  );
}

export default Navbar;
