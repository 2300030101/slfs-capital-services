
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { UserRole, NotificationType } from '../types';

const Notifications: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();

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

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.SUCCESS: return '✅';
      case NotificationType.WARNING: return '⚠️';
      case NotificationType.ERROR: return '🚫';
      default: return 'ℹ️';
    }
  };

  const handleAction = (n: any) => {
    markAsRead(n.id);
    if (n.leadId) {
      navigate(`/leads/${n.leadId}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight italic">Notification Center</h1>
          <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest">
            Audit of important system events
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={markAllAsRead}
            className="text-[10px] font-black uppercase tracking-widest px-6 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Mark all read
          </button>
          <button
            onClick={clearAll}
            className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors"
          >
            Clear Archive
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden min-h-[400px]">
        {relevantNotifications.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {relevantNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleAction(n)}
                className={`p-8 flex items-start gap-6 transition-all cursor-pointer hover:bg-slate-50/50 ${!n.isRead ? 'bg-blue-50/10' : ''}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${n.type === 'success' ? 'bg-green-50' :
                    n.type === 'warning' ? 'bg-orange-50' :
                      n.type === 'error' ? 'bg-red-50' : 'bg-blue-50'
                  }`}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className={`font-black text-sm tracking-tight ${!n.isRead ? 'text-slate-900' : 'text-slate-500'}`}>
                      {n.title}
                    </h3>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest shrink-0 ml-4">
                      {new Date(n.createdAt).toLocaleDateString([], { dateStyle: 'medium' })} • {new Date(n.createdAt).toLocaleTimeString([], { timeStyle: 'short' })}
                    </span>
                  </div>
                  <p className={`mt-1 text-sm leading-relaxed ${!n.isRead ? 'font-medium text-slate-600' : 'text-slate-400'}`}>
                    {n.message}
                  </p>
                  {n.leadId && (
                    <div className="mt-3 inline-flex items-center px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      Reference: {n.leadId}
                    </div>
                  )}
                </div>
                {!n.isRead && (
                  <div className="w-2.5 h-2.5 bg-blue-600 rounded-full shrink-0 mt-2"></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-slate-400 space-y-4">
            <div className="text-6xl">📭</div>
            <p className="text-sm font-bold uppercase tracking-widest italic">Inbox is empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
