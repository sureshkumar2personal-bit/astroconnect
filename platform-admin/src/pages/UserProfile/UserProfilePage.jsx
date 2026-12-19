import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '../../components/icons.jsx';
import { href } from '../../router/useHashRoute.js';
import { userProfilePath } from '../../router/navigation.js';
import { loadProfile, getProfile } from '../../data/profileStore.js';
import ProfileHeader from './ProfileHeader.jsx';
import ProfileTab from './tabs/ProfileTab.jsx';
import WalletTab from './tabs/WalletTab.jsx';
import ServicesTab from './tabs/ServicesTab.jsx';
import FollowingTab from './tabs/FollowingTab.jsx';
import SubscriptionsTab from './tabs/SubscriptionsTab.jsx';
import OverviewTab from './tabs/OverviewTab.jsx';
import RemediesTab from './tabs/RemediesTab.jsx';
import DisputesTab from './tabs/DisputesTab.jsx';
import ActivityTab from './tabs/ActivityTab.jsx';
import AccountTab from './tabs/AccountTab.jsx';
import '../Users/UsersPage.css';
import './UserProfilePage.css';
import './ProfileOverview.css';

const CLOSED = ['Resolved', 'Rejected', 'Closed', 'Withdrawn by User'];

function resolveTab(requested) {
  if (requested === 'astrologers') return 'following';
  if (TABS.some((t) => t.id === requested)) return requested;
  return 'overview';
}

export const TABS = [
  { id: 'overview', label: 'Overview', Component: OverviewTab },
  { id: 'profile', label: 'Personal Details', Component: ProfileTab },
  { id: 'services', label: 'Services', Component: ServicesTab },
  { id: 'wallet', label: 'Wallet & Transactions', Component: WalletTab },
  { id: 'disputes', label: 'Disputes', Component: DisputesTab, badge: (p) => p.disputes.filter((x) => !CLOSED.includes(x.status)).length },
  { id: 'following', label: 'Following', Component: FollowingTab },
  { id: 'subscriptions', label: 'Subscriptions', Component: SubscriptionsTab },
  { id: 'remedies', label: 'Remedies', Component: RemediesTab },
  { id: 'activity', label: 'Activity History', Component: ActivityTab },
  { id: 'account', label: 'Account', Component: AccountTab },
];

export default function UserProfilePage({ userId, initialTab, session }) {
  const [state, setState] = useState({ status: 'loading', profile: null, message: '' });
  const [tab, setTab] = useState(() => resolveTab(initialTab));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const tabRefs = useRef([]);

  const load = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading' }));
    loadProfile(userId).then(
      (profile) => !cancelled && setState({ status: profile ? 'ready' : 'missing', profile, message: '' }),
      (err) => !cancelled && setState({ status: 'error', profile: null, message: err.message })
    );
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => load(), [load]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /** Re-read the profile after a change (status, note, adjustment). */
  const refresh = useCallback(() => {
    setState((s) => ({ ...s, profile: getProfile(userId) }));
  }, [userId]);

  const notify = useCallback((tone, text) => {
    clearTimeout(toastTimer.current);
    setToast({ tone, text });
    toastTimer.current = setTimeout(() => setToast(null), 6000);
  }, []);

  function selectTab(id) {
    const next = resolveTab(id);
    setTab(next);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${href(userProfilePath(userId))}?tab=${next}`);
  }

  function onTabKey(event, index) {
    const last = TABS.length - 1;
    let next = null;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next === null) return;
    event.preventDefault();
    selectTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  }

  useEffect(() => {
    // Keep the active tab visible in the horizontally scrolling tab bar
    // (without scrolling the page vertically).
    const el = tabRefs.current[TABS.findIndex((t) => t.id === tab)];
    const bar = el?.parentElement;
    if (!el || !bar) return;
    if (el.offsetLeft < bar.scrollLeft) bar.scrollLeft = el.offsetLeft - 12;
    else if (el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollLeft = el.offsetLeft + el.offsetWidth - bar.clientWidth + 12;
    }
  }, [tab]);

  if (state.status === 'loading' && !state.profile) {
    return (
      <div className="p-page" role="status" aria-label="Loading user profile">
        <div className="p-skeleton p-skeleton--header" />
        <div className="p-skeleton p-skeleton--tabs" />
        <div className="p-skeleton p-skeleton--body" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="p-page">
        <div className="u-state u-state--error" role="alert">
          <Icon name="alert" size={22} />
          <p className="u-state__title">Profile unavailable</p>
          <p className="u-state__text">{state.message} Please try again.</p>
          <button type="button" className="u-btn" onClick={load}>
            <Icon name="refresh" size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (state.status === 'missing') {
    return (
      <div className="p-page">
        <div className="u-state">
          <Icon name="people" size={22} />
          <p className="u-state__title">User not found</p>
          <p className="u-state__text">
            No user account exists with ID <strong>{userId}</strong>.
          </p>
          <a className="u-btn" href={href('/people/users')}>
            <Icon name="chevronLeft" size={16} />
            Back to Users
          </a>
        </div>
      </div>
    );
  }

  const { profile } = state;
  const Active = TABS.find((t) => t.id === tab).Component;

  return (
    <div className="p-page">
      <ProfileHeader
        profile={profile}
        session={session}
        refresh={refresh}
        notify={notify}
        goToTab={selectTab}
        tabs={
          <div className="p-tabs ph-tabs" role="tablist" aria-label="User profile sections">
            {TABS.map((t, i) => {
              const count = t.badge?.(profile) ?? 0;
              return (
                <button
                  key={t.id}
                  ref={(el) => (tabRefs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`ptab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls="ptab-panel"
                  tabIndex={tab === t.id ? 0 : -1}
                  className={`p-tab${tab === t.id ? ' is-active' : ''}`}
                  onClick={() => selectTab(t.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                >
                  {t.label}
                  {count > 0 && <span className="ph-badge">{count}</span>}
                </button>
              );
            })}
          </div>
        }
      />

      <div id="ptab-panel" role="tabpanel" aria-labelledby={`ptab-${tab}`} className="p-panel-body" tabIndex={-1}>
        <Active
          key={tab}
          profile={profile}
          session={session}
          refresh={refresh}
          notify={notify}
          goToTab={selectTab}
        />
      </div>

      <div className="u-toast-region" aria-live="polite" role="status">
        {toast && (
          <div className={`u-toast u-toast--${toast.tone}`}>
            <Icon name={toast.tone === 'success' ? 'check' : 'alert'} size={18} />
            <span>{toast.text}</span>
            <button type="button" className="u-toast__close" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
