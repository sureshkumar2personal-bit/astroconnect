import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../components/icons.jsx';
import { href } from '../router/useHashRoute.js';
import { loadDashboardRaw, notificationsFrom } from '../data/dashboardLive.js';

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  // Built from the same open items as the Dashboard, so each one opens a real record.
  useEffect(() => {
    let live = true;
    loadDashboardRaw().then((raw) => live && setItems(notificationsFrom(raw)), () => {});
    return () => {
      live = false;
    };
  }, []);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId();
  const unread = items.filter((n) => n.unread).length;
  const latest = items.slice(0, 6);

  useEffect(() => {
    if (!open) return undefined;
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function markRead(id) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }

  return (
    <div className="topmenu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-btn topbar__action topmenu__button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="bell" />
        {unread > 0 && <span className="topmenu__badge" aria-hidden="true">{unread > 99 ? '99+' : unread}</span>}
      </button>

      {open && (
        <div id={menuId} className="topmenu__panel" role="menu" aria-label="Notifications">
          <div className="topmenu__head">
            <div>
              <p className="topmenu__title">Notifications</p>
              <p className="topmenu__sub">{unread ? `${unread} unread` : 'No unread notifications'}</p>
            </div>
          </div>
          {latest.length ? (
            <ul className="topmenu__list">
              {latest.map((n) => (
                <li key={n.id}>
                  <a
                    className={`notice${n.unread ? ' is-unread' : ''}`}
                    href={href(n.path, n.ref)}
                    role="menuitem"
                    onClick={() => {
                      markRead(n.id);
                      setOpen(false);
                    }}
                  >
                    <span className="notice__dot" aria-hidden="true" />
                    <span className="notice__body">
                      <span className="notice__meta">{n.category} · {n.time}</span>
                      <span className="notice__title">{n.title}</span>
                      <span className="notice__detail">{n.detail}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="topmenu__empty">No notifications right now.</p>
          )}
          <div className="topmenu__foot">
            <button type="button" className="topmenu__viewall" disabled title="View All destination requires approval">
              View All
            </button>
            <span className="topmenu__foot-note">Destination deferred</span>
          </div>
        </div>
      )}
    </div>
  );
}
