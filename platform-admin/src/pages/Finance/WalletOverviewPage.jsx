import { useEffect, useState } from 'react';
import { loadWalletIndex } from '../../data/walletIndex.js';
import { ErrorState, LoadingState } from '../Services/components/ServiceBits.jsx';
import { TxDetails } from './components/FinanceBits.jsx';
import WalletsLayout from './components/WalletsLayout.jsx';
import './FinanceDesign.css';

// Finance → Wallet Overview. Every figure is a sum over the same wallet
// records used by Payment Transactions and the User Profile Wallet tab.
// Refunds are counted once (their single wallet credit); debits that were
// later refunded stay as debits, so nothing is double-counted.
export default function WalletOverviewPage() {
  const [state, setState] = useState({ status: 'loading', index: null, message: '' });
  const [open, setOpen] = useState(null);
  useEffect(() => {
    let live = true;
    loadWalletIndex().then((index) => live && setState({ status: 'ready', index, message: '' }), (e) => live && setState({ status: 'error', index: null, message: e.message }));
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="fin-page">
      <header className="ph">
        <div>
          <h1>Wallets</h1>
        </div>
      </header>
      {state.status === 'loading' && <LoadingState label="Loading wallet records" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.index && <WalletsLayout index={state.index} onOpenTransaction={setOpen} />}
      {open && <TxDetails row={open} rows={state.index.rows} onClose={() => setOpen(null)} onOpen={setOpen} />}
    </div>
  );
}
