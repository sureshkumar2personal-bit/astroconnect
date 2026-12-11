import { CommissionAnalytics, CommissionKpis } from './components/FinancePageAnalytics.jsx';
import { useState } from 'react';
import { COMMISSION_RULES, loadRevenueData } from '../../data/revenueData.js';
import { DataTable, DetailPanel, Fields, Pill, Section, money } from '../UserProfile/components/ui.jsx';
import { ErrorState, LoadingState } from '../Services/components/ServiceBits.jsx';
import { useLoaded } from './components/FinanceBits.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

const COMMISSION_ORDER = ['Text Question', 'Appointment', 'Instant Call', 'Instant Chat', 'Live Session', 'Subscription', 'Wallet Top-up'];
const serviceNotes = {
  'Text Question': 'No rate may be assumed',
  'Live Session': 'Free for now. No paid workflow.',
  Subscription: 'Terms on hold',
  'Wallet Top-up': 'No commission on top-ups',
};
const percent = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 2 });
const serviceOrder = new Map(COMMISSION_ORDER.map((service, index) => [service, index]));
const configuration = [...COMMISSION_RULES].sort((a, b) => (serviceOrder.get(a.service) ?? COMMISSION_ORDER.length) - (serviceOrder.get(b.service) ?? COMMISSION_ORDER.length)).map((rule) => {
  const { service } = rule;
  const share = rule.rate !== null && service !== 'Wallet Top-up' ? percent.format(1 - rule.rate) : null;
  return {
    ...rule,
    share,
    status: rule.free ? 'Not configured' : rule.rate === null ? 'Pending decision' : 'Configured',
    note: serviceNotes[service] ?? `Astrologer net ${share}`,
  };
});

// Finance → Platform Commission. Commission is taken from Astrologer Earnings
// (confirmed rates only: Call / Chat 2%, Appointment 3%, on the amount the
// user paid), so totals match that page. Text Questions and Subscriptions
// stay Not finalised (PP-09). Rates are changed in Commission Settings
// (Super Admin), not here.
export default function PlatformCommissionPage() {
  const state = useLoaded(loadRevenueData);
  const [previewRule, setPreviewRule] = useState(null);

  return (
    <div className="users services fin-page">
      <header className="ph">
        <div>
          <h1>Commission</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Calculating platform commission" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && (
        <>
          <CommissionKpis earnings={state.data.astro.earnings} />
          <Section
            className="card commission-configuration"
            id="pc-rates"
            title="Commission configuration"
          >
            <DataTable
              caption="Commission configuration by service"
              rows={configuration}
              rowKey={(r) => r.service}
              columns={[
                { key: 'service', header: 'Service', primary: true, render: (r) => (
                  <span className="p-desc"><strong>{r.service}</strong><small className="p-small">{r.note}</small></span>
                ) },
                { key: 'rate', header: 'Commission rate', className: 'is-num', render: (r) => (
                  r.rate === null ? <span className="p-muted">{r.status}</span> : <strong>{percent.format(r.rate)}</strong>
                ) },
                { key: 'share', header: 'Astrologer share', className: 'is-num', render: (r) => r.share ?? (r.rate === 0 ? 'N/A' : '—') },
                { key: 'status', header: 'Status', render: (r) => <Pill value={r.status} /> },
                { key: 'source', header: 'Source', render: (r) => <span className="commission-source">{r.source}</span> },
                { key: 'actions', header: 'Action', render: (r) => (
                  <button type="button" className="u-btn u-btn--ghost" aria-label={`Preview rate change for ${r.service}`}
                    onClick={() => setPreviewRule(r)}>Change rate</button>
                ) },
              ]}
            />
          </Section>
          <CommissionAnalytics earnings={state.data.astro.earnings} />
        </>
      )}
      {previewRule && <CommissionRatePreview rule={previewRule} onClose={() => setPreviewRule(null)} />}
    </div>
  );
}

function CommissionRatePreview({ rule, onClose }) {
  const [rate, setRate] = useState('');
  const value = Number(rate);
  const valid = rate !== '' && Number.isFinite(value) && value >= 0 && value <= 100;
  const example = 1000;
  const current = rule.rate === null ? null : example * rule.rate;
  const proposed = valid ? example * value / 100 : null;
  const hasShare = rule.service !== 'Wallet Top-up';

  return (
    <DetailPanel title="Change commission rate" subtitle={rule.service} onClose={onClose}>
      <p className="p-small">Preview the effect on a ₹1,000 payment. Approved rates stay in effect.</p>
      <div className="u-field">
        <label className="u-label" htmlFor="commission-preview-rate">New rate (%)</label>
        <input id="commission-preview-rate" className="u-input" type="number" min="0" max="100" step="0.01"
          value={rate} onChange={(event) => setRate(event.target.value)} aria-invalid={rate !== '' && !valid} />
      </div>
      <div aria-live="polite">
        <Fields columns={2} items={[
          ['Current rate', rule.rate === null ? rule.status : percent.format(rule.rate)],
          ['Proposed rate', valid ? percent.format(value / 100) : '—'],
          ['Current commission', money(current)],
          ['Proposed commission', money(proposed)],
          ...(hasShare ? [
            ['Current astrologer net', money(current === null ? null : example - current)],
            ['Proposed astrologer net', money(proposed === null ? null : example - proposed)],
          ] : []),
        ]} />
      </div>
    </DetailPanel>
  );
}
