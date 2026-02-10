
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Notification, NotificationType, UserRole } from '../types';
import { supabase } from '../src/supabase';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { user } = useAuth();

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .or(`user_target.eq.${user.id},role_target.eq.${user.role},role_target.eq.ALL`)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      if (data) {
        const mapped = data
          .filter(n => !n.branch_target || n.branch_target === user.branch || user.role === UserRole.ADMIN)
          .map(n => ({
            id: n.id,
            title: n.title,
            message: n.message,
            leadId: n.lead_id,
            type: n.type as NotificationType,
            roleTarget: n.role_target,
            branchTarget: n.branch_target,
            userTarget: n.user_target,
            isRead: n.is_read,
            createdAt: n.created_at
          }));
        setNotifications(mapped);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();

      // Real-time subscription
      const channel = supabase
        .channel('public:notifications')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications' },
          (payload) => {
            const newNotif = payload.new;
            // Filter in client for role/branch
            const isTargeted =
              newNotif.user_target === user.id ||
              newNotif.role_target === 'ALL' ||
              (newNotif.role_target === user.role && (!newNotif.branch_target || newNotif.branch_target === user.branch));

            if (isTargeted) {
              setNotifications(prev => [{
                id: newNotif.id,
                title: newNotif.title,
                message: newNotif.message,
                leadId: newNotif.lead_id,
                type: newNotif.type as NotificationType,
                roleTarget: newNotif.role_target,
                branchTarget: newNotif.branch_target,
                userTarget: newNotif.user_target,
                isRead: newNotif.is_read,
                createdAt: newNotif.created_at
              }, ...prev]);
            }
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      setNotifications([]);
    }
  }, [user]);

  const addNotification = async (notif: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    try {
      const { error } = await supabase.from('notifications').insert({
        title: notif.title,
        message: notif.message,
        lead_id: notif.leadId,
        type: notif.type,
        role_target: notif.roleTarget,
        branch_target: notif.branchTarget,
        user_target: notif.userTarget,
        is_read: false
      });
      if (error) throw error;
    } catch (err) {
      console.error('Error adding notification:', err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      await supabase.from('notifications')
        .update({ is_read: true })
        .eq('is_read', false)
        .or(`user_target.eq.${user.id},role_target.eq.${user.role},role_target.eq.ALL`);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const clearAll = async () => {
    // Usually we don't clear from DB, just locally or archive
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, clearAll }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
};
