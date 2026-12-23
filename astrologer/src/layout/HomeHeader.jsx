import { useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import { greetingFor } from '@/lib/format.js';
import QuickActionsCard from '@/components/home/QuickActionsCard.jsx';

// Home welcome block (the app top bar is layout/TopBar.jsx, shown on every page): Welcome & Profile (AD-02): avatar + greeting, with the four Quick Actions (AD-21) beside it.
export default function HomeHeader({ name, initial, actions, peak }) {
  // Chosen once when the app opens (the prototype has no login yet), so it does not change mid-session.
  const [greeting] = useState(() => greetingFor());
  return (
    <>

      <div className="ac-header">
        <div className="ac-header__welcome">
          <div className="ac-avatar-ring" aria-hidden="true"><div className="ac-avatar">{initial}</div></div>
          <div className="ac-header__text">
            <h1 className="ac-h1">{greeting}, {name}</h1>
            <p className="ac-header__sub">
              You're guiding lives and creating positive change. Keep going!
              <Icon name="spark" size={18} className="ac-icon ac-header__spark" />
            </p>
          </div>
        </div>
        {actions && <QuickActionsCard actions={actions} peak={peak} />}
      </div>
    </>
  );
}
