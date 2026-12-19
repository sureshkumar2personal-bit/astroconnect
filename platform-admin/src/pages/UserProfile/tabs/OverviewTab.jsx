import { money, dt, d } from '../components/ui.jsx';
import { relativeTime } from '../ProfileHeader.jsx';

// Overview tab: a summary of the existing profile records (services, wallet,
// disputes, technical complaints, following and activity).
const CLOSED = ['Resolved', 'Rejected', 'Closed', 'Withdrawn by User'];
const SVC_COLORS = ['var(--accent)', 'var(--gold-deep)', 'var(--info-ink)', 'var(--plum-ink)', 'var(--gold)', 'var(--text-faint)'];
const DOT_GROUPS = [
  [['Disputes', 'Failed Activities'], 'var(--danger)'],
  [['Payments', 'Refunds', 'Wallet Adjustments', 'Withdrawals'], 'var(--accent)'],
  [['Text Questions', 'Calls / Chats', 'Appointments', 'Subscriptions', 'Remedies'], 'var(--gold-deep)'],
];
const dotColor = (category) => DOT_GROUPS.find(([list]) => list.includes(category))?.[1] ?? 'var(--info-ink)';

export default function OverviewTab({ profile, goToTab }) {
  const { services, wallet, disputes, complaints, following, activity } = profile;
  const now = new Date();
  const thisMonth = services.filter((s) => {
    const t = new Date(s.createdAt);
    return t.getFullYear() === now.getFullYear() && t.getMonth() === now.getMonth();
  }).length;
  const spend = wallet.transactions.reduce((sum, t) => sum + (t.debit || 0), 0);
  const openDisputes = disputes.filter((x) => !CLOSED.includes(x.status));
  const openComplaints = complaints.filter((x) => !CLOSED.includes(x.status));

  const byType = {};
  services.forEach((s) => (byType[s.type] = (byType[s.type] || 0) + 1));
  const mix = Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([type, n], i) => ({ type, n, color: SVC_COLORS[i % SVC_COLORS.length] }));
  const recentTx = [...wallet.transactions].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 5);
  const recentActivity = [...(activity ?? [])].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 4);
  const dispute = openDisputes[0];
  const complaint = openComplaints[0];

  const kpis = [
    { label: 'Services used', value: services.length, sub: `${thisMonth} this month`, tone: 'ok' },
    { label: 'Wallet balance', value: money(wallet.balance), sub: `Lifetime spend ${money(spend)}` },
    { label: 'Open disputes', value: openDisputes.length, sub: openDisputes.length ? `${disputes.length} raised in total` : 'None open', tone: openDisputes.length ? 'bad' : '', valueTone: openDisputes.length ? 'bad' : '' },
    { label: 'Open technical complaints', value: openComplaints.length, sub: openComplaints.length ? 'Waiting for resolution' : 'None open', tone: openComplaints.length ? 'warn' : '' },
    { label: 'Following', value: following.length, sub: following.length === 1 ? 'astrologer' : 'astrologers' },
  ];

  return (
    <div className="po">
      <div className="po-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="po-card po-kpi">
            <div className="po-lab">{k.label}</div>
            <div className={`po-kpi__value${k.valueTone ? ` is-${k.valueTone}` : ''}`}>{k.value}</div>
            <div className={`po-kpi__sub${k.tone ? ` is-${k.tone}` : ''}`}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="po-split">
        <div className="po-main">
          <section className="po-card po-sec">
            <h2 className="po-h2">Service activity</h2>
            {mix.length ? (
              <>
                <div className="po-mix" role="img" aria-label={`Service mix: ${mix.map((m) => `${m.n} ${m.type}`).join(', ')}`}>
                  {mix.map((m) => <span key={m.type} style={{ width: `${(m.n / services.length) * 100}%`, background: m.color }} />)}
                </div>
                <div className="po-mix__legend">
                  {mix.map((m) => (
                    <div key={m.type}>
                      <span className="po-swatch" style={{ background: m.color }} /> {m.type}
                      <strong>{m.n}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="po-empty">No services used yet.</p>
            )}
          </section>

          <section className="po-card po-sec">
            <div className="po-sec__head">
              <h2 className="po-h2">Recent transactions</h2>
              <button type="button" className="po-link" onClick={() => goToTab('wallet')}>View all</button>
            </div>
            {recentTx.length ? (
              <ul className="po-tx">
                {recentTx.map((t) => (
                  <li key={t.id}>
                    <span className={`po-tag ${t.credit ? 'is-ok' : ''}`}>{t.credit ? 'Credit' : 'Debit'}</span>
                    <span className="po-tx__desc">{t.description}</span>
                    <span className="po-tx__date">{d(t.at)}</span>
                    <strong className={t.credit ? 'is-ok' : ''}>{t.credit ? `+${money(t.credit)}` : `−${money(t.debit)}`}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="po-empty">No wallet transactions yet.</p>
            )}
          </section>
        </div>

        <div className="po-side">
          {dispute && (
            <section className="po-card po-sec po-sec--bad">
              <div className="po-sec__head"><h2 className="po-h2">Open dispute</h2><span className="po-tag is-bad">{dispute.status}</span></div>
              <p className="po-text"><strong>{dispute.id}</strong> on {dispute.serviceId} · {dispute.category} · {dispute.astrologer?.name}</p>
              <p className="po-text po-faint">Raised {dt(dispute.raisedAt)}{openDisputes.length > 1 ? ` · ${openDisputes.length - 1} more open` : ''}</p>
              <button type="button" className="u-btn po-wide" onClick={() => goToTab('disputes')}>Review dispute</button>
            </section>
          )}
          {complaint && (
            <section className="po-card po-sec">
              <div className="po-sec__head"><h2 className="po-h2">Open complaint</h2><span className="po-tag is-warn">{complaint.status}</span></div>
              <p className="po-text"><strong>{complaint.id}</strong> · {complaint.category}</p>
              <button type="button" className="u-btn po-wide" onClick={() => goToTab('disputes')}>Open complaint</button>
            </section>
          )}
          <section className="po-card po-sec">
            <div className="po-sec__head">
              <h2 className="po-h2">Recent activity</h2>
              <button type="button" className="po-link" onClick={() => goToTab('activity')}>View all</button>
            </div>
            {recentActivity.length ? (
              <ol className="po-act">
                {recentActivity.map((a) => (
                  <li key={a.id}>
                    <span className="po-dot" style={{ background: dotColor(a.category) }} />
                    <span>{a.title}<br /><span className="po-lab">{relativeTime(a.at)}</span></span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="po-empty">No activity yet.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
