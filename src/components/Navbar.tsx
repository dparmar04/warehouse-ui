import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Boxes,
  LayoutGrid,
  Bot,
  BarChart3,
  Users,
  LogOut,
  Menu,
  X,
  Shield,
  UserCheck,
  Wrench,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin, canViewAudits } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const roleBadge = () => {
    if (!user) return null;
    switch (user.role) {
      case 'ADMIN':
        return (
          <span className="badge badge-admin">
            <Shield size={13} className="mr-1 inline" /> Admin
          </span>
        );
      case 'AUDITOR':
        return (
          <span className="badge badge-auditor">
            <UserCheck size={13} className="mr-1 inline" /> Auditor
          </span>
        );
      case 'TECHNICIAN':
        return (
          <span className="badge badge-technician">
            <Wrench size={13} className="mr-1 inline" /> Technician
          </span>
        );
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/" className="brand-link">
            <Boxes className="brand-icon text-indigo-600" size={26} />
            <span className="brand-title">WMS Floor Control</span>
          </Link>

          <nav className="desktop-nav">
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'nav-link-active' : ''}`}
            >
              <LayoutGrid size={17} className="mr-1.5" />
              Warehouse Map
            </Link>
            <Link
              to="/shuttle"
              className={`nav-link ${isActive('/shuttle') ? 'nav-link-active' : ''}`}
            >
              <Bot size={17} className="mr-1.5" />
              Shuttle Status
            </Link>
            {canViewAudits && (
              <Link
                to="/dashboard"
                className={`nav-link ${isActive('/dashboard') ? 'nav-link-active' : ''}`}
              >
                <BarChart3 size={17} className="mr-1.5" />
                Auditor Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin/users"
                className={`nav-link ${isActive('/admin/users') ? 'nav-link-active' : ''}`}
              >
                <Users size={17} className="mr-1.5" />
                User Management
              </Link>
            )}
          </nav>
        </div>

        <div className="navbar-right">
          {user && (
            <div className="user-profile">
              <span className="user-name">{user.username}</span>
              {roleBadge()}
              <button
                onClick={logout}
                className="btn-logout"
                title="Log out of system"
                aria-label="Log out"
              >
                <LogOut size={16} className="mr-1" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={`mobile-nav-link ${isActive('/') ? 'mobile-nav-link-active' : ''}`}
          >
            <LayoutGrid size={18} className="mr-2" />
            Warehouse Map
          </Link>
          <Link
            to="/shuttle"
            onClick={() => setMobileMenuOpen(false)}
            className={`mobile-nav-link ${isActive('/shuttle') ? 'mobile-nav-link-active' : ''}`}
          >
            <Bot size={18} className="mr-2" />
            Shuttle Status
          </Link>
          {canViewAudits && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`mobile-nav-link ${isActive('/dashboard') ? 'mobile-nav-link-active' : ''}`}
            >
              <BarChart3 size={18} className="mr-2" />
              Auditor Dashboard
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/users"
              onClick={() => setMobileMenuOpen(false)}
              className={`mobile-nav-link ${isActive('/admin/users') ? 'mobile-nav-link-active' : ''}`}
            >
              <Users size={18} className="mr-2" />
              User Management
            </Link>
          )}
        </div>
      )}
    </header>
  );
};
