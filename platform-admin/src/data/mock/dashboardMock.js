// DEMONSTRATION DATA ONLY — not live platform data.
//
// Consistent Dashboard snapshot for Platform Admin. Counts/metrics/charts are
// derived in dashboardService.js so the same figures stay consistent.

export const SNAPSHOT_TIME = '14:30';
export const SNAPSHOT_ISO = '2026-11-29T14:30:00+05:30';

export const accounts = {
  users: { total: 12450, online: 39 },
  astrologers: { total: 328, online: 59 },
  assistants: { total: 42, online: 4 },
};

// Today's registrations (IST calendar day) + previous day for growth/analytics.
export const registrations = {
  users: [38, 42, 35, 51, 47, 40, 44, 56, 49, 43, 52, 58, 50, 46],
  astrologers: [2, 4, 3, 1, 5, 3, 2, 4, 6, 3, 2, 5, 4, 5],
};

// New/Completed today. Cancelled and failed services excluded.
export const servicesToday = [
  { key: 'text', label: 'Text Questions', new: 38, completed: 29 },
  { key: 'appointment', label: 'Appointments', new: 24, completed: 7 },
  { key: 'call', label: 'Instant Calls', new: 61, completed: 54 },
  { key: 'chat', label: 'Instant Chats', new: 73, completed: 66 },
];

// Previous-day Platform Commission (commission only) for comparison.
export const previousDayRevenue = 1240;

// Platform Commission by service for today (compact breakdown, not chart).
// Text Questions rate pending; amount shown as 0 / not finalised in UI.
export const commissionByService = [
  { key: 'call', label: 'Instant Calls', amount: 230, note: '2% commission' },
  { key: 'chat', label: 'Instant Chats', amount: 260, note: '2% commission' },
  { key: 'appointment', label: 'Appointments', amount: 315, note: '3% commission' },
  { key: 'text', label: 'Text Questions', amount: 0, note: 'Rate not finalised (PP-09)' },
];

// Analytics chart mock datasets. Date filters affect only these 3 charts.
export const analytics = {
  today: {
    serviceDistribution: [
      { key: 'text', label: 'Text Questions', value: 38 },
      { key: 'appointment', label: 'Appointments', value: 24 },
      { key: 'call', label: 'Instant Calls', value: 61 },
      { key: 'chat', label: 'Instant Chats', value: 73 },
    ],
    servicePerformance: [
      { key: 'text', label: 'Text Questions', new: 38, completed: 29 },
      { key: 'appointment', label: 'Appointments', new: 24, completed: 7 },
      { key: 'call', label: 'Instant Calls', new: 61, completed: 54 },
      { key: 'chat', label: 'Instant Chats', new: 73, completed: 66 },
    ],
    growth: [
      { label: '29 Nov', users: 46, astrologers: 5 },
    ],
  },
  '7d': {
    serviceDistribution: [
      { key: 'text', label: 'Text Questions', value: 241 },
      { key: 'appointment', label: 'Appointments', value: 162 },
      { key: 'call', label: 'Instant Calls', value: 389 },
      { key: 'chat', label: 'Instant Chats', value: 452 },
    ],
    servicePerformance: [
      { key: 'text', label: 'Text Questions', new: 241, completed: 198 },
      { key: 'appointment', label: 'Appointments', new: 162, completed: 121 },
      { key: 'call', label: 'Instant Calls', new: 389, completed: 351 },
      { key: 'chat', label: 'Instant Chats', new: 452, completed: 418 },
    ],
    growth: [
      { label: '23 Nov', users: 44, astrologers: 2 },
      { label: '24 Nov', users: 56, astrologers: 4 },
      { label: '25 Nov', users: 49, astrologers: 6 },
      { label: '26 Nov', users: 43, astrologers: 3 },
      { label: '27 Nov', users: 52, astrologers: 2 },
      { label: '28 Nov', users: 58, astrologers: 5 },
      { label: '29 Nov', users: 46, astrologers: 5 },
    ],
  },
  '30d': {
    serviceDistribution: [
      { key: 'text', label: 'Text Questions', value: 1040 },
      { key: 'appointment', label: 'Appointments', value: 690 },
      { key: 'call', label: 'Instant Calls', value: 1670 },
      { key: 'chat', label: 'Instant Chats', value: 1915 },
    ],
    servicePerformance: [
      { key: 'text', label: 'Text Questions', new: 1040, completed: 892 },
      { key: 'appointment', label: 'Appointments', new: 690, completed: 540 },
      { key: 'call', label: 'Instant Calls', new: 1670, completed: 1533 },
      { key: 'chat', label: 'Instant Chats', new: 1915, completed: 1784 },
    ],
    growth: Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      return { label: `${day} Nov`, users: 30 + ((day * 7) % 25), astrologers: 1 + (day % 5) };
    }),
  },
  month: {
    serviceDistribution: [
      { key: 'text', label: 'Text Questions', value: 980 },
      { key: 'appointment', label: 'Appointments', value: 640 },
      { key: 'call', label: 'Instant Calls', value: 1560 },
      { key: 'chat', label: 'Instant Chats', value: 1810 },
    ],
    servicePerformance: [
      { key: 'text', label: 'Text Questions', new: 980, completed: 840 },
      { key: 'appointment', label: 'Appointments', new: 640, completed: 503 },
      { key: 'call', label: 'Instant Calls', new: 1560, completed: 1430 },
      { key: 'chat', label: 'Instant Chats', new: 1810, completed: 1688 },
    ],
    growth: Array.from({ length: 29 }, (_, i) => {
      const day = i + 1;
      return { label: `${day} Nov`, users: 28 + ((day * 5) % 28), astrologers: 1 + (day % 4) };
    }),
  },
};

export const appointmentsToday = [
  { id: 'APT-30418', time: '14:45', user: 'Priya Raman', astrologer: 'Acharya Venkatesh' },
  { id: 'APT-30421', time: '15:30', user: 'Arjun Sharma', astrologer: 'Jyotish Meera Devi' },
  { id: 'APT-30409', time: '16:00', user: 'Divya Nair', astrologer: 'Dr. Sundar Rajan' },
  { id: 'APT-30426', time: '16:30', user: 'Karthik Iyer', astrologer: 'Acharya Venkatesh' },
  { id: 'APT-30411', time: '17:15', user: 'Sneha Patel', astrologer: 'Pandit Raghav Shastri' },
];

export const pendingTextQuestions = [
  { id: 'TQ-58213', astrologer: 'Acharya Lakshmi', status: 'Pending' },
  { id: 'TQ-58190', astrologer: 'Pandit Raghav Shastri', status: 'New / Received' },
  { id: 'TQ-58177', astrologer: 'Acharya Lakshmi', status: 'Pending' },
  { id: 'TQ-58204', astrologer: 'Kavitha Ganesh', status: 'New / Received' },
];

export const liveNow = {
  calls: ['CL-77120', 'CL-77124', 'CL-77131', 'CL-77133', 'CL-77138', 'CL-77140', 'CL-77142'],
  chats: ['CH-88201', 'CH-88205', 'CH-88209', 'CH-88213', 'CH-88214', 'CH-88218', 'CH-88221', 'CH-88223', 'CH-88226', 'CH-88229', 'CH-88230'],
};

export const cancellationsToday = [
  { id: 'APT-30377', receivedAt: '09:12', user: 'Vikram Rao', astrologer: 'Acharya Venkatesh' },
  { id: 'APT-30390', receivedAt: '11:40', user: 'Lavanya M', astrologer: 'Kavitha Ganesh' },
  { id: 'APT-30402', receivedAt: '13:05', user: 'Harish Kumar', astrologer: 'Dr. Sundar Rajan' },
];

export const overdueAppointmentTasks = [
  { id: 'APT-30352', time: '11:00', user: 'Rahul Verma', astrologer: 'Pandit Raghav Shastri' },
  { id: 'APT-30361', time: '12:30', user: 'Meena Krishnan', astrologer: 'Sri Ramesh Joshi' },
];

export const platformTasks = [
  { id: 'TSK-9031', category: 'Suspicious transactions', title: 'Repeated failed wallet top-ups from one account', ref: 'TXN-771204', status: 'Urgent', emergency: true, path: '/finance/payment-transactions' },
  { id: 'TSK-9027', category: 'Payouts', title: 'Astrologer payout failed — bank account details rejected', ref: 'PO-11873', status: 'Overdue', path: '/finance/payouts' },
  { id: 'TSK-9033', category: 'Technical problems', title: 'Instant Chat reconnection failures reported by users', ref: 'TC-3391', status: 'Urgent', path: '/operations/technical-complaints' },
  { id: 'TSK-9029', category: 'Settlements', title: 'Astrologer settlement batch awaiting Super Admin approval', ref: 'STL-2611-04', status: 'Due Today', path: '/finance/settlements' },
  { id: 'TSK-9024', category: 'Refunds', title: 'Refund for appointment cancelled by astrologer to be processed', ref: 'RF-40562', status: 'Due Today', path: '/finance/refunds' },
  { id: 'TSK-9020', category: 'Disputes / Complaints', title: 'Dispute answered by astrologer — awaiting Admin Review', ref: 'DSP-1208', status: 'Due Today', path: '/services/disputes' },
];

export const recentActivity = [
  { id: 'ACT-220931', time: '14:26', category: 'User registration', description: 'New user registered', actor: 'Meena Krishnan', icon: 'people', path: '/people/users' },
  { id: 'ACT-220928', time: '14:18', category: 'Appointment booking', description: 'Appointment booked · APT-30436', actor: 'Lavanya M', icon: 'calendar', path: '/services/appointments', ref: 'APT-30436' },
  { id: 'ACT-220925', time: '14:05', category: 'Instant Chat completion', description: 'Instant Chat completed · CH-88198', actor: 'Jyotish Meera Devi', icon: 'question', path: '/services/instant-chat', ref: 'CH-88198' },
  { id: 'ACT-220921', time: '13:52', category: 'Wallet transaction', description: 'Wallet top-up ₹1,000 · TXN-771188', actor: 'Karthik Iyer', icon: 'finance', path: '/finance/user-wallet-deposits', ref: 'TXN-771188' },
  { id: 'ACT-220917', time: '13:40', category: 'Astrologer registration', description: 'New astrologer registered', actor: 'Lakshmi Narayanan', icon: 'people', path: '/people/astrologers' },
  { id: 'ACT-220912', time: '13:22', category: 'Payout update', description: 'Payout marked Paid · PO-11861', actor: 'Super Admin', icon: 'finance', path: '/finance/payouts', ref: 'PO-11861' },
  { id: 'ACT-220908', time: '13:05', category: 'Cancellation', description: 'Cancellation request received · APT-30402', actor: 'Harish Kumar', icon: 'cancel', path: '/services/appointments', ref: 'APT-30402' },
  { id: 'ACT-220903', time: '12:47', category: 'Dispute update', description: 'Note added to dispute · DSP-1208', actor: 'Platform Assistant · Kavya R', icon: 'alert', path: '/services/disputes', ref: 'DSP-1208' },
];
