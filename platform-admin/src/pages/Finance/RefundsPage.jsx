import { RefundAnalytics } from './components/FinancePageAnalytics.jsx';
import { loadWalletIndex } from '../../data/walletIndex.js';
import { ErrorState, LoadingState } from '../Services/components/ServiceBits.jsx';
import { useLoaded } from './components/FinanceBits.jsx';
import RefundDirectory, { useRefundRecords } from './components/RefundDirectory.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './FinanceDesign.css';

export default function RefundsPage({ initialQuery = '' }) {
  const state = useLoaded(loadWalletIndex);
  const records = useRefundRecords(state.data);

  return (
    <div className="users services fin-page">
      <header className="ph"><div><h1>Refunds</h1></div></header>
      {state.status === 'loading' && <LoadingState label="Loading refunds" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && <>
        <RefundAnalytics rows={records} />
        <RefundDirectory records={records} walletRows={state.data.rows} initialQuery={initialQuery} />
      </>}
    </div>
  );
}
