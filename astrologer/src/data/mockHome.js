export const astrologer = { firstName: 'Ananya', initial: 'A' };

export const notifications = { unread: 3 };

export const earnings = {
  today: { label: 'Today’s Earnings', amount: '₹2,450', change: 18, versus: 'yesterday' },
  week: { label: 'This Week', amount: '₹14,800', change: 22, versus: 'last week' },
  month: { label: 'This Month', amount: '₹48,500', change: 15, versus: 'last month' },
  lastMonth: { label: 'Last Month', amount: '₹42,170', change: -4, versus: 'September' },
};

export const instantToday = {
  calls: { received: 8, completed: 6, missed: 2, duration: '1h 12m' },
  chats: { received: 11, completed: 9, missed: 2, duration: '2h 05m' },
};

export const peakDemand = {
  peak: 'Evening',
  range: '4:00 PM – 8:00 PM',
  total: 101,
  window: '20–26 Nov · IST',
  breakdown: [
    { label: 'Appointments', value: 42 },
    { label: 'Calls', value: 35 },
    { label: 'Chats', value: 24 },
  ],
  periods: [
    { key: 'Morning', range: '5:00 AM – 11:00 AM', value: 18, icon: 'morning' },
    { key: 'Afternoon', range: '11:00 AM – 4:00 PM', value: 27, icon: 'afternoon' },
    { key: 'Evening', range: '4:00 PM – 8:00 PM', value: 41, icon: 'evening' },
    { key: 'Night', range: '8:00 PM – 5:00 AM', value: 15, icon: 'night' },
  ],
  days: [
    { key: 'Mon', value: 12 },
    { key: 'Tue', value: 14 },
    { key: 'Wed', value: 17 },
    { key: 'Thu', value: 19 },
    { key: 'Fri', value: 16 },
    { key: 'Sat', value: 13 },
    { key: 'Sun', value: 10 },
  ],
};

export const tickerItems = [
  { id: 'TK-1', icon: 'alert', tone: 'urgent', text: 'Deadline reminder: campaign answers close Friday. Review your pending campaign questions.', href: '#/work/campaigns', until: '2026-11-22T18:00' },
  { id: 'TK-2', icon: 'clock', tone: 'pending', text: 'Reminder: two remedy follow-ups are waiting today.', href: '#/remedies', until: '2026-11-21T23:59' },
  { id: 'TK-3', icon: 'userPlus', tone: 'activity', text: 'New follower: Maya J. started following you.', href: '#/audience/user/U-40011' },
  { id: 'TK-4', icon: 'star', tone: 'activity', text: 'New review: Sanjay R. rated your consultation 5 stars.', href: '#/reviews/r/RV-301' },
  { id: 'TK-5', icon: 'calendarPlus', tone: 'activity', text: 'Appointment booked: Nila V., today at 7:30 PM.', href: '#/work/appointments/APT-5014' },
  { id: 'TK-6', icon: 'checkCircle', tone: 'activity', text: 'Instant Call completed with Divya S.', href: '#/calls/c/CON-7781', done: true },
  { id: 'TK-7', icon: 'info', tone: 'pending', text: 'Old reminder: complete your weekly availability review.', href: '#/services', until: '2026-11-01T00:00' },
];

export const quickActions = [
  { key: 'campaigns', icon: 'megaphone', label: 'Campaign Questions', short: 'Campaign', sub: 'Answer campaign requests.', href: '#/work/questions/TQ-98241/answer' },
  { key: 'peak', icon: 'bars', label: 'Peak Demand Hours', short: 'Peak Hours', sub: 'See your busiest hours.' },
  { key: 'content', icon: 'edit', label: 'Content Creation', short: 'Content', sub: 'Post benefits and content.', href: '#/content' },
  { key: 'remedies', icon: 'lotus', label: 'Remedy Tracker', short: 'Remedy', sub: 'Follow client remedies.', href: '#/remedies' },
];

export const recentActivity = [
  { icon: 'chat', text: 'New Question Received', sub: 'Priya S. · TQ-98275', tone: 'teal', time: '2 min ago', href: '#/work/questions/TQ-98275' },
  { icon: 'calendarPlus', text: 'Appointment Booked', sub: 'Nila V. · today 7:30 PM', tone: 'amber', time: '18 min ago', href: '#/work/appointments/APT-5014' },
  { icon: 'checkCircle', text: 'Consultation Completed', sub: 'Instant Call with Divya S.', tone: 'green', time: '1 hr ago', href: '#/calls/c/CON-7781' },
  { icon: 'userPlus', text: 'New Follower', sub: 'Maya J. started following you', tone: 'plain', time: '3 hrs ago', href: '#/audience/user/U-40011' },
];

export const mainNav = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'work', label: 'My Work', icon: 'briefcase' },
  { key: 'live', label: 'Live', icon: 'live' },
  { key: 'earnings', label: 'Earnings', icon: 'coins' },
  { key: 'profile', label: 'Profile', icon: 'user' },
];

export const navHref = { home: '#/', work: '#/work', live: '#/live', earnings: '#/earnings', profile: '#/profile' };

export const workNav = [
  { key: 'questions', label: 'Written Guidance', href: '#/work/questions', also: ['subscriptions', 'campaigns'] },
  { key: 'appointments', label: 'Appointments', href: '#/work/appointments' },
];

export const secondaryNav = [
  { key: 'calls', label: 'Instant Call & Chat', icon: 'phone', href: '#/calls' },
  { key: 'audience', label: 'Audience', icon: 'users', href: '#/audience' },
  { key: 'reviews', label: 'Ratings & Reviews', icon: 'star', href: '#/reviews' },
  { key: 'content', label: 'Benefits & Content', icon: 'book', href: '#/content' },
  { key: 'analytics', label: 'Analytics', icon: 'chart', href: '#/analytics' },
  { key: 'remedies', label: 'Remedy Tracker', icon: 'lotus', href: '#/remedies' },
  { key: 'notifications', label: 'Notifications', icon: 'bell', href: '#/notifications' },
  { key: 'settings', label: 'Settings', icon: 'settings', href: '#/settings' },
  { key: 'support', label: 'Help & Support', icon: 'headset', href: '#/support' },
  { key: 'services', label: 'Service Management', icon: 'grid', href: '#/services' },
  { key: 'assistants', label: 'Assistant', icon: 'userplus', href: '#/assistants' },
];
