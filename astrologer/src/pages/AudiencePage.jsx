import useAudience, { findUser } from '@/hooks/useAudience.js';
import AudienceList from '@/components/audience/AudienceList.jsx';
import CustomerProfile from '@/components/audience/CustomerProfile.jsx';
import { navigate } from '@/lib/router.js';

// Audience (spec 11_AUDIENCE.md, AD-135 – AD-137). Routes:
//   #/audience                one customer list (All Users / Followers / Subscribers)
//   #/audience/user/<uid>     the full-page User Profile (AD-78); View Profile on the list opens it.
//                             Back returns to the list, which keeps its tab, search, filters and page (store).
const userId = (route) => (route.parts[0] === 'user' ? route.parts[1] : null);

export function meta(route) {
  const uid = userId(route);
  // The profile strip on the page shows the name and User ID, so the page title stays short.
  if (uid) return { title: 'User Profile', parent: '/audience' };
  // Back goes to the Home dashboard.
  return { title: 'Audience', parent: '/' };
}

export default function AudiencePage({ route, ctx }) {
  const s = useAudience();
  const uid = userId(route);
  if (uid) return <div className="au"><div className="au-card au-page-prof"><CustomerProfile u={findUser(uid, ctx)} /></div></div>;
  return (
    <div className="au">
      <AudienceList s={s} onView={(u) => navigate(`/audience/user/${encodeURIComponent(u.uid)}`)} />
    </div>
  );
}
