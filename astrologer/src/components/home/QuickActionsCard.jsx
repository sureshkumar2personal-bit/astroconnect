import { useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';

// "4:00 PM – 8:00 PM" → "4–8 PM" (compact form for narrow tiles; derived from the data, never hardcoded).
const compactRange = (r) => {
  const m = /^(\d{1,2})(?::00)?\s*(AM|PM)\s*[–-]\s*(\d{1,2})(?::00)?\s*(AM|PM)$/i.exec(r || '');
  if (!m) return r;
  return m[2].toUpperCase() === m[4].toUpperCase() ? `${m[1]}–${m[3]} ${m[2].toUpperCase()}` : `${m[1]} ${m[2].toUpperCase()}–${m[3]} ${m[4].toUpperCase()}`;
};

function PeakAction({ action, peak }) {
  const [open, setOpen] = useState(false);
  const maxDay = Math.max(...peak.days.map((d) => d.value));
  const maxPeriod = Math.max(...peak.periods.map((p) => p.value));
  return (
    <div className={`ac-qa__peak${open ? ' is-open' : ''}`}>
      <button type="button" className="ac-qa__tile ac-qa__tile--peak" aria-expanded={open}
        aria-controls="peak-details" onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
        <span className="ac-qa__ic" aria-hidden="true"><Icon name={action.icon} size={20} stroke={1.8} /></span>
        <span className="ac-qa__txt">
          <b><span className="ac-qa__long">{action.label}</span><span className="ac-qa__short">{action.short}</span></b>
          <span className="ac-qa__peaktime">
            <span className="ac-qa__dots" aria-hidden="true">
              {peak.periods.map((p) => <i key={p.key} className={p.key === peak.peak ? 'is-peak' : ''} />)}
            </span>
            <span className="ac-qa__long">{peak.peak} · {peak.range}</span>
            <span className="ac-qa__short">{peak.peak} {compactRange(peak.range)}</span>
          </span>
        </span>
        <span className="ac-qa__spark" aria-hidden="true">
          {peak.days.map((d) => <i key={d.key} style={{ '--h': `${(d.value / maxDay) * 100}%` }} />)}
        </span>
        <Icon name="chevronDown" size={16} className="ac-qa__go" />
      </button>
      <div id="peak-details" className="ac-qa__details">
        <div className="ac-qa__details-head">
          <b>Peak Demand Hours</b>
          <span>{peak.window}</span>
        </div>
        <p className="ac-qa__peakline"><Icon name="crown" size={14} />Busiest: {peak.peak} · {peak.range}</p>
        <p className="ac-qa__total"><b>{peak.total}</b> bookings and requests</p>
        <div className="ac-qa__chart">
          {peak.days.map((d) => (
            <span key={d.key} className={peak.peak === 'Evening' && d.value === maxDay ? 'is-busiest' : ''}>
              <i style={{ '--h': `${(d.value / maxDay) * 100}%` }} />
              <small>{d.key}</small>
            </span>
          ))}
        </div>
        <div className="ac-qa__periods">
          {peak.periods.map((p) => (
            <div key={p.key} className={p.key === peak.peak ? 'is-peak' : ''}>
              <span><b>{p.key}</b><small>{p.range}</small></span>
              <span className="ac-qa__periodbar"><i style={{ '--w': `${(p.value / maxPeriod) * 100}%` }} /></span>
              <b>{p.value}</b>
            </div>
          ))}
        </div>
        <div className="ac-qa__split">
          {peak.breakdown.map((b) => <span key={b.label}>{b.label}<b>{b.value}</b></span>)}
        </div>
        <a href="#/analytics" className="ac-qa__analytics">View Analytics<Icon name="chevronRight" size={14} /></a>
      </div>
    </div>
  );
}

export default function QuickActionsCard({ actions, peak }) {
  return (
    <nav className="ac-qa" aria-label="Home shortcuts">
      {actions.map((q) => q.key === 'peak' && peak ? (
        <PeakAction key={q.key} action={q} peak={peak} />
      ) : (
        <a key={q.key} href={q.href} className="ac-qa__tile" aria-label={q.sub ? `${q.label}: ${q.sub}` : q.label}>
          <span className="ac-qa__ic" aria-hidden="true"><Icon name={q.icon} size={20} stroke={1.8} /></span>
          <span className="ac-qa__txt">
            <b><span className="ac-qa__long">{q.label}</span><span className="ac-qa__short">{q.short || q.label}</span></b>
            {q.sub && <span>{q.sub}</span>}
          </span>
          <Icon name="chevronRight" size={18} className="ac-qa__go" />
        </a>
      ))}
    </nav>
  );
}
