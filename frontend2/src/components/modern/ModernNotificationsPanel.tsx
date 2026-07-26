import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Check,
  Clock,
  MessageCircle,
  UserPlus,
  Award,
  Briefcase,
  CheckCheck,
  X
} from 'lucide-react';
import { API_URL } from '../../constants';

interface Notification {
  id: string;
  type: string;
  content: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
  studentId?: string;
  professorId?: string;
  businessId?: string;
}

interface NotificationContent {
  name: string;
  avatar?: string;
  type: string;
  title: string;
  senderId: string;
  action: string;
}

interface ModernNotificationsPanelProps {
  onClose?: () => void;
  onNotificationUpdate?: () => void;
}

const ModernNotificationsPanel: React.FC<ModernNotificationsPanelProps> = ({ onClose, onNotificationUpdate }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const parseNotificationContent = (content: string): NotificationContent | null => {
    try {
      const parsed = JSON.parse(content);
      if (parsed.name && parsed.action) {
        return parsed;
      }
    } catch (error) {
      return null;
    }
    return null;
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');

      if (!token || !userId || !userRole) {
        return;
      }

      const response = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      } else {
        console.error('Failed to fetch notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === notificationId
              ? { ...notification, isRead: true }
              : notification
          )
        );
        // Notify parent component to refresh count
        if (onNotificationUpdate) {
          onNotificationUpdate();
        }
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(n => !n.isRead);

    for (const notification of unreadNotifications) {
      await handleMarkAsRead(notification.id);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'CONNECTION_REQUEST':
      case 'CONNECTION_ACCEPTED':
        return <UserPlus className="h-5 w-5 text-amber-500" />;
      case 'PROJECT_APPLICATION':
        return <Briefcase className="h-5 w-5 text-green-500" />;
      case 'DISCUSSION_REPLY':
        return <MessageCircle className="h-5 w-5 text-purple-500" />;
      case 'ACHIEVEMENT':
        return <Award className="h-5 w-5 text-yellow-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = (now.getTime() - date.getTime()) / 1000;

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes}m ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days}d ago`;
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.isRead;
      case 'read':
        return notification.isRead;
      default:
        return true;
    }
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="p-6 rounded-3xl" style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #e02035, #c0152a)' }}>
                <Bell className="h-[1.3rem] w-[1.3rem] text-white" />
              </div>
              <div>
                <h2 className="text-[1.38rem] font-cal font-bold text-red-900">Notifications</h2>
                <p className="text-[1.09rem] text-red-700/70">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                </p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-red-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-red-700/60" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        {/* Filter Tabs */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>All</span>
            <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${filter === 'all' ? 'bg-white/30 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {notifications.length}
            </span>
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              filter === 'unread'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>Unread</span>
            {unreadCount > 0 && (
              <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${filter === 'unread' ? 'bg-white/30 text-white' : 'bg-red-500 text-white'}`}>
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setFilter('read')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              filter === 'read'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <span>Read</span>
            <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${filter === 'read' ? 'bg-white/30 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {notifications.length - unreadCount}
            </span>
          </button>
        </div>

        {/* Mark All as Read Button */}
        {unreadCount > 0 && (
          <div className="px-6 py-3 border-b border-gray-100">
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center space-x-2 text-[0.92rem] text-red-600 hover:text-red-700 font-medium"
            >
              <CheckCheck className="h-4 w-4" />
              <span>Mark all as read</span>
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 340px)' }}>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12 px-6">
            <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-gray-900 mb-1">
              {filter === 'unread' ? 'No unread notifications' :
               filter === 'read' ? 'No read notifications' : 'No notifications'}
            </h3>
            <p className="text-xs text-gray-500">
              {filter === 'all'
                ? 'Notifications will appear here'
                : `Switch to "${filter === 'unread' ? 'all' : 'unread'}" tab`
              }
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
          <div className="divide-y divide-gray-100">
            {filteredNotifications.map((notification, index) => {
              const content = parseNotificationContent(notification.content);

              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.4), ease: 'easeOut' }}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.isRead ? 'bg-red-50/50' : ''
                  }`}
                  onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    {/* Icon or Avatar */}
                    <div className="flex-shrink-0 mt-1">
                      {content?.avatar ? (
                        <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-red-400 to-red-600">
                          <img
                            src={content.avatar}
                            alt={content.name || 'User'}
                            className="w-full h-full rounded-full object-cover"
                            onError={(e) => {
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                parent.innerHTML = `<div class="w-full h-full rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-sm font-semibold">${(content.name || 'U')[0].toUpperCase()}</div>`;
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-11 h-11 bg-gray-100 rounded-full flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {content ? (
                        <>
                          <div className="flex items-start justify-between mb-1">
                            <p className={`text-[1.09rem] ${!notification.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              <span className="font-semibold">{content.name}</span>
                              {' '}
                              {content.action === 'sent' ? 'sent you a connection request' :
                               content.action === 'accepted' ? 'accepted your connection request' :
                               notification.message}
                            </p>
                            {!notification.isRead && (
                              <div className="w-2 h-2 bg-red-500 rounded-full ml-2 mt-1.5 flex-shrink-0"></div>
                            )}
                          </div>
                          {content.title && (
                            <p className="text-[0.92rem] text-teal-600 mb-1">
                              {content.title}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-start justify-between mb-1">
                            <p className={`text-[1.09rem] ${!notification.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                              {notification.message || notification.content}
                            </p>
                            {!notification.isRead && (
                              <div className="w-2 h-2 bg-red-500 rounded-full ml-2 mt-1.5 flex-shrink-0"></div>
                            )}
                          </div>
                        </>
                      )}

                      <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center text-[0.83rem] text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          <span>{formatTimeAgo(notification.createdAt)}</span>
                        </div>

                        {!notification.isRead && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(notification.id);
                            }}
                            className="text-[0.83rem] text-red-600 hover:text-red-700 font-medium flex items-center space-x-1 px-2.5 py-1 rounded-full hover:bg-red-50 transition-colors"
                          >
                            <Check className="w-3 h-3" />
                            <span>Mark read</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          </AnimatePresence>
        )}
        </div>
      </div>
    </div>
  );
};

export default ModernNotificationsPanel;
