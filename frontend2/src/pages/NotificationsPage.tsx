import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Bell, 
  ArrowLeft, 
  Check, 
  Clock, 
  MessageCircle, 
  UserPlus, 
  Award, 
  Briefcase,
  CheckCheck
} from 'lucide-react';
import { API_URL } from '../constants';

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

const NotificationsPage = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const parseNotificationContent = (content: string): NotificationContent | null => {
    try {
      // Try to parse new format
      const parsed = JSON.parse(content);
      if (parsed.name && parsed.action) {
        return parsed;
      }
    } catch (error) {
      // Handle old format - just a simple string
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
        navigate('/login');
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
        return <UserPlus className="h-6 w-6 text-red-500" />;
      case 'PROJECT_APPLICATION':
        return <Briefcase className="h-6 w-6 text-green-500" />;
      case 'DISCUSSION_REPLY':
        return <MessageCircle className="h-6 w-6 text-purple-500" />;
      case 'ACHIEVEMENT':
        return <Award className="h-6 w-6 text-yellow-500" />;
      default:
        return <Bell className="h-6 w-6 text-gray-500" />;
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
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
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
    <div className="min-h-screen bg-cream py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-3xl font-semibold text-gray-900 flex items-center">
                <Bell className="h-8 w-8 text-red-600 mr-3" />
                All Notifications
              </h1>
              <p className="text-gray-600 mt-1">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
              </p>
            </div>
          </div>
          
          {/* Actions */}
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <CheckCheck className="h-4 w-4" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex space-x-1 mb-6 bg-gray-200 p-1 rounded-lg w-fit">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'all' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'unread' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            onClick={() => setFilter('read')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'read' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Read ({notifications.length - unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'unread' ? 'No unread notifications' : 
               filter === 'read' ? 'No read notifications' : 'No notifications'}
            </h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? 'Notifications will appear here when you receive them'
                : `Switch to "${filter === 'unread' ? 'all' : 'unread'}" to see other notifications`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotifications.map((notification, index) => {
              const content = parseNotificationContent(notification.content);
              
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`bg-white rounded-lg p-6 shadow-sm border hover:shadow-md transition-all cursor-pointer ${
                    !notification.isRead ? 'border-l-4 border-l-red-500 bg-red-50' : 'border-gray-200'
                  }`}
                  onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-4">
                    {/* Avatar or Icon */}
                    <div className="flex-shrink-0 mt-1">
                      {content?.avatar ? (
                        <img
                          src={content.avatar}
                          alt={content.name || 'User'}
                          className="w-12 h-12 rounded-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex');
                          }}
                        />
                      ) : null}
                      <div 
                        className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center"
                        style={content?.avatar ? { display: 'none' } : { display: 'flex' }}
                      >
                        {getNotificationIcon(notification.type)}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {content ? (
                            <>
                              <div className="flex items-center space-x-3 mb-2">
                                <p className="text-lg font-medium text-gray-900">
                                  {content.name}
                                </p>
                                {content.type && (
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    content.type === 'student' 
                                      ? 'bg-red-100 text-red-800'
                                      : content.type === 'professor'
                                      ? 'bg-purple-100 text-purple-800'
                                      : content.type === 'industry'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}>
                                    {content.type.charAt(0).toUpperCase() + content.type.slice(1)}
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-700 mb-2 leading-relaxed">
                                {content.action === 'sent' ? 'sent you a connection request' : 
                                 content.action === 'accepted' ? 'accepted your connection request' :
                                 notification.message}
                              </p>
                              {content.title && (
                                <p className="text-sm text-gray-500 mb-3">
                                  {content.title}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="flex items-center space-x-3 mb-2">
                                <p className="text-lg font-medium text-gray-900">
                                  {notification.type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                                </p>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  notification.type.includes('CONNECTION') 
                                    ? 'bg-red-100 text-red-800'
                                    : notification.type.includes('PROJECT')
                                    ? 'bg-green-100 text-green-800'
                                    : notification.type.includes('DISCUSSION')
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {notification.type.split('_')[0].toLowerCase()}
                                </span>
                              </div>
                              <p className="text-gray-700 mb-3 leading-relaxed">
                                {notification.message || notification.content}
                              </p>
                            </>
                          )}
                          
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>{formatTimeAgo(notification.createdAt)}</span>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.isRead && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsRead(notification.id);
                              }}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                              title="Mark as read"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          <div className={`w-3 h-3 rounded-full ${!notification.isRead ? 'bg-red-500' : 'bg-gray-300'}`}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;