import { useState } from 'react';
import LoginPage from './pages/LoginPage.jsx';
import { redirectToRoleHome } from './auth/demoAuth.js';

export default function App() {
  const [busy, setBusy] = useState(false);

  function handleAuthenticated(session) {
    setBusy(true);
    redirectToRoleHome(session.role);
  }

  return <LoginPage onAuthenticated={handleAuthenticated} busyOverride={busy} />;
}
