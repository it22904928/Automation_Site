import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import PublicProfilePage from './pages/PublicProfilePage';
import SignInPage from './pages/SignInPage';
import RegistrationPage from './pages/RegistrationPage';
import MyProfilePage from './pages/MyProfilePage';
import MyConsolePage from './pages/MyConsolePage';
import ChatsPage from './pages/ChatsPage';
import ChatDetailPage from './pages/ChatDetailPage';
import GoogleAuthButtonFrame from './pages/GoogleAuthButtonFrame';
import GoogleAuthPopupPage from './pages/GoogleAuthPopupPage';

function AppShell() {
  const location = useLocation();
  const isStandaloneAuthRoute =
    location.pathname === '/google-auth-button' || location.pathname === '/google-auth-popup';

  if (isStandaloneAuthRoute) {
    return (
      <Routes>
        <Route path="/google-auth-button" element={<GoogleAuthButtonFrame />} />
        <Route path="/google-auth-popup" element={<GoogleAuthPopupPage />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/profile/:id" element={<PublicProfilePage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/me" element={<MyProfilePage />} />
          <Route path="/console" element={<MyConsolePage />} />
          <Route path="/chats" element={<ChatsPage />} />
          <Route path="/chat/:id" element={<ChatDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <div className="footer-inner">
          <span>&copy; {new Date().getFullYear()} INeedToFindSomeoneFor</span>
          <span>Find professionals, tutors, and study buddies with confidence.</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}
