import { loadAstroFinanceIndex } from '../../../data/astroFinanceIndex.js';
import { userProfilePath } from '../../../router/navigation.js';
import { href } from '../../../router/useHashRoute.js';
import { DetailPanel, Fields, Pill, SubHeading, dt, money } from '../../UserProfile/components/ui.jsx';
import { AstroLink, UserLink } from '../../Services/components/ServiceBits.jsx';
import { isCollected } from './FinancePageAnalytics.jsx';
import { iso, useLoaded } from './FinanceBits.jsx';

export default function PaymentDetails({ row, rows, onClose }) {
  const earnings = useLoaded(loadAstroFinanceIndex);
  const earning = earnings.data?.earnings.find((entry) => entry.serviceId === row.serviceId && entry.astroId === row.astroId);
  const refunds = rows.filter((entry) =>
    entry.category === 'Refund' && entry.userId === row.userId && entry.originalTx === row.id,
  );
  const refunded = refunds.filter(isCollected).reduce((sum, entry) => sum + (entry.credit ?? 0), 0);
  const fullyRefunded = row.status === 'Refunded' && row.debit != null && refunded >= row.debit;
  const method = row.direct && row.method === 'UPI' ? 'Direct UPI' : row.method ?? (row.direct ? '—' : 'Wallet');
  const walletUrl = `${href(userProfilePath(row.userId))}?tab=wallet`;
  const date = dt(iso(row.at));

  return (
    <DetailPanel className="payment-details-panel" title={row.id} subtitle={`Payment · ${date}`} onClose={onClose}>
      <div className="finance-details-hero">
        <strong>{money(row.debit)}</strong>
        <Pill value={row.status} />
        <span>{row.serviceType} · {method}</span>
      </div>

      <SubHeading>Payment</SubHeading>
      <Fields columns={2} items={[
        ['Payment ID', row.id],
        ['Transaction reference', row.gatewayRef ?? (row.direct ? '—' : 'Wallet debit')],
        ['Payment date', date],
        ['Payment method', method],
        ['Related service', [row.serviceType, row.serviceId].filter(Boolean).join(' · ') || '—'],
        ['Status', <Pill key="payment-status" value={row.status} />],
        ...(row.details ? [['Details', row.details, { wide: true }]] : []),
      ]} />

      <SubHeading>People</SubHeading>
      <div className="finance-details-people">
        <div>
          <UserLink id={row.userId} name={row.userName} />
          <a className="finance-tool-link" href={walletUrl}>Open wallet</a>
        </div>
        {row.astroId && (
          <div>
            <AstroLink id={row.astroId} name={row.astroName} />
            <a className="finance-tool-link" href={href('/finance/astrologer-earnings', row.astroId)}>Open earnings</a>
          </div>
        )}
      </div>

      <SubHeading>Commission split</SubHeading>
      {fullyRefunded ? <p className="cs">This payment was refunded in full.</p>
        : !isCollected(row) ? <p className="cs">Commission and earnings apply after a payment succeeds.</p>
          : earnings.status === 'loading' ? <p className="cs" role="status">Loading the service earnings record</p>
            : earning?.commission != null && earning.net != null ? (
              <div className="payment-details-split">
                <div><span>Gross service earnings</span><strong>{money(earning.gross)}</strong></div>
                <div><span>− Platform commission <small>{Math.round(earning.rate * 100)}%</small></span><strong>{money(earning.commission)}</strong></div>
                <div><span>= Astrologer net earnings <small>{earning.status}</small></span><strong>{money(earning.net)}</strong></div>
              </div>
            ) : <p className="cs">{earning ? 'Commission rate pending. The split has not been calculated.' : 'Service earnings are unavailable for this payment.'}</p>}

      <SubHeading>Related wallet transaction</SubHeading>
      {row.direct ? <p className="cs">This direct payment did not debit the user’s wallet.</p> : (
        <div className="payment-details-split">
          <div><span>Wallet service payment <small>{row.id} · {date}</small></span><strong>−{money(row.debit)}</strong></div>
          <div><a className="finance-tool-link" href={walletUrl}>View in wallet</a><Pill value={row.status} /></div>
        </div>
      )}

      <SubHeading>Refund history</SubHeading>
      {refunds.length ? (
        <ul className="wallet-timeline">
          {refunds.map((entry) => (
            <li key={entry.id}>
              <div>
                <strong>{entry.refundReason || 'Refund'}</strong><small>{dt(iso(entry.at))}</small>
                <a className="finance-tool-link" href={href('/finance/refunds', entry.refundId ?? entry.id)}>Open refund</a>
              </div>
              <div><strong>{money(entry.credit)}</strong><Pill value={isCollected(entry) ? 'Credited' : entry.status} /></div>
            </li>
          ))}
        </ul>
      ) : <p className="cs">No refunds recorded for this payment.</p>}
    </DetailPanel>
  );
}
