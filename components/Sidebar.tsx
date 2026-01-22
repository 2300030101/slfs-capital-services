
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { UserRole } from '../types';

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const menu = [
    { name: 'Home', path: '/', icon: '🏠', roles: [UserRole.ADMIN, UserRole.LEAD, UserRole.EMPLOYEE] },
    { name: 'Dashboard', path: '/dashboard', icon: '📊', roles: [UserRole.ADMIN, UserRole.LEAD, UserRole.EMPLOYEE] },
    { name: 'Create Lead', path: '/create-lead', icon: '➕', roles: [UserRole.EMPLOYEE] },
    { name: 'Lead Pool', path: '/leads', icon: '📂', roles: [UserRole.ADMIN, UserRole.LEAD, UserRole.EMPLOYEE] },
    { name: 'Personnel', path: '/users', icon: '👥', roles: [UserRole.ADMIN] },
    { name: 'System Settings', path: '/settings', icon: '⚙️', roles: [UserRole.ADMIN] },
    { name: 'Notifications', path: '/notifications', icon: '🔔', roles: [UserRole.ADMIN, UserRole.LEAD, UserRole.EMPLOYEE], badge: true },
  ];

  const filteredMenu = menu.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className="w-72 bg-slate-900 text-white min-h-screen hidden md:flex flex-col shadow-2xl relative">
      <div className="p-8 border-b border-slate-800 flex flex-col items-center">
        {/* Transparent logo with a subtle white-tinted glow to make the black text "SLFS" visible on the dark background */}
        <div className="mb-4 bg-white/10 p-2 rounded-2xl backdrop-blur-sm shadow-xl border border-white/5">
          <img src="logo.png" alt="SLFS Logo" className="h-20 w-auto object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]" />
        </div>
        <h1 className="text-xl font-black tracking-tighter italic text-blue-500 uppercase">SLFS CAPITAL</h1>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mt-1 text-center">Enterprise LMS v2.0</p>
      </div>
      
      <nav className="flex-1 mt-8 px-4 space-y-2">
        {filteredMenu.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center justify-between space-x-4 p-4 rounded-2xl transition-all duration-300 group ${
              isActive(item.path) 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <div className="flex items-center space-x-4">
              <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
              <span className="font-bold tracking-tight">{item.name}</span>
            </div>
            {item.badge && unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">
                {unreadCount}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <div className="p-6 bg-slate-800/50 border-t border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500 flex items-center justify-center font-black">
            {user?.name?.[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-black truncate">{user?.name}</p>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
