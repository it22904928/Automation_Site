import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { currentUser, signOut } = useApp();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-badge">IN</span>
          <span>INeedToFindSomeoneFor</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavLink to="/search" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Find
          </NavLink>

          {currentUser ? (
            <>
              <NavLink to="/console" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                My Console
              </NavLink>
              <NavLink to="/chats" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                My Chats
              </NavLink>
              <NavLink to="/me" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                My Profile
              </NavLink>
              <span className="user-identity">
                Hi {currentUser.greetingName || currentUser.displayName}
              </span>
              <button type="button" className="btn sm" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/signin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Sign in
              </NavLink>
              <Link to="/register" className="nav-link nav-cta">
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
