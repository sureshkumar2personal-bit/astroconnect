import React, { useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import { getGatewaySession } from "./auth/session.js";

import Navbar from "./components/Navbar/Navbar";
import NotifDropdown from "./components/NotifDropdown/NotifDropdown";
import TopUpModal from "./components/TopUpModal/TopUpModal";
import Dialog from "./components/Dialog/Dialog";
import Toast from "./components/Toast/Toast";
import ReceiptWindow from "./components/ReceiptPrinter/ReceiptWindow";

import Home from "./pages/Home/Home";
import Explore from "./pages/Explore/Explore";
import AstrologerProfile from "./pages/AstrologerProfile/AstrologerProfile";
import PostPage from "./pages/AstrologerProfile/PostPage";
import Services from "./pages/Services/Services";
import TextQuestion from "./pages/TextQuestion/TextQuestion";
import Activity from "./pages/Activity/Activity";
import Wallet from "./pages/Wallet/Wallet";
import Receipts from "./pages/Receipts/Receipts";
import Profile from "./pages/Profile/Profile";
import Appointment from "./pages/Appointment/Appointment";
import Live from "./pages/Live/Live";
import LiveWatch from "./pages/Live/LiveWatch";
import Session from "./pages/Session/Session";
import Kundli from "./pages/Kundli/Kundli";
import Following from "./pages/Following/Following";
import Notifications from "./pages/Notifications/Notifications";
import Perks from "./pages/Perks/Perks";
import Remedy from "./pages/Remedy/Remedy";
import AnswerDetail from "./pages/AnswerDetail/AnswerDetail";
import EditProfile from "./pages/EditProfile/EditProfile";
import Help from "./pages/Help/Help";
import InstantList from "./pages/InstantList/InstantList";
import { InstantProvider } from "./pages/Instant/InstantContext";
import InstantDetails from "./pages/Instant/InstantDetails";
import InstantPay from "./pages/Instant/InstantPay";
import InstantWaiting from "./pages/Instant/InstantWaiting";
import InstantRequest from "./pages/Instant/InstantRequest";
import { useFocusRow } from "./components/FocusRow/focusRow";

function Shell() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const linkKey = useFocusRow(); // ?focus=… from a notification scrolls to and highlights the matching row

  // The original scrolled back to the top whenever the screen changed.
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={"sky app-shell" + (pathname === "/" ? "" : " has-art")}>
      <Navbar />
      <main className="scr app-main" ref={mainRef}>
        <div className="app-content">
          <InstantProvider>
          <Routes key={linkKey}>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/explore/:section" element={<Explore />} />
            <Route path="/astro" element={<AstrologerProfile />} />
            <Route path="/astro/post" element={<PostPage />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/instant/details" element={<InstantDetails />} />
            <Route path="/services/instant/request" element={<InstantRequest />} />
            <Route path="/services/instant/pay" element={<InstantPay />} />
            <Route path="/services/instant/waiting" element={<InstantWaiting />} />
            <Route path="/services/live" element={<Live />} />
            <Route path="/services/live/watch" element={<LiveWatch />} />
            <Route path="/services/:kind" element={<InstantList />} />
            <Route path="/text" element={<TextQuestion />} />
            <Route path="/text/:tab" element={<TextQuestion />} />
            <Route path="/activity" element={<Activity />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/wallet/receipts" element={<Receipts />} />
            <Route path="/wallet/receipts/:svc" element={<Receipts />} />
            <Route path="/profile/*" element={<Profile />} />
            <Route path="/appt" element={<Appointment />} />
            <Route path="/appt/:tab" element={<Appointment />} />
            <Route path="/session" element={<Session />} />
            <Route path="/kundli/*" element={<Kundli />} />
            <Route path="/follow" element={<Following />} />
            <Route path="/notifs" element={<Notifications />} />
            <Route path="/perks" element={<Perks />} />
            <Route path="/perks/:tab" element={<Perks />} />
            <Route path="/remedy" element={<Remedy />} />
            <Route path="/remedy/:id" element={<Remedy />} />
            <Route path="/answer" element={<AnswerDetail />} />
            <Route path="/edit" element={<Navigate to="/profile/edit" replace />} />
            <Route path="/help/*" element={<Help />} />
            <Route path="/journals" element={<Navigate to="/perks/contents" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </InstantProvider>
        </div>
      </main>
      <NotifDropdown />
      <TopUpModal />
      <Dialog />
      <Toast />
      <ReceiptWindow />
    </div>
  );
}

function App() {
  const hasSession = Boolean(getGatewaySession());

  useEffect(() => {
    if (!hasSession) window.location.replace('/login');
  }, [hasSession]);

  if (!hasSession) return null;

  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
