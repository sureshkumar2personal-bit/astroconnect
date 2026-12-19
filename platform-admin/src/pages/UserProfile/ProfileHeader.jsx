import { useState } from 'react';
import Icon from '../../components/icons.jsx';
import { href } from '../../router/useHashRoute.js';
import { ACTIONS, TRANSITIONS, changeStatus, formatDate } from '../../data/usersStore.js';
import StatusActionDialog from '../Users/components/StatusActionDialog.jsx';
import { Avatar, StatusBadge } from '../Users/components/UserBits.jsx';

const ACTION_ICONS = { suspend: 'userPause', block: 'userBlock', reactivate: 'userCheck', unblock: 'userCheck' };

export function relativeTime(iso) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 60) return `${days} days ago`;
  return `on ${formatDate(iso)}`;
}

// Profile header card: identity, contact, account dates, actions and the tab bar.
export default function ProfileHeader({ profile, session, refresh, notify, goToTab, tabs }) {
  const { user, personal, account } = profile;
  const [action, setAction] = useState(null);
  const actions = TRANSITIONS[user.status] ?? [];

  return (
    <>
      <a className="ph-back" href={href('/people/users?view=directory')}>
        <Icon name="chevronLeft" size={14} />
        Back to User Directory
      </a>

      <section className="ph-card" aria-label="Profile header">
        <div className="ph-top">
          <Avatar user={user} size={76} />
          <div className="ph-info">
            <div className="ph-title">
              <h1>{user.name}</h1>
              <StatusBadge status={user.status} />
              <span className="ph-tag">{user.id}</span>
            </div>
            <div className="ph-line">
              <span>{user.email}</span>
              <span>{user.mobile}</span>
              {personal?.location && <span>{personal.location}</span>}
            </div>
            <div className="ph-line ph-line--faint">
              <span>
                Registered {formatDate(user.registeredAt)}
                {account?.registrationMethod ? ` via ${account.registrationMethod}` : ''}
              </span>
              <span>Last active {relativeTime(user.lastActiveAt)}</span>
            </div>
            {user.status !== 'Active' && <p className="ph-restricted">Login and services disabled</p>}
          </div>
          <div className="ph-actions">
            <button type="button" className="u-btn" onClick={() => goToTab('wallet')}>
              <Icon name="finance" size={16} />
              Adjust wallet
            </button>
            {actions.map((key) => (
              <button key={key} type="button" className={`u-btn${key === 'block' ? ' ph-danger' : ''}`} onClick={() => setAction(key)}>
                <Icon name={ACTION_ICONS[key]} size={16} />
                {ACTIONS[key].verb} user
              </button>
            ))}
          </div>
        </div>
        {tabs}
      </section>

      {action && (
        <StatusActionDialog
          key={`${user.id}-${action}`}
          user={user}
          action={action}
          onCancel={() => setAction(null)}
          onConfirm={({ reason, notes }) => {
            const result = changeStatus({ user, action, reason, notes, admin: session });
            if (!result.ok) return result;
            setAction(null);
            refresh();
            notify('success', `${user.name}’s account was ${ACTIONS[action].past} (${result.entry.previousStatus} → ${result.entry.newStatus}).`);
            return result;
          }}
        />
      )}
    </>
  );
}
