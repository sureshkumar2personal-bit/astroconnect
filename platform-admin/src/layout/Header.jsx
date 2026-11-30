import { useEffect, useState } from 'react';
import BrandMark from '../components/BrandMark.jsx';
import Icon from '../components/icons.jsx';
import AccountMenu from './AccountMenu.jsx';
import GlobalSearch from './GlobalSearch.jsx';
import NotificationsMenu from './NotificationsMenu.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const istDateTime = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
  timeZoneName: 'short',
});

function IstClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <p className="topbar__clock" aria-live="off">{istDateTime.format(now)}</p>;
}

export default function Header({
  title,
  group,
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
      <div className="topbar__title">
        {group && <span className="topbar__crumb">{group}</span>}
        <span className="topbar__page">
          <span className="topbar__page-icon" aria-hidden="true"><Icon name={title === 'Dashboard' ? 'dashboard' : 'document'} size={16} /></span>
          <span>{title}</span>
        </span>
        <IstClock />
      </div>
      <div className="topbar__actions">
        <GlobalSearch />
        <NotificationsMenu />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        <AccountMenu session={session} onSignOut={onSignOut} />
      </div>
    </header>
  );
}
