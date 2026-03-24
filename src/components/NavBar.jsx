import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function NavBar({ user, onLogout }) {
  const location = useLocation();

  const links = [
    { to: '/', label: 'Dashboard' },
    { to: '/library', label: 'Ad Library' },
    { to: '/history', label: 'History' },
  ];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    onLogout();
  };

  return (
    <nav className="border-b border-border bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-display font-bold text-lg tracking-wide text-text-primary">
            EduAd <span className="text-accent">Studio</span>
          </Link>
          <div className="hidden sm:flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-accent-glow text-accent'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-text-secondary hidden sm:block">
            {user.fullName}
            {user.role === 'admin' && (
              <span className="ml-2 text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">Admin</span>
            )}
          </span>
          <button onClick={handleLogout} className="text-sm text-text-muted hover:text-text-primary transition-colors">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
