// Single source for the Platform Admin sidebar, page titles and routes.
// Only the Dashboard is implemented; every other entry opens a placeholder
// until its own implementation phase.

export const DEFAULT_PATH = '/dashboard';

export const NAV = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
  {
    id: 'people',
    label: 'People Management',
    icon: 'people',
    children: [
      { label: 'Users', path: '/people/users' },
      { label: 'Astrologers', path: '/people/astrologers' },
      { label: 'Astrologer Assistants', path: '/people/assistants' },
    ],
  },
  {
    id: 'access',
    label: 'Platform Management',
    icon: 'shield',
    superAdminOnly: true,
    children: [
      { label: 'Platform Assistants', path: '/access/platform-assistants' },
    ],
  },
  {
    id: 'services',
    label: 'Service Management',
    icon: 'services',
    children: [
      { label: 'Overview', path: '/services/overview' },
      { label: 'Text Questions', path: '/services/text-questions' },
      { label: 'Appointments', path: '/services/appointments' },
      { label: 'Instant Call', path: '/services/instant-call' },
      { label: 'Instant Chat', path: '/services/instant-chat' },
      { label: 'Disputes', path: '/services/disputes' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance Management',
    icon: 'finance',
    children: [
      { label: 'Overview', path: '/finance/overview' },
      { label: 'Wallets', path: '/finance/wallets' },
      { label: 'Payments', path: '/finance/payments' },
      { label: 'Refunds', path: '/finance/refunds' },
      { label: 'Commission', path: '/finance/commission' },
      { label: 'Astrologer Earnings', path: '/finance/astrologer-earnings' },
      { label: 'Payouts', path: '/finance/payouts' },
      { label: 'Settlements', path: '/finance/settlements' },
      { label: 'Service Revenue', path: '/finance/service-revenue' },
      { label: 'User Wallet Deposits', path: '/finance/user-wallet-deposits' },
      { label: 'Payment Transactions', path: '/finance/payment-transactions' },
      { label: 'Wallet Adjustments', path: '/finance/wallet-adjustments' },
      { label: 'Commission Settings', path: '/finance/commission-settings' },
      { label: 'Financial Reports', path: '/finance/financial-reports' },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    icon: 'operations',
    children: [
      { label: 'Technical Complaints', path: '/operations/technical-complaints' },
      { label: 'Remedies', path: '/operations/remedies' },
      { label: 'Content Management', path: '/operations/content' },
      { label: 'Ratings & Reviews', path: '/operations/ratings-reviews' },
      { label: 'Availability', path: '/operations/availability' },
    ],
  },
  { id: 'activity', label: 'Recent Activity', path: '/recent-activity', icon: 'activity' },
  { id: 'documents', label: 'Document Management', path: '/documents', icon: 'document' },
  {
    id: 'support',
    label: 'Support Center',
    icon: 'support',
    children: [
      { label: 'Overview', path: '/support/overview' },
      { label: 'All tickets', path: '/support/all' },
      { label: 'User tickets', path: '/support/users' },
      { label: 'Astrologer tickets', path: '/support/astrologers' },
      { label: 'Analytics', path: '/support/analytics' },
    ],
  },
];

const ROUTES = new Map();
for (const item of NAV) {
  if (item.path) ROUTES.set(item.path, { label: item.label, group: null, groupId: null });
  for (const child of item.children ?? []) {
    ROUTES.set(child.path, { label: child.label, group: item.label, groupId: item.id });
  }
}

// Earlier paths kept working after a page moved (e.g. Dashboard links).
export const ALIASES = { '/operations/disputes': '/services/disputes', '/finance/platform-commission': '/finance/commission' };

const USER_PROFILE = /^\/people\/users\/([A-Za-z0-9-]+)$/;
const ASTROLOGER_PROFILE = /^\/people\/astrologers\/([A-Za-z0-9-]+)$/;
const ASSISTANT_PROFILE = /^\/people\/assistants\/([A-Za-z0-9-]+)$/;
const PLATFORM_ASSISTANT_PROFILE = /^\/access\/platform-assistants\/([A-Za-z0-9-]+)$/;

/** Sidebar entries the signed-in account may see (entries marked superAdminOnly). */
export const navFor = (superAdmin) => NAV.filter((item) => !item.superAdminOnly || superAdmin);

/** Super Admin only paths: Platform Assistants, their profiles, Roles & Permissions. */
export const isAccessPath = (path) => path === '/access' || path.startsWith('/access/');

/**
 * Path of one assistant's profile page. Platform Assistant profiles use
 * /access/platform-assistants/…; without a type the People path is used and
 * the layout redirects a Platform Assistant there.
 */
export const assistantProfilePath = (assistantId, type) =>
  type === 'Admin Assistant' ? `/access/platform-assistants/${assistantId}` : `/people/assistants/${assistantId}`;

/** Path of one astrologer's profile page. */
export const astrologerProfilePath = (astrologerId) => `/people/astrologers/${astrologerId}`;

/** Path of one user's profile page. */
export const userProfilePath = (userId) => `/people/users/${userId}`;

/**
 * Route metadata for a path, or null when the path is unknown.
 * `navPath` is the sidebar entry to highlight (differs for detail pages).
 */
export function findRoute(path) {
  // Roles & Permissions has no sidebar entry; it opens from Platform Assistants.
  if (path === '/access/roles-permissions') return { label: 'Roles & Permissions', group: 'Platform Management', groupId: 'access', navPath: '/access/platform-assistants' };
  // Platform Assistants and Roles & Permissions open from the Assistants switch
  // (People Management → Assistants); they are Super Admin only.
  const known = ROUTES.get(path);
  if (known) return { ...known, navPath: path };
  const alias = ALIASES[path];
  if (alias) return { ...ROUTES.get(alias), navPath: alias };
  const profile = USER_PROFILE.exec(path);
  if (profile) {
    return {
      label: 'User Profile',
      group: 'People Management',
      groupId: 'people',
      navPath: '/people/users',
      params: { userId: profile[1] },
    };
  }
  const assistant = ASSISTANT_PROFILE.exec(path);
  if (assistant) {
    return { label: 'Astrologer Assistant Profile', group: 'People Management', groupId: 'people', navPath: '/people/assistants', params: { assistantId: assistant[1], scope: 'astrologer' } };
  }
  const platform = PLATFORM_ASSISTANT_PROFILE.exec(path);
  if (platform) {
    return { label: 'Platform Assistant Profile', group: 'Platform Management', groupId: 'access', navPath: '/access/platform-assistants', params: { assistantId: platform[1], scope: 'platform' } };
  }
  const astrologer = ASTROLOGER_PROFILE.exec(path);
  if (astrologer) {
    return {
      label: 'Astrologer Profile',
      group: 'People Management',
      groupId: 'people',
      navPath: '/people/astrologers',
      params: { astrologerId: astrologer[1] },
    };
  }
  return null;
}
