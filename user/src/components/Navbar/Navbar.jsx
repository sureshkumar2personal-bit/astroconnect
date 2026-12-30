import React, { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";

// "navbar" (glass effect in global.css) and "navbar-bell" (NotifDropdown.jsx) are names other files look for.
// Fixed at the top; on phones it slides away while scrolling down. z-40 keeps its menus above the page content.
const BAR = "navbar fixed top-0 right-0 left-0 z-40 flex-none border-b border-[rgba(var(--ln),.22)]! bg-[color-mix(in_srgb,rgb(var(--bg0))_70%,var(--glass-base))] will-change-transform [transition:transform_.25s_ease] motion-reduce:[transition:none]";
// 1100 px or less: the tabs get their own scrolling row and the actions move into the ⋮ menu
const ROW = "mx-auto my-0 flex max-w-[1312px] items-center gap-[24px] px-[24px] py-[12px] to-1100:flex-wrap to-1100:gap-x-[10px] to-1100:gap-y-[8px] to-1100:px-[12px] to-1100:py-[10px]";
const LOGO = "flex min-h-[44px] items-center gap-[12px] border-0 bg-transparent p-0 to-1100:mr-auto to-480:min-w-0 to-480:flex-[1_1_0] to-480:gap-[8px] to-480:overflow-hidden";
const LOGO_TEXT = "[font-family:Jost,Futura,sans-serif] text-[24px] font-medium tracking-[.08em] to-900:text-[20px] to-480:text-[17px] to-480:tracking-[.06em] to-480:whitespace-nowrap";
const TABS = "flex flex-1 gap-[4px] to-1100:order-3 to-1100:flex-[1_0_100%] to-1100:overflow-x-auto to-1100:pb-[2px] to-1100:[-webkit-overflow-scrolling:touch] to-1100:[scrollbar-width:none] to-1100:[&::-webkit-scrollbar]:hidden";
const MORE = "nv group inline-flex items-center gap-[8px] py-0 pr-[8px] pl-[16px]";
const CARET = "inline-flex h-[24px] w-[24px] flex-none items-center justify-center rounded-[999px] border border-solid [transition:background-color_.2s,color_.2s,border-color_.2s,box-shadow_.2s,transform_.25s_cubic-bezier(.4,.2,.2,1)] ";
const CARET_ON = "border-[rgba(255,255,255,.5)] bg-[rgba(255,255,255,.22)] text-[#fff] shadow-none"; // on the purple tab
const CARET_OFF = "bg-[color-mix(in_srgb,rgb(var(--gl))_22%,var(--glass-base))] shadow-[0_1px_6px_rgba(var(--gl),.25)] [.group:hover_&]:border-acc2 [.group:hover_&]:shadow-[0_2px_10px_rgba(var(--gl),.45)] ";
const CARET_SHUT = "border-[rgba(var(--ln2),.45)] text-acc";
const CARET_OPEN = "border-transparent [background-image:linear-gradient(135deg,var(--cta1),var(--cta2))] text-(--ctaink)";
const caret = (on, open) => CARET + (on ? CARET_ON : CARET_OFF + (open ? CARET_OPEN : CARET_SHUT)) + (open ? " [transform:rotate(180deg)]" : "");
const MENU = "card absolute top-[calc(100%+8px)] flex flex-col gap-[2px] bg-(--surf)! bg-repeat! p-[8px] shadow-[0_10px_30px_rgba(8,4,30,.6)]! to-1100:max-w-[calc(100vw-24px)] to-1100:min-w-[min(260px,calc(100vw-24px))] ";
const MENU_RIGHT = MENU + "right-0 z-25 min-w-[180px]";
// The scrolling tab row would cut this menu off, so there it is a fixed panel under the button
const MENU_MORE = MENU + "left-0 z-25 min-w-[280px] to-1100:fixed to-1100:top-auto to-1100:left-auto to-1100:z-60 to-1100:mt-[8px]";
const ITEM = "min-h-[44px] rounded-[10px] border-0 py-[10px] pr-[14px] text-left ";
const item = (on, sub) => ITEM + (sub ? "pl-[28px] text-[15px] " : "pl-[14px] text-[17px] ") + (on ? "bg-[#5a3cc0] text-[#fff]" : "bg-transparent text-ink [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_15%,var(--glass-base))]");
const WALLET = "ico mr-[-12px] flex-none cursor-pointer py-0 pr-[14px] pl-[12px] text-[16px] font-bold whitespace-nowrap to-1100:mr-0 to-480:gap-[6px] to-480:pr-[11px] to-480:pl-[9px] to-480:text-[15px]";
const WALLET_ON = " border-transparent! bg-[#5a3cc0]! text-[#fff]! shadow-none!"; // no glass edge on the solid colour
const BADGE = "absolute top-[-4px] right-[-4px] box-border h-[18px] min-w-[18px] rounded-[999px] border-2 border-solid border-[var(--surf)] bg-[#f6c244] px-[5px] py-0 text-center font-text text-[11px]/[14px] font-bold normal-nums text-[#26175c]";
// Phones: "More" is a group inside the ⋮ menu instead of a tab
const MOB_MORE = "hidden to-720:mt-[4px] to-720:flex to-720:flex-col to-720:border-t to-720:border-[rgba(var(--ln),.2)] to-720:pt-[4px]";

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
    <div className="h-[var(--nav-full,72px)] flex-none" aria-hidden="true" />
    <header ref={headRef} className={BAR + (isHidden ? " [transform:translateY(-100%)]" : "")}>
      <nav className={ROW} aria-label="Main">
        <button className={LOGO} onClick={app.goHome}>
          <svg className="to-480:h-[24px] to-480:w-[24px] to-480:flex-none" width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1.5 13.6 10.4 22.5 12 13.6 13.6 12 22.5 10.4 13.6 1.5 12 10.4 10.4Z" fill="var(--em)" />
            <path
              d="M12 5.5 12.9 11.1 18.5 12 12.9 12.9 12 18.5 11.1 12.9 5.5 12 11.1 11.1Z"
              fill="var(--acc2)"
              transform="rotate(45 12 12)"
            />
          </svg>
          <span className={LOGO_TEXT}>ASTROCONNECT</span>
        </button>
        <div className={TABS}>
          {["Home", "Explore", "Services"].map((l) => byLabel(l) && (
            <button key={l} className={byLabel(l).cls} onClick={byLabel(l).go}>{l}</button>
          ))}
          <div className="relative to-720:hidden" ref={moreRef}>
            <button className={MORE + (moreOn ? " on" : " text-em!")} onClick={() => setMoreOpen(!moreOpen)} aria-haspopup="menu" aria-expanded={moreOpen}>
              <span>More</span>
              <span className={caret(moreOn, moreOpen)} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
              </span>
            </button>
            {moreOpen ? (
              <div className={MENU_MORE} role="menu" aria-label="More">
                {moreItems.map((it) => (
                  <button key={it.label} className={item(itemOn(it))} role="menuitem" aria-current={itemOn(it) ? "page" : undefined} onClick={() => { setMoreOpen(false); it.go(); }}>{it.label}</button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        {/* Wallet balance: always visible (beside the ⋮ menu on phones); opens the Wallet page */}
        <button className={WALLET + (onWallet ? WALLET_ON : "")} onClick={app.goWallet} aria-label={"Wallet, balance " + rupees(app.walletNow)} aria-current={onWallet ? "page" : undefined} title="Wallet">
          <svg className={"flex-none " + (onWallet ? "text-[#fff]" : "text-acc")} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5M16.500 13.500h.01" /></svg>
          <span>{rupees(app.walletNow)}</span>
        </button>
        <div className="flex items-center gap-[12px] to-1100:hidden">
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
        <button className="ico navbar-bell relative" onClick={app.toggleNotif} aria-label={app.nfUnread ? "Notifications, " + app.nfUnread + " unread" : "Notifications"} aria-haspopup="dialog" aria-expanded={!!app.notifOpen}>
          {app.nfUnread ? <span className={BADGE} aria-hidden="true">{app.nfUnread > 9 ? "9+" : app.nfUnread}</span> : null}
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
        <div className="relative" ref={profRef}>
          <button className="ico w-[44px] p-0 font-heading text-[20px] font-bold" onClick={app.toggleProf} aria-label="Profile" aria-haspopup="menu" aria-expanded={app.profMenu}>{app.pini}</button>
          {app.profMenu ? (
            <div className={MENU_RIGHT} role="menu" aria-label="Profile menu">
              <button className={item()} role="menuitem" onClick={app.viewProfile}>View profile</button>
              <button className={item()} role="menuitem" onClick={app.logout}>Log out</button>
            </div>
          ) : null}
        </div>
        </div>
        <div className="relative hidden to-1100:block" ref={mobileRef}>
          <button
            type="button"
            className="ico"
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
            <div className={MENU_RIGHT} role="menu" aria-label="Quick actions">
              <button
                type="button"
                className={item()}
                role="menuitem"
                onClick={() => { app.toggleTheme(); setMobileOpen(false); }}
              >
                {app.isDark ? "Light theme" : "Dark theme"}
              </button>
              <button
                type="button"
                className={item()}
                role="menuitem"
                onClick={() => { app.toggleNotif(); setMobileOpen(false); }}
              >
                Notifications{app.nfUnread ? ` (${app.nfUnread > 9 ? "9+" : app.nfUnread})` : ""}
              </button>
              <button
                type="button"
                className={item()}
                role="menuitem"
                onClick={() => { app.viewProfile(); setMobileOpen(false); }}
              >
                Profile
              </button>
              {/* Phones: the More links live here instead of in the tab row */}
              <div className={MOB_MORE}>
                <button
                  type="button"
                  className={item(moreOn) + " box-border flex w-full items-center justify-between"}
                  aria-expanded={mobMore}
                  onClick={() => setMobMore((v) => !v)}
                >
                  More
                  <svg className={"[transition:transform_.2s_ease]" + (mobMore ? " [transform:rotate(180deg)]" : "")} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5" /></svg>
                </button>
                {mobMore ? moreItems.map((it) => (
                  <button
                    key={it.label}
                    type="button"
                    role="menuitem"
                    className={item(itemOn(it), true) + " box-border w-full"}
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
