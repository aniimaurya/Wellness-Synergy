// contexts/NotificationContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications with better error handling
  const { data: notificationsData, isLoading, error } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get('/notifications');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
        throw error;
      }
    },
    enabled: !!user,
    refetchInterval: 60000, // Reduced to 60 seconds
    refetchOnWindowFocus: true,
    retry: 2,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Update unread count when notifications change
  useEffect(() => {
    if (notificationsData?.pagination?.unreadCount !== undefined) {
      setUnreadCount(notificationsData.pagination.unreadCount);
    }
  }, [notificationsData]);

  const markAsRead = async (notificationId) => {
    try {
      console.log(`🔄 Marking notification ${notificationId} as read`);
      await axiosInstance.put(`/notifications/${notificationId}/read`);
      queryClient.invalidateQueries(['notifications']);
      setUnreadCount(prev => Math.max(0, prev - 1));
      console.log(`✅ Notification marked as read successfully`);
    } catch (error) {
      console.error('❌ Error marking notification as read:', error);
      throw error;
    }
  };

  const markAllAsRead = async () => {
    try {
      console.log(`🔄 Marking all notifications as read`);
      await axiosInstance.put('/notifications/mark-all-read');
      queryClient.invalidateQueries(['notifications']);
      setUnreadCount(0);
      console.log(`✅ All notifications marked as read successfully`);
    } catch (error) {
      console.error('❌ Error marking all notifications as read:', error);
      throw error;
    }
  };

  const archiveNotification = async (notificationId) => {
    try {
      console.log(`🔄 Archiving notification ${notificationId}`);
      await axiosInstance.put(`/notifications/${notificationId}/archive`);
      queryClient.invalidateQueries(['notifications']);
      console.log(`✅ Notification archived successfully`);
    } catch (error) {
      console.error('❌ Error archiving notification:', error);
      throw error;
    }
  };

  // ADD DELETE NOTIFICATION FUNCTION
  const deleteNotification = async (notificationId) => {
    try {
      console.log(`🗑️ Deleting notification ${notificationId}`);
      
      const response = await axiosInstance.delete(`/notifications/${notificationId}`);
      
      if (response.status === 200) {
        // Update the query cache by removing the deleted notification
        queryClient.setQueryData(['notifications'], (oldData) => {
          if (!oldData) return oldData;
          
          const deletedNotification = oldData.notifications.find(n => n._id === notificationId);
          const wasUnread = deletedNotification && !deletedNotification.isRead;
          
          return {
            ...oldData,
            notifications: oldData.notifications.filter(n => n._id !== notificationId),
            pagination: {
              ...oldData.pagination,
              total: oldData.pagination.total - 1,
              unreadCount: wasUnread 
                ? Math.max(0, oldData.pagination.unreadCount - 1)
                : oldData.pagination.unreadCount
            }
          };
        });
        
        // Update local unread count if the deleted notification was unread
        const deletedNotification = notificationsData?.notifications.find(n => n._id === notificationId);
        if (deletedNotification && !deletedNotification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        
        console.log(`✅ Notification deleted successfully`);
        return true;
      }
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      
      // If delete fails, try to invalidate queries to refresh the data
      queryClient.invalidateQueries(['notifications']);
      throw error;
    }
  };

  // ADD BULK DELETE FUNCTION (optional)
  const deleteMultipleNotifications = async (notificationIds) => {
    try {
      console.log(`🗑️ Deleting ${notificationIds.length} notifications`);
      
      const deletePromises = notificationIds.map(id => 
        axiosInstance.delete(`/notifications/${id}`)
      );
      
      await Promise.all(deletePromises);
      
      // Refresh the notifications data
      queryClient.invalidateQueries(['notifications']);
      
      console.log(`✅ ${notificationIds.length} notifications deleted successfully`);
      return true;
    } catch (error) {
      console.error('❌ Error deleting multiple notifications:', error);
      throw error;
    }
  };

  // ADD CLEAR ALL NOTIFICATIONS FUNCTION (optional)
  const clearAllNotifications = async () => {
    try {
      console.log(`🗑️ Clearing all notifications`);
      
      if (notificationsData?.notifications) {
        const allIds = notificationsData.notifications.map(n => n._id);
        await deleteMultipleNotifications(allIds);
      }
      
      setUnreadCount(0);
      console.log(`✅ All notifications cleared successfully`);
      return true;
    } catch (error) {
      console.error('❌ Error clearing all notifications:', error);
      throw error;
    }
  };

  const value = {
    notifications: notificationsData?.notifications || [],
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification, // ADD THIS
    deleteMultipleNotifications, // ADD THIS (optional)
    clearAllNotifications, // ADD THIS (optional)
    pagination: notificationsData?.pagination
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
