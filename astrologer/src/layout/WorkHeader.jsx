import Bell from '@/components/ui/Bell.jsx';
import Logo from '@/components/ui/Logo.jsx';
import ThemeToggle from '@/components/ui/ThemeToggle.jsx';
import MoreMenu from './MoreMenu.jsx';
import RequestRail from '@/components/home/RequestRail.jsx';

function statusOf(a) {
  if (a.dnd) return { label: 'Do Not Disturb', kind: 'dnd' };
  if (a.mode === 'online') return { label: 'Online', kind: 'on' };
  return { label: 'Offline', kind: 'off' };
}

// My Work header. Desktop/tablet: breadcrumb, title, theme, status, bell, account.
// Mobile: the same brand row as Home (plus the All sections menu), then a back button and the screen title.
// Section pages outside My Work pass their own `crumb` (or none).
// `showTools` (default true) shows the theme toggle, online status, notifications and account block; only Home (its own
// header) and the My Work page show them, every other page passes false.
export default function WorkHeader({ mobile, title, subtitle, crumb = 'My Work', onBack, theme, onToggleTheme, unread, availability, profile, showTools = true }) {
  if (mobile) {
    return (
      <>
      <header className="mtop">
        <div className="ac-header__brand">
          <Logo theme={theme} className="ac-header__logo" />
          {showTools && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
          {showTools && <Bell unread={unread} />}
          <MoreMenu />
        </div>
        <div className="row">
          {onBack && <button type="button" className="back" onClick={onBack} aria-label="Back">‹</button>}
          <h1>{title}</h1>
        </div>
      </header>
      {/* Incoming Instant Call / Chat requests on every page (while Call or Chat is ON). */}
      <RequestRail a={availability} />
      </>
    );
  }
  const s = statusOf(availability);
  return (
    <>
    <header className="top">
      <div className="grow">
        {crumb && <div className="muted">{crumb} › {title}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {showTools && (
        <>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <span className="status"><span className={`dot dot-${s.kind}`} />{s.label}</span>
          <Bell unread={unread} />
          <div className="me">
            <span className="av av-me" aria-hidden="true">{profile.initial}</span>
            <div><b>{profile.name}</b><div className="muted sm">{profile.role}</div></div>
          </div>
        </>
      )}
    </header>
    <RequestRail a={availability} />
    </>
  );
}
