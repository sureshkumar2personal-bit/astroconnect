import RequestRail from '@/components/home/RequestRail.jsx';

// Page title header under the app top bar (layout/TopBar.jsx, which holds the brand, availability, theme, bell,
// account and All sections menu). Desktop/tablet: breadcrumb, title, subtitle. Mobile: back button and the screen title.
// Section pages outside My Work pass their own `crumb` (or none).
export default function WorkHeader({ mobile, title, subtitle, crumb = 'My Work', onBack, theme, onToggleTheme, unread, availability, profile, showTools = true, action = null }) {
  if (mobile) {
    return (
      <>
      <header className="mtop">
        <div className="row">
          {onBack && <button type="button" className="back" onClick={onBack} aria-label="Back">‹</button>}
          <h1>{title}</h1>
          {action && <div className="top-act">{action}</div>}
        </div>
      </header>
      {/* Incoming Instant Call / Chat requests on every page (while Call or Chat is ON). */}
      <RequestRail a={availability} />
      </>
    );
  }
  return (
    <>
    <header className="top">
      <div className="grow">
        {crumb && <div className="muted">{crumb} › {title}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {action && <div className="top-act">{action}</div>}
    </header>
    <RequestRail a={availability} />
    </>
  );
}
