import { useState, useEffect } from 'react';
import { mongoApi } from '@/lib/mongodb';
import { useAuth } from '@/contexts/AuthContext';

export interface Notification {
  _id: string;
  id: string; // Alias
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'lead_assigned';
  link?: string;
  read: boolean;
  createdAt: string;
}

export const useNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await mongoApi
        .from<Notification>('notifications')
        .eq('userId', user.id)
        .order('createdAt', { ascending: false })
        .limit(20)
        .select('*');

      if (error) throw error;
      
      const typedData = (data || []).map(n => ({ ...n, id: n._id }));
      setNotifications(typedData);
      setUnreadCount(typedData.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await mongoApi
        .from<Notification>('notifications')
        .eq('_id', notificationId)
        .update({ read: true });

      if (error) throw error;
      
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    
    try {
      const { error } = await mongoApi
        .from<Notification>('notifications')
        .eq('userId', user.id)
        .eq('read', false)
        .update({ read: true });

      if (error) throw error;
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      const { error } = await mongoApi
        .from<Notification>('notifications')
        .eq('_id', notificationId)
        .delete();

      if (error) throw error;
      
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll for new notifications every 30 seconds (replaces realtime)
    const interval = setInterval(fetchNotifications, 30000);
    
    return () => {
      clearInterval(interval);
    };
  }, [user?.id]);

  return {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refetch: fetchNotifications,
  };
};
