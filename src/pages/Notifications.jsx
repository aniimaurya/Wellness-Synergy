// pages/Notifications.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBell,
  FaCheck,
  FaCheckDouble,
  FaTimes,
  FaBullseye,
  FaTrophy,
  FaFire,
  FaExclamationTriangle,
  FaChartLine,
  FaArrowLeft,
  FaTrash
} from 'react-icons/fa';
import { useNotifications } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';

const Notifications = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [deletingIds, setDeletingIds] = useState(new Set());
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification, // Make sure this exists in your context
    isLoading,
    error
  } = useNotifications();

  const getNotificationIcon = (type) => {
    const icons = {
      goal_reminder: <FaBullseye className="text-primary" />,
      goal_completed: <FaTrophy className="text-success" />,
      goal_deadline_near: <FaExclamationTriangle className="text-warning" />,
      goal_overdue: <FaExclamationTriangle className="text-danger" />,
      health_milestone: <FaFire className="text-info" />,
      daily_summary: <FaChartLine className="text-secondary" />,
      achievement: <FaTrophy className="text-success" />
    };
    return icons[type] || <FaBell className="text-muted" />;
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInHours = (now - notificationDate) / (1000 * 60 * 60);
        
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.isRead;
    if (filter === 'goals') return notification.type.includes('goal');
    if (filter === 'health') return notification.type.includes('health');
    return true; // 'all'
  });

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }
        
    // Navigate based on notification type
    if (notification.data?.goalId || notification.type.includes('goal')) {
      navigate('/goals');
    } else if (notification.type.includes('health')) {
      navigate('/dashboard');
    }
  };

  // Enhanced delete function with loading state
  const handleDeleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    
    try {
      // Add to deleting set for loading state
      setDeletingIds(prev => new Set([...prev, notificationId]));
      
      // Call delete function from context
      if (deleteNotification) {
        await deleteNotification(notificationId);
      } else {
        // Fallback to archive if delete doesn't exist
        await archiveNotification(notificationId);
      }
      
      console.log('✅ Notification deleted successfully');
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      // You might want to show a toast notification here
    } finally {
      // Remove from deleting set
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(notificationId);
        return newSet;
      });
    }
  };

  // Mark as read function with loading state
  const handleMarkAsRead = async (notificationId, e) => {
    e.stopPropagation();
    
    try {
      await markAsRead(notificationId);
      console.log('✅ Notification marked as read');
    } catch (error) {
      console.error('❌ Error marking notification as read:', error);
    }
  };

  // Mark all as read with loading state
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      console.log('✅ All notifications marked as read');
    } catch (error) {
      console.error('❌ Error marking all notifications as read:', error);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <motion.div
        className="page-header mb-5"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center">
            <div>
              <h1 className="page-title">
                Notifications
              </h1>
              <p className="page-subtitle">
                Stay updated with your wellness journey
                {unreadCount > 0 && (
                  <span className="badge bg-danger ms-2">{unreadCount} unread</span>
                )}
              </p>
            </div>
          </div>
                    
          {unreadCount > 0 && (
            <button
              className="btn btn-primary"
              onClick={handleMarkAllAsRead}
              disabled={isLoading}
            >
              <FaCheckDouble className="me-2" />
              Mark All Read
            </button>
          )}
        </div>
      </motion.div>

      {/* Error Display */}
      {error && (
        <div className="alert alert-danger mb-4">
          <h6>⚠️ Error Loading Notifications</h6>
          <p className="mb-2">
            Failed to load notifications. Please check your connection and try again.
          </p>
          <button 
            className="btn btn-sm btn-outline-danger"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="notification-filters mb-4">
        <div className="btn-group" role="group">
          <button
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button
            className={`btn ${filter === 'unread' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          <button
            className={`btn ${filter === 'goals' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('goals')}
          >
            Goals ({notifications.filter(n => n.type.includes('goal')).length})
          </button>
          <button
            className={`btn ${filter === 'health' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setFilter('health')}
          >
            Health ({notifications.filter(n => n.type.includes('health')).length})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        {isLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading notifications...</span>
            </div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="card-dashboard text-center empty-state">
            <FaBell className="empty-icon mb-3" />
            <h5>No notifications found</h5>
            <p className="text-muted mb-4">
              {filter === 'all'
                ? "You're all caught up! No notifications to show."
                : `No ${filter} notifications found.`
              }
            </p>
          </div>
        ) : (
          <div className="notifications-full-list">
            <AnimatePresence>
              {filteredNotifications.map((notification, index) => (
                <motion.div
                  key={notification._id}
                  className={`notification-card ${!notification.isRead ? 'unread' : ''} ${
                    deletingIds.has(notification._id) ? 'deleting' : ''
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ 
                    opacity: 0, 
                    y: -20,
                    transition: { duration: 0.3 }
                  }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-content-wrapper">
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>
                                        
                    <div className="notification-main-content">
                      <div className="notification-header">
                        <h6 className="notification-title">
                          {notification.title}
                        </h6>
                        <div className="notification-meta">
                          <span className="notification-time">
                            {getTimeAgo(notification.createdAt)}
                          </span>
                          {!notification.isRead && (
                            <span className="unread-indicator"></span>
                          )}
                        </div>
                      </div>
                                            
                      <p className="notification-message">
                        {notification.message}
                      </p>
                                            
                      {notification.data?.goalTitle && (
                        <div className="notification-details">
                          <span className="detail-badge">
                            Goal: {notification.data.goalTitle}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="notification-actions">
                      {!notification.isRead && (
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={(e) => handleMarkAsRead(notification._id, e)}
                          title="Mark as read"
                          disabled={deletingIds.has(notification._id)}
                        >
                          <FaCheck />
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={(e) => handleDeleteNotification(notification._id, e)}
                        title="Delete notification"
                        disabled={deletingIds.has(notification._id)}
                      >
                        {deletingIds.has(notification._id) ? (
                          <div className="spinner-border spinner-border-sm" role="status">
                            <span className="visually-hidden">Deleting...</span>
                          </div>
                        ) : (
                          <FaTimes />
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Notifications;
