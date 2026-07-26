import { useState, useEffect } from 'react';
import { Bell, X, Clock, MessageCircle, UserPlus, Award, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../constants';

interface Notification {
  id: string;
  type: string;
  content: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  redirectionLink?: string;
  actionUrl?: string;
  studentId?: string;
  professorId?: string;
  businessId?: string;
  projectId?: string;
  discussionId?: string;
  webinarId?: string;
}

interface NotificationContent {
  name: string;
  avatar?: string;
  type: string;
  title: string;
  senderId: string;
  action: string;
}

interface NotificationsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onNotificationRead?: () => void;
}

const NotificationsDropdown = ({ isOpen, onClose, onNotificationRead }: NotificationsDropdownProps) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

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

  const parseNotificationContent = (content: string): NotificationContent | null => {
    try {
      const parsed = JSON.parse(content);
      // Normalise connection request format which uses senderName instead of name
      if (!parsed.name && parsed.senderName) {
        parsed.name = parsed.senderName;
        parsed.avatar = parsed.senderAvatar;
        parsed.type = parsed.senderType;
        parsed.title = parsed.senderTitle;
      }
      if (parsed.name || parsed.action) {
        return parsed;
      }
    } catch {
      return null;
    }
    return null;
  };

  const getNotificationUrl = (notification: Notification): string => {
    if (notification.redirectionLink) return notification.redirectionLink;
    switch (notification.type) {
      case 'CONNECTION_REQUEST':
        return '/dashboard?tab=network';
      case 'CONNECTION_ACCEPTED':
        return '/dashboard?tab=network';
      case 'PROJECT_APPLICATION':
        return notification.projectId
          ? `/dashboard?tab=projects&project=${notification.projectId}`
          : '/dashboard?tab=projects';
      case 'DISCUSSION_ANSWER':
      case 'DISCUSSION_VOTE':
      case 'DISCUSSION_TAG':
        return '/discussions';
      case 'WEBINAR_STATUS':
        return '/webinars';
      case 'PATENT_APPLICATION':
        return '/dashboard';
      default:
        return '/dashboard';
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );

      // Notify parent component that notification was read
      if (onNotificationRead) {
        onNotificationRead();
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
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
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hours ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} days ago`;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="absolute top-full right-0 mt-2 w-80 max-w-sm bg-white rounded-lg shadow-lg border border-gray-200 z-50"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-gray-600" />
            <h3 className="text-sm font-medium text-gray-900">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                {unreadCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-sm font-medium text-gray-900 mb-2">No new notifications</h4>
              <p className="text-xs text-gray-500">All notifications will appear here</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => {
                const content = parseNotificationContent(notification.content);
                return (
                  <motion.div
                    key={notification.id}
                    layout
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                      !notification.isRead ? 'bg-amber-50' : ''
                    }`}
                    onClick={() => {
                      handleMarkAsRead(notification.id);
                      navigate(getNotificationUrl(notification));
                      onClose();
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {content?.avatar ? (
                          <img
                            src={content.avatar}
                            alt={content.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            {getNotificationIcon(notification.type)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <p className={`text-sm font-medium ${
                            !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {content?.name || notification.type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                          {content ? (
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              content.type === 'student' ? 'bg-amber-100 text-amber-800' :
                              content.type === 'professor' ? 'bg-purple-100 text-purple-800' :
                              content.type === 'industry' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {content.type.charAt(0).toUpperCase() + content.type.slice(1)}
                            </span>
                          ) : (
                            <span className={`px-2 py-0.5 text-xs rounded-full ${
                              notification.type.includes('CONNECTION') ? 'bg-amber-100 text-amber-800' :
                              notification.type.includes('PROJECT') ? 'bg-green-100 text-green-800' :
                              notification.type.includes('DISCUSSION') ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {notification.type.split('_')[0].toLowerCase()}
                            </span>
                          )}
                        </div>
                        <p className={`text-sm ${
                          !notification.isRead ? 'text-gray-800' : 'text-gray-600'
                        }`}>
                          {content ? (
                            content.action === 'sent' ? `sent you a connection request` :
                            content.action === 'accepted' ? `accepted your connection request` :
                            notification.content
                          ) : notification.content}
                        </p>
                        {content?.title && (
                          <p className="text-xs text-gray-500 mt-1">
                            {content.title}
                          </p>
                        )}
                        <div className="flex items-center mt-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatTimeAgo(notification.createdAt)}
                        </div>
                      </div>
                      {!notification.isRead && (
                        <div className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0 mt-1"></div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <button
              onClick={() => {
                navigate('/notifications');
                onClose();
              }}
              className="w-full text-sm text-amber-600 hover:text-amber-800 font-medium transition-colors"
            >
              View all notifications
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default NotificationsDropdown;