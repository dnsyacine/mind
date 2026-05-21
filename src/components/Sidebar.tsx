import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabaseClient';
import { 
  LayoutDashboard, BookOpen, Tv, Activity, 
  Library, Lock, LogOut, Menu, X, PenTool, Globe
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { profile, logout, isDemo, isAdmin } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/articles', label: 'MIND Feed', icon: BookOpen },
    { to: '/courses', label: 'Courses', icon: Tv },
    { to: '/methods', label: 'Methods', icon: Activity },
    { to: '/journal', label: 'Mind Journal', icon: PenTool },
    { to: '/library', label: 'Library', icon: Library },
    { to: '/platforms', label: 'Platforms', icon: Globe },
  ];

  // The logout handler explicitly calls signOut, resets local states, and redirects securely
  const handleLogout = async () => {
    try {
      // 1. Explicitly call await supabase.auth.signOut() to terminate session on server
      await supabase.auth.signOut();
      
      // 2. Clear global states (user, profile, isAdmin) to null/false
      await logout();
    } catch (e) {
      console.error('Logout handler failed:', e);
    } finally {
      // 3. Reliably and securely redirect user to the login/home view
      window.location.href = '/login';
    }
  };

  const activeStyle = "flex items-center gap-3 px-4 py-3 rounded-lg bg-white/5 text-brand border-l-2 border-brand font-medium transition-all";
  const inactiveStyle = "flex items-center gap-3 px-4 py-3 rounded-lg text-white/60 hover:text-white hover:bg-white/5 border-l-2 border-transparent transition-all";

  const renderNavLinks = () => (
    <nav className="flex flex-col gap-1.5 mt-8 flex-1">
      {navItems.map((item) => (
        <NavLink 
          key={item.to} 
          to={item.to} 
          end={item.to === '/'}
          onClick={() => setIsOpen(false)}
          className={({ isActive }) => isActive ? activeStyle : inactiveStyle}
        >
          <item.icon size={18} />
          <span>{item.label}</span>
        </NavLink>
      ))}

      {isAdmin && (
        <NavLink 
          to="/admin" 
          onClick={() => setIsOpen(false)}
          className={({ isActive }) => isActive ? `${activeStyle} text-orange-400 border-orange-400` : `${inactiveStyle} text-white/50`}
        >
          <Lock size={18} />
          <span>Admin Center</span>
        </NavLink>
      )}
    </nav>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="md:hidden w-full bg-dark-card border-b border-dark-border h-16 flex items-center justify-between px-4 fixed top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-widest text-white uppercase font-sans">
            MIND<span className="text-brand">.</span>
          </span>
          {isDemo && (
            <span className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded border border-brand/20 font-mono">
              Demo
            </span>
          )}
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-white/80 hover:text-white focus:outline-none"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Dimming Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 md:hidden transition-all duration-300 cursor-pointer"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`w-64 bg-dark-card border-r border-dark-border h-screen flex flex-col p-6 fixed left-0 top-0 z-30 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0 pt-20' : '-translate-x-full'
      }`}>
        {/* Desktop Logo */}
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold tracking-widest text-white uppercase font-sans">
              MIND<span className="text-brand">.</span>
            </span>
            {isDemo && (
              <span className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded border border-brand/20 font-mono">
                Demo
              </span>
            )}
          </div>
        </div>

        {/* Links Navigation */}
        {renderNavLinks()}

        {/* Profile Card Section */}
        <div className="mt-auto border-t border-dark-border pt-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand to-brand-light flex items-center justify-center font-bold text-sm text-white capitalize shadow-md shadow-brand/15">
              {profile?.email ? profile.email[0] : 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate font-sans">
                {profile?.email}
              </span>
              <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">
                {profile?.role || 'user'} Account
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-dark-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 transition-colors text-white/50 text-xs font-semibold focus:outline-none"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Sidebar spacing helper for grid wrapper */}
      <div className="hidden md:block w-64 shrink-0" />
    </>
  );
};
