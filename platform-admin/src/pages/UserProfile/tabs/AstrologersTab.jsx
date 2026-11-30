import { useEffect, useState } from 'react';
import FollowingTab from './FollowingTab.jsx';
import SubscriptionsTab from './SubscriptionsTab.jsx';

const SUBTABS = [
  { id: 'following', label: 'Following', Component: FollowingTab },
  { id: 'subscriptions', label: 'Subscriptions', Component: SubscriptionsTab },
];

export default function AstrologersTab({ profile, session, refresh, notify, goToTab, initialSubtab }) {
  const [subtab, setSubtab] = useState(() => (SUBTABS.some((t) => t.id === initialSubtab) ? initialSubtab : 'following'));

  useEffect(() => {
    if (SUBTABS.some((t) => t.id === initialSubtab)) setSubtab(initialSubtab);
  }, [initialSubtab]);

  const Active = SUBTABS.find((t) => t.id === subtab)?.Component ?? FollowingTab;

  return (
    <div className="p-stack">
      <div className="p-subtabs" role="tablist" aria-label="Astrologers sections">
        {SUBTABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={subtab === t.id}
            className={`p-subtab${subtab === t.id ? ' is-active' : ''}`}
            onClick={() => setSubtab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <Active profile={profile} session={session} refresh={refresh} notify={notify} goToTab={goToTab} />
    </div>
  );
}