import { useEffect } from 'react';
import Sidebar from '@/layout/Sidebar.jsx';
import BottomNav from '@/layout/BottomNav.jsx';
import HomeHeader from '@/layout/HomeHeader.jsx';
import ActivityTicker from '@/components/home/ActivityTicker.jsx';
import DndBanner from '@/components/home/DndBanner.jsx';
import RequestRail from '@/components/home/RequestRail.jsx';
import SessionWindow from '@/components/calls/SessionWindow.jsx';
import EarningsCard from '@/components/home/EarningsCard.jsx';
import InstantCallsCard from '@/components/home/InstantCallsCard.jsx';
import TodaysWorkSection from '@/components/home/TodaysWorkSection.jsx';
import useHomeUi from '@/components/home/useHomeUi.jsx';
import RecentReviewsCard from '@/components/home/RecentReviewsCard.jsx';
import AstrologyFeedCard from '@/components/home/AstrologyFeedCard.jsx';
import useTheme from '@/hooks/useTheme.js';
import useAvailability from '@/hooks/useAvailability.js';
import { useIncomingRequests } from '@/lib/requestSource.js';
import useTextQuestions from '@/hooks/useTextQuestions.js';
import { TODAY, answeredToday } from '@/lib/textQuestions.js';
import useAppointments from '@/hooks/useAppointments.js';
import { useStore } from '@/lib/store.js';
import { notificationsStore, unreadCount } from '@/hooks/useNotifications.js';
import useMediaQuery from '@/hooks/useMediaQuery.js';
import { SECTION_KEYS, parseRoute, useHashPath } from '@/lib/router.js';
import { getGatewaySession } from '@/lib/gatewaySession.js';
import WorkPage from '@/pages/WorkPage.jsx';
import SectionPage from '@/pages/SectionPage.jsx';
import TopBar from '@/layout/TopBar.jsx';
import { usePublishPublicProfile } from '@/lib/publicProfile.js';
import { astrologer, earnings, peakDemand, quickActions } from '@/data/mockHome.js';
import InviteAccept from '@/components/assistant/InviteAccept.jsx';
import AssistantPortal from '@/components/assistant/AssistantPortal.jsx';

const dateLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  .format(TODAY) // the prototype's fixed today, as in the reference (fD(TODAY))
  .replace(',', '');

// Astrologer app shell. Home: sticky header (logo, availability controls, date, theme, bell, logout),
// then the AD-02 sections in order; Availability (AD-02 #2) lives in the header.
// My Work → Text Questions, Appointments and their sub-pages render in WorkPage.
// Live, Earnings, Profile and the "More" pages render in SectionPage (pages/sections.js).
// Assistant pages (AD-174) render on their own, outside the astrologer's shell: the invitation link
// (#/invite/<token>) and the Assistant portal (#/assistant-portal). Everything else is the astrologer app.
export default function App() {
  const hasSession = Boolean(getGatewaySession());
  const path = useHashPath();

  useEffect(() => {
    if (!hasSession) window.location.replace('/login');
  }, [hasSession]);

  if (!hasSession) return null;

  const m = /^\/invite\/([^/?#]+)/.exec(path);
  if (m || path.startsWith('/assistant-portal')) return <AssistantPages token={m ? decodeURIComponent(m[1]) : null} />;
  return <AstrologerApp />;
}

function AssistantPages({ token }) {
  const { theme, toggle } = useTheme();
  return token ? <InviteAccept token={token} theme={theme} onToggleTheme={toggle} /> : <AssistantPortal theme={theme} onToggleTheme={toggle} />;
}

function AstrologerApp() {
  const { theme, toggle } = useTheme();
  const textQuestions = useTextQuestions();
  const availability = useAvailability(answeredToday(textQuestions.questions, 'text'));
  useIncomingRequests(availability); // Instant Call / Chat requests arrive on every page, including the Dashboard
  const appointments = useAppointments();
  const path = useHashPath();
  const route = parseRoute(path);
  const mobile = useMediaQuery('(max-width: 760px)'); // same breakpoint as the CSS mobile layout
  const unread = unreadCount(useStore(notificationsStore)); // bell badge on every page
  // Bottom-nav tab for each page (reference tabOf): Notifications and Recent Activity belong to Home.
  const tab = ['notifications', 'activity'].includes(route.page) ? 'home' : route.page;
  usePublishPublicProfile({ availability, apt: appointments }); // public profile record for the User App
  const home = useHomeUi(mobile); // Home's dialog (Planned Unavailability) and toasts

  // One app top bar (TopBar) at the top of every page; its dialog and toasts render once below.
  const top = <TopBar theme={theme} onToggleTheme={toggle} initial={astrologer.initial} unread={unread} dateLabel={dateLabel}
    availability={availability} ui={home.ui} earnToday={earnings.today} />;

  return (
    <div className={`ac-app${route.page !== 'home' ? ' ac-app--work' : ''}`}>
      <Sidebar theme={theme} active={route.page} workView={route.page === 'work' && route.view !== 'hub' ? route.view : undefined} />
      {route.page === 'work' ? (
        <main className="ac-main tq">
          {top}
          <WorkPage route={route} path={path} mobile={mobile} tq={textQuestions} apt={appointments} theme={theme} onToggleTheme={toggle} unread={unread} availability={availability} />
        </main>
      ) : SECTION_KEYS.includes(route.page) ? (
        <main className="ac-main tq">
          {top}
          <SectionPage route={route} path={path} mobile={mobile} theme={theme} onToggleTheme={toggle} unread={unread} availability={availability}
            ctx={{ theme, onToggleTheme: toggle, availability, tq: textQuestions, apt: appointments, unread }} />
        </main>
      ) : (
        <main className="ac-main">
          {top}
          <HomeHeader name={astrologer.firstName} initial={astrologer.initial} actions={quickActions} peak={peakDemand} />
          <DndBanner a={availability} ui={home.ui} />
          <RequestRail a={availability} home />
          <ActivityTicker apt={appointments} paused={availability.dnd} />
          <TodaysWorkSection tq={textQuestions} apt={appointments} a={availability} />
          <div className="ac-grid ac-grid--dashboard">
            <EarningsCard data={earnings} />
            <InstantCallsCard />
            <RecentReviewsCard />
            <AstrologyFeedCard />
          </div>
        </main>
      )}
      {home.node}
      {/* The accepted Instant Call / Chat session window (compact, workspace or pill) on every page. */}
      <SessionWindow availability={availability} />
      <BottomNav active={tab} />
    </div>
  );
}
