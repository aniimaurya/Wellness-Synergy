// components/NotificationBell.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  FaChartLine
} from 'react-icons/fa';
import { useNotifications } from '../contexts/NotificationContext';
import '../App.css';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    archiveNotification 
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

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }
    // You can add navigation logic here based on notification type
    if (notification.data?.goalId) {
      // Navigate to goals page or specific goal
      window.location.href = '/goals';
    }
  };

  return (
    <div className="notification-bell-container">
      <button
        className="notification-bell-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        <FaBell size={20} />
        {unreadCount > 0 && (
          <motion.span
            className="notification-badge"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500 }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="notification-dropdown"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <div className="notification-header">
              <h5 className="mb-0">Notifications</h5>
              <div className="notification-actions">
                {unreadCount > 0 && (
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={markAllAsRead}
                  >
                    <FaCheckDouble className="me-1" />
                    Mark all read
                  </button>
                )}
              </div>
            </div>

            <div className="notification-list">
              {notifications.length === 0 ? (
                <div className="empty-notifications">
                  <FaBell className="empty-icon" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                notifications.slice(0, 5).map((notification) => (
                  <motion.div
                    key={notification._id}
                    className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                    whileHover={{ backgroundColor: '#f8f9fa' }}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="notification-content">
                      <div className="notification-title">
                        {notification.title}
                      </div>
                      <div className="notification-message">
                        {notification.message}
                      </div>
                      <div className="notification-time">
                        {getTimeAgo(notification.createdAt)}
                      </div>
                    </div>

                    <div className="notification-actions">
                      {!notification.isRead && (
                        <button
                          className="btn btn-sm btn-link"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification._id);
                          }}
                        >
                          <FaCheck />
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-link text-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          archiveNotification(notification._id);
                        }}
                      >
                        <FaTimes />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {notifications.length > 5 && (
              <div className="notification-footer">
                <button
                  className="btn btn-link w-100"
                  onClick={() => {
                    setIsOpen(false);
                    window.location.href = '/notifications';
                  }}
                >
                  View all notifications
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
