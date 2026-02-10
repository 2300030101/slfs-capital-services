
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { UserRole } from '../types';

const Topbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPermissionText = (role: UserRole | undefined) => {
    switch (role) {
      case UserRole.ADMIN: return 'Full Access Control';
      case UserRole.LEAD: return 'Verify & Approve Applications';
      case UserRole.EMPLOYEE: return 'Create & View Assigned Leads';
      default: return 'View Only';
    }
  };

  const roleLabel = user?.role === UserRole.LEAD ? 'Lead' : user?.role || 'Guest';

  // Filter notifications relevant to current user
  const relevantNotifications = notifications.filter(n => {
    // Show all notifications with roleTarget 'ALL'
    if (n.roleTarget === 'ALL') return true;

    // If user is not logged in, don't show any role-specific notifications
    if (!user) return false;

    // If notification is not targeted to this role, don't show it
    if (n.roleTarget !== user.role) return false;

    // Admin sees all notifications targeted to Admin role
    if (user.role === UserRole.ADMIN) return true;

    // Lead/Manager: only see notifications for their branch (or no branch specified)
    if (user.role === UserRole.LEAD) {
      return !n.branchTarget || n.branchTarget === user.branch;
    }

    // Employee: only see notifications targeted to them (or no user specified)
    if (user.role === UserRole.EMPLOYEE) {
      return !n.userTarget || n.userTarget === user.id;
    }

    return true;
  });

  const handleNotificationClick = (n: any) => {
    markAsRead(n.id);
    if (n.leadId) {
      navigate(`/leads/${n.leadId}`);
    }
    setShowNotifications(false);
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-50 shadow-sm">
      <div className="flex items-center">
        <div className="md:hidden bg-white p-1 rounded border border-slate-100 mr-4">
          <img src="/logo.png" alt="SLFS Logo" className="h-10 w-auto object-contain" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center">
            Role: <span className="text-blue-600 font-black ml-2">{roleLabel}</span>
          </h2>
          <span className="hidden md:inline text-gray-200 mx-4">/</span>
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Permissions: <span className="text-slate-800">{getPermissionText(user?.role)}</span>
          </h2>
        </div>
      </div>

      <div className="hidden md:flex items-center space-x-8">
        <button
          onClick={() => navigate('/')}
          className="text-[11px] font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-widest"
        >
          Home
        </button>
        <button
          onClick={() => navigate('/about-us')}
          className="text-[11px] font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-widest"
        >
          About Us
        </button>
        <button
          className="text-[11px] font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-widest"
        >
          Services
        </button>
        <button
          className="text-[11px] font-black text-slate-800 hover:text-blue-600 transition-colors uppercase tracking-widest"
        >
          Contact Us
        </button>
      </div>

      <div className="flex items-center space-x-5">
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-full transition-all relative ${showNotifications ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
          >
            <span className="text-xl">🔔</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">System Alerts</h3>
                <button
                  onClick={markAllAsRead}
                  className="text-[10px] font-bold text-blue-600 cursor-pointer hover:underline outline-none"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {relevantNotifications.length > 0 ? relevantNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer group ${!n.isRead ? 'bg-blue-50/20' : ''}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${!n.isRead ? (
                        n.type === 'warning' ? 'bg-orange-500' :
                          n.type === 'error' ? 'bg-red-500' :
                            n.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                      ) : 'bg-slate-200'
                        }`}></div>
                      <div className="flex-1">
                        <p className={`text-xs font-semibold leading-normal group-hover:text-blue-600 transition-colors ${!n.isRead ? 'text-slate-900' : 'text-slate-500'}`}>
                          {n.title}: {n.message}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="p-8 text-center text-slate-400">
                    <p className="text-sm font-bold">No new notifications</p>
                  </div>
                )}
              </div>
              <div className="p-3 text-center bg-slate-50/50">
                <button
                  onClick={() => { navigate('/notifications'); setShowNotifications(false); }}
                  className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-600 transition-colors outline-none"
                >
                  View All Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className="text-[11px] font-black uppercase tracking-widest text-slate-400 hover:text-red-600 border border-slate-200 hover:border-red-200 px-5 py-2 rounded-xl transition-all active:scale-95"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;
