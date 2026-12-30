import React, { useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";

const BOX = "card fixed top-[68px] right-[24px] z-60 box-border flex max-h-[calc(100vh-90px)] w-[380px] max-w-[calc(100vw-24px)] flex-col gap-[10px] bg-(--surf)! bg-repeat! p-[14px] shadow-[0_10px_30px_rgba(8,4,30,.6)]! to-560:top-[64px] to-560:right-[12px] to-560:left-[12px] to-560:w-auto";
const ITEM = "flex cursor-pointer items-start gap-[10px] rounded-none border-0 border-t border-[rgba(var(--ln),.16)] px-[6px] py-[10px] text-left text-ink first:border-t-0 ";
const ITEM_READ = "bg-transparent [&:hover]:bg-[rgba(var(--gl),.12)]";
const ITEM_UNREAD = "bg-[color-mix(in_srgb,rgb(var(--gd))_8%,transparent)]";
const DOT = "mt-[7px] h-[8px] w-[8px] flex-none rounded-[50%] ";
const TITLE = "flex flex-wrap items-center gap-[8px] text-[14px] ";

// Bell preview: the latest few notifications from the same list as Activity > Notifications.
// Opening one marks it read there too; "View All" opens Activity on the Notifications tab.
function NotifDropdown() {
  const app = useApp();
  const ref = useRef(null);
  useEffect(() => {
    if (!app.notifOpen) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target) && !(e.target.closest && e.target.closest(".navbar-bell"))) app.toggleNotif(); };
    const onKey = (e) => { if (e.key === "Escape") app.toggleNotif(); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [app.notifOpen]);
  if (!app.notifOpen) return null;
  return (
    <div className={BOX} ref={ref} role="dialog" aria-label="Notifications">
      <div className="flex items-center justify-between">
        <strong className="flex items-center gap-[8px] font-heading text-[22px]/[normal] font-semibold [font-variant-numeric:lining-nums]">Notifications{app.nfUnread ? <span className="rounded-[999px] bg-[#f6c244] px-[8px] py-[1px] font-text text-[12px]/[normal] font-bold normal-nums text-[#26175c]">{app.nfUnread}</span> : null}</strong>
        <button className="ico min-h-[40px] min-w-[40px] p-0" onClick={app.toggleNotif} aria-label="Close">✕</button>
      </div>
      <div className="mx-[-6px] my-0 flex flex-col overflow-y-auto">
        {app.bellList.map((n) => (
          <button key={n.id} className={ITEM + (n.read ? ITEM_READ : ITEM_UNREAD)} onClick={n.open}>
            <span className={DOT + (n.read ? "bg-transparent" : "bg-[#f6c244]")} role="img" aria-label={n.read ? "Read" : "Unread"} />
            <span className="flex min-w-0 flex-col gap-[1px]"><span className={TITLE + (n.read ? "font-medium" : "font-semibold")}>{n.title}{n.pri === "Critical" ? <i className="rounded-[999px] bg-[rgba(240,120,120,.2)] px-[8px] py-[1px] text-[11px] font-bold text-red not-italic">Critical</i> : null}</span><span className="line-clamp-2 text-[13px] [overflow-wrap:anywhere] text-muted">{n.text}</span><span className="text-[12px] text-subtle">{n.when}</span></span>
          </button>
        ))}
        {app.bellList.length === 0 ? <p className="mx-0 my-[12px] text-center text-muted">You have no notifications.</p> : null}
      </div>
      <button className="btn-p min-h-[44px] w-full" onClick={app.goNotifCenter}>View All</button>
    </div>
  );
}

export default NotifDropdown;
