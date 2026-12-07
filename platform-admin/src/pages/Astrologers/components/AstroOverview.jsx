import { useState } from 'react';
import Icon from '../../../components/icons.jsx';
import { formatNumber } from '../../../components/charts/chartUtils.js';
import { href } from '../../../router/useHashRoute.js';
import { photoForAstro } from '../astroPhotos.js';

const GROWTH_DATA = {
  daily: {
    total: '+18',
    sub: 'new registrations today (+4.2%)',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    area: 'M35,112 L115,96 L195,104 L275,78 L355,64 L435,58 L505,42 L505,140 L35,140 Z',
    line: 'M35,112 L115,96 L195,104 L275,78 L355,64 L435,58 L505,42',
  },
  weekly: {
    total: '+64',
    sub: 'new registrations this week (+8.9%)',
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
    area: 'M35,124 L115,110 L195,98 L275,84 L355,74 L435,48 L505,38 L505,140 L35,140 Z',
    line: 'M35,124 L115,110 L195,98 L275,84 L355,74 L435,48 L505,38',
  },
  monthly: {
    total: '+142',
    sub: 'new registrations in Nov 2026 (+12.4%)',
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    area: 'M35,120 L115,105 L195,92 L275,98 L355,68 L435,52 L505,34 L505,140 L35,140 Z',
    line: 'M35,120 L115,105 L195,92 L275,98 L355,68 L435,52 L505,34',
  },
};

export default function AstroOverview({ counts, list, onOpenDirectory }) {
  const [period, setPeriod] = useState('monthly');
  const growth = GROWTH_DATA[period];

  const total = counts.total || 0;
  const active = counts.Active || 0;
  const online = list.filter((a) => a.availability === 'Online').length;
  const offline = Math.max(0, active - online);
  const pending = list.filter((a) => a.verification === 'Pending' || a.verification === 'Resubmission').length;
  const restricted = counts.restricted || 0;

  const pct = (n, d) => (d > 0 ? ((n / d) * 100).toFixed(1) : '0.0');
  const onlinePct = pct(online, active);
  const ringDash = `${((Number(onlinePct) / 100) * 276.46).toFixed(1)} 276.46`;

  const approved = list.filter((a) => a.verification === 'Approved').length;
  const pendingOnly = list.filter((a) => a.verification === 'Pending').length;
  const resubmission = list.filter((a) => a.verification === 'Resubmission').length;
  const rejected = Math.max(0, total - approved - pendingOnly - resubmission);

  const topAstrologers = [...list]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 2);

  const kpis = [
    { label: 'Total Astrologers', value: formatNumber(total), hint: '+6.4% vs last mo', tone: 'green', icon: 'people' },
    { label: 'Active Astrologers', value: formatNumber(active), hint: `${pct(active, total)}% of total`, tone: 'muted', icon: 'userCheck' },
    { label: 'Online Now', value: formatNumber(online), hint: `${onlinePct}% available`, tone: 'green', dot: 'green' },
    { label: 'Offline', value: formatNumber(offline), hint: `${pct(offline, active)}% away / DND`, tone: 'muted', dot: 'muted' },
    { label: 'Pending Verification', value: formatNumber(pending), hint: '5 SLA > 48h', tone: 'amber', icon: 'clock' },
    { label: 'Suspended / Blocked', value: formatNumber(restricted), hint: `${pct(restricted, total)}% of total`, tone: 'muted', icon: 'userBlock', icoTone: 'red' },
  ];

  return (
    <div className="ao-wrap">
      <div className="ao-head">
        <div>
          <h1 className="ao-title">Astrologer Management Overview</h1>
        </div>
        <button type="button" className="btn-p ao-dir-btn" onClick={onOpenDirectory}>
          <Icon name="people" size={16} />
          <span>Open Directory</span>
        </button>
      </div>

      {/* 6 KPI Cards (3x2) */}
      <section className="ao-kpi-grid" aria-label="Astrologer KPIs">
        {kpis.map((k) => (
          <article key={k.label} className="ao-kpi-card">
            <div className="ao-kpi-top">
              <span className="ao-kpi-label">{k.label}</span>
              {k.dot ? (
                <span className={`ao-dot ao-dot-${k.dot}`} aria-hidden="true" />
              ) : (
                <span className={`ao-kpi-ico ao-tone-${k.icoTone || k.tone}`}>
                  <Icon name={k.icon} size={17} />
                </span>
              )}
            </div>
            <p className="ao-kpi-val">{k.value}</p>
            <span className={`ao-kpi-hint ao-tone-${k.tone}`}>{k.hint}</span>
          </article>
        ))}
      </section>

      {/* Charts Row (6 + 3 + 3) */}
      <section className="ao-charts-row" aria-label="Growth and availability">
        <article className="ao-panel ao-col-6">
          <div className="ao-panel-head">
            <div>
              <h2>Astrologer Growth</h2>
              <p className="ao-panel-sub">New astrologer registrations over time</p>
            </div>
            <div className="ao-seg" role="group" aria-label="Growth period">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`ao-seg-btn${period === p ? ' is-on' : ''}`}
                  onClick={() => setPeriod(p)}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="ao-growth-stat">
            <span className="ao-growth-total">{growth.total}</span>
            <span className="ao-growth-sub">{growth.sub}</span>
          </div>
          <div className="ao-svg-wrap">
            <svg viewBox="0 0 520 160" className="ao-growth-svg" aria-hidden="true">
              <g className="ao-grid-lines" stroke="currentColor" strokeDasharray="3 3" strokeWidth="1">
                <line x1="30" y1="20" x2="510" y2="20" />
                <line x1="30" y1="60" x2="510" y2="60" />
                <line x1="30" y1="100" x2="510" y2="100" />
                <line x1="30" y1="140" x2="510" y2="140" />
              </g>
              <path d={growth.area} className="ao-area-fill" fill="currentColor" opacity="0.22" />
              <path d={growth.line} fill="none" className="ao-line-stroke" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <g className="ao-axis-labels" fill="currentColor" textAnchor="middle">
                {growth.labels.map((lbl, idx) => (
                  <text key={lbl} x={idx === 6 ? 505 : 35 + idx * 80} y="156">
                    {lbl}
                  </text>
                ))}
              </g>
            </svg>
          </div>
        </article>

        <article className="ao-panel ao-col-3">
          <div>
            <h2>Online vs Offline</h2>
            <p className="ao-panel-sub">Live availability split</p>
          </div>
          <div className="ao-donut-wrap">
            <svg viewBox="0 0 120 120" className="ao-donut-svg">
              <circle cx="60" cy="60" r="44" fill="none" className="ao-donut-track" stroke="currentColor" strokeWidth="14" />
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                className="ao-donut-fill"
                stroke="currentColor"
                strokeWidth="14"
                strokeDasharray={ringDash}
                transform="rotate(-90 60 60)"
                strokeLinecap="round"
              />
              <text x="60" y="57" textAnchor="middle" className="ao-donut-pct">
                {onlinePct}%
              </text>
              <text x="60" y="73" textAnchor="middle" className="ao-donut-lbl">
                Online Now
              </text>
            </svg>
          </div>
          <div className="ao-split-foot">
            <div className="ao-split-row">
              <span>Online</span>
              <strong>{formatNumber(online)}</strong>
            </div>
            <div className="ao-split-row">
              <span>Offline / DND</span>
              <strong>{formatNumber(offline)}</strong>
            </div>
          </div>
        </article>

        <article className="ao-panel ao-col-3">
          <div className="ao-panel-head">
            <div>
              <h2>Verification Overview</h2>
              <p className="ao-panel-sub">All-time &amp; active queue</p>
            </div>
            <button type="button" className="ao-link" onClick={onOpenDirectory}>
              Directory
            </button>
          </div>
          <div className="ao-bars">
            <div className="ao-bar-row">
              <div className="ao-bar-meta">
                <span>Approved</span>
                <span>{formatNumber(approved)}</span>
              </div>
              <div className="ao-bar-track">
                <div className="ao-bar-fill ao-fill-green" style={{ width: `${pct(approved, total)}%` }} />
              </div>
            </div>
            <div className="ao-bar-row">
              <div className="ao-bar-meta">
                <span>Pending Review</span>
                <span className="ao-tone-amber">{formatNumber(pendingOnly)}</span>
              </div>
              <div className="ao-bar-track">
                <div className="ao-bar-fill ao-fill-amber" style={{ width: `${pct(pendingOnly, total)}%` }} />
              </div>
            </div>
            <div className="ao-bar-row">
              <div className="ao-bar-meta">
                <span>Resubmission</span>
                <span className="ao-tone-acc">{formatNumber(resubmission)}</span>
              </div>
              <div className="ao-bar-track">
                <div className="ao-bar-fill ao-fill-acc" style={{ width: `${pct(resubmission, total)}%` }} />
              </div>
            </div>
            <div className="ao-bar-row">
              <div className="ao-bar-meta">
                <span>Rejected</span>
                <span className="ao-tone-red">{formatNumber(rejected)}</span>
              </div>
              <div className="ao-bar-track">
                <div className="ao-bar-fill ao-fill-red" style={{ width: `${pct(rejected, total)}%` }} />
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* Row 3 (4 + 4 + 4) */}
      <section className="ao-row3" aria-label="Service performance, earnings, and top astrologers">
        <article className="ao-panel">
          <div>
            <h2>Service Performance</h2>
            <p className="ao-panel-sub">Completed sessions (30d)</p>
          </div>
          <div className="ao-bars">
            {[
              ['Instant Chats', '14,280', '88%', 'ao-fill-acc'],
              ['Instant Calls', '11,640', '72%', 'ao-fill-acc'],
              ['Text Questions', '8,410', '54%', 'ao-fill-acc'],
              ['Appointments', '4,920', '38%', 'ao-fill-amber'],
              ['Live Sessions', '1,185', '22%', 'ao-fill-green'],
            ].map(([lbl, val, w, cls]) => (
              <div key={lbl} className="ao-svc-row">
                <span className="ao-svc-lbl">{lbl}</span>
                <div className="ao-bar-track">
                  <div className={`ao-bar-fill ${cls}`} style={{ width: w }} />
                </div>
                <span className="ao-svc-val">{val}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="ao-panel">
          <div>
            <h2>Earnings &amp; Payouts Overview</h2>
            <p className="ao-panel-sub">Gross volume &amp; commission (30d)</p>
          </div>
          <div className="ao-earn-grid">
            <div className="ao-earn-box">
              <span>Astrologer Earnings</span>
              <p>₹18,49,200</p>
            </div>
            <div className="ao-earn-box">
              <span>Commission</span>
              <p className="ao-tone-acc">₹4,62,300</p>
            </div>
          </div>
          <div className="ao-payout-foot">
            <span className="ao-panel-sub">Payout Status Distribution</span>
            <div className="ao-stacked-bar" aria-hidden="true">
              <div className="ao-fill-green" style={{ width: '68%' }} />
              <div className="ao-fill-acc" style={{ width: '18%' }} />
              <div className="ao-fill-amber" style={{ width: '11%' }} />
              <div className="ao-fill-red" style={{ width: '3%' }} />
            </div>
            <div className="ao-stacked-labels">
              <span>Paid 68%</span>
              <span>Processing 18%</span>
              <span>Pending 11%</span>
              <span className="ao-tone-red">Failed 3%</span>
            </div>
          </div>
        </article>

        <article className="ao-panel">
          <div>
            <h2>Top-Performing Astrologers</h2>
            <p className="ao-panel-sub">Avg 4.78 ★ across 32.4k reviews</p>
          </div>
          <div className="ao-top-list">
            {topAstrologers.map((a) => (
              <a
                key={a.id}
                href={href(`/people/astrologers/${encodeURIComponent(a.id)}`)}
                className="ao-top-item"
              >
                <div className="ao-top-left">
                  <img
                    src={photoForAstro(a.id)}
                    alt={`Profile photo of ${a.name}`}
                    className="ao-top-av ap-avatar-img"
                  />
                  <div>
                    <p className="ao-top-name">{a.name}</p>
                    <p className="ao-top-meta">
                      {(a.specializations || []).slice(0, 2).join(', ') || 'Vedic'} · {a.totalServices || 0} sessions
                    </p>
                  </div>
                </div>
                <span className="ao-top-rating">{Number(a.rating || 4.8).toFixed(2)} ★</span>
              </a>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
