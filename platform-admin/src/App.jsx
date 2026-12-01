import { useEffect, useState } from 'react';
import AdminLayout from './layout/AdminLayout.jsx';
import { getSession, signOut } from './auth/demoAuth.js';

export default function App() {
  const [session] = useState(() => getSession());

  useEffect(() => {
    if (session?.role !== 'admin') window.location.replace('/login');
  }, [session]);

  function handleSignOut() {
    signOut();
    window.location.replace('/login');
  }

  if (session?.role !== 'admin') return null;

  return <AdminLayout session={session} onSignOut={handleSignOut} />;
}
