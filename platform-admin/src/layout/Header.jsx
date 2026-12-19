import { useEffect, useState } from 'react';
import BrandMark from '../components/BrandMark.jsx';
import Icon from '../components/icons.jsx';
import AccountMenu from './AccountMenu.jsx';
import GlobalSearch from './GlobalSearch.jsx';
import { isSuperAdmin } from '../data/assistantsStore.js';
import NotificationsMenu from './NotificationsMenu.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const istDateTime = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
  timeZoneName: 'short',
});

// The only date/time shown in the app shell (dashboard spec §2: current IST date/time).
function IstClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <time className="topbar__clock" dateTime={now.toISOString()} aria-live="off">
      {istDateTime.format(now)}
    </time>
  );
}

export default function Header({
  session,
  onSignOut,
  onOpenNav,
  navOpen,
  navId,
  isDrawer,
  theme,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebarCollapse,
}) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn topbar__menu"
        aria-label="Open navigation"
        aria-expanded={navOpen}
        aria-controls={navId}
        onClick={onOpenNav}
      >
        <Icon name="menu" />
      </button>
      {!isDrawer && (
        <button
          type="button"
          className="icon-btn topbar__collapse"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={sidebarCollapsed}
          onClick={onToggleSidebarCollapse}
        >
          <Icon name="panelLeft" />
        </button>
      )}
      <div className="topbar__brand">
        <BrandMark />
      </div>
      {/* The page name and its section are shown once, in the page heading and
          breadcrumb; the top bar keeps the date/time and the tools. */}
      <IstClock />
      <div className="topbar__actions">
        <GlobalSearch superAdmin={isSuperAdmin(session)} />
        <NotificationsMenu />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <AccountMenu session={session} onSignOut={onSignOut} />
      </div>
    </header>
  );
}
