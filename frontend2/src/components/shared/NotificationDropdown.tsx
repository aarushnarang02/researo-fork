import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, Clock, MessageCircle, UserPlus, Award, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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

interface NotificationDropdownProps {
  notifications?: Notification[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  className?: string;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  className = ""
}) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch real notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');
        
        if (!token || !userId || !userRole) {
          return;
        }

        const response = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        } else {
          console.error('Failed to fetch notifications');
        }
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchNotifications();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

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

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'DISCUSSION_ANSWER':
      case 'DISCUSSION_VOTE':
        return <MessageCircle className="w-4 h-4 text-red-500" />;
      case 'CONNECTION_REQUEST':
      case 'CONNECTION_ACCEPTED':
        return <UserPlus className="w-4 h-4 text-green-500" />;
      case 'PROJECT_ACCEPTED':
      case 'PROJECT_APPLICATION':
        return <Briefcase className="w-4 h-4 text-purple-500" />;
      case 'WEBINAR_APPROVED':
        return <Award className="w-4 h-4 text-yellow-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      onMarkAsRead?.(id);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, isRead: true }))
    );
    onMarkAllAsRead?.();
  };

  const handleClearAll = () => {
    setNotifications([]);
    onClearAll?.();
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) {
      return `${minutes} minutes ago`;
    } else if (hours < 24) {
      return `${hours} hours ago`;
    } else {
      return `${days} days ago`;
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-slate-800 relative"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actions */}
            {notifications.length > 0 && (
              <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-sm text-red-600 hover:text-red-800 transition-colors flex items-center space-x-1"
                  disabled={unreadCount === 0}
                >
                  <Check className="w-4 h-4" />
                  <span>Mark all as read</span>
                </button>
                <button
                  onClick={handleClearAll}
                  className="text-sm text-red-600 hover:text-red-800 transition-colors"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No notifications</p>
                  <p className="text-gray-400 text-xs mt-1">You're all caught up!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notification) => {
                    const content = parseNotificationContent(notification.content);
                    
                    return (
                      <div
                        key={notification.id}
                        className={`px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer relative ${
                          !notification.isRead ? 'bg-red-50' : ''
                        }`}
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        <div className="flex items-start space-x-3">
                          {/* Avatar or Icon */}
                          <div className="flex-shrink-0 mt-1">
                            {content?.avatar ? (
                              <img
                                src={content.avatar}
                                alt={content.name || 'User'}
                                className="w-8 h-8 rounded-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.setAttribute('style', 'display: flex');
                                }}
                              />
                            ) : null}
                            <div 
                              className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"
                              style={content?.avatar ? { display: 'none' } : { display: 'flex' }}
                            >
                              {getNotificationIcon(notification.type)}
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {content?.name || notification.type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                                </p>
                                {content ? (
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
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
                                ) : (
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                    notification.type.includes('CONNECTION') ? 'bg-red-100 text-red-800' :
                                    notification.type.includes('PROJECT') ? 'bg-green-100 text-green-800' :
                                    notification.type.includes('DISCUSSION') ? 'bg-purple-100 text-purple-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {notification.type.split('_')[0].toLowerCase()}
                                  </span>
                                )}
                              </div>
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 ml-2"></div>
                              )}
                            </div>
                            
                            {content ? (
                              <>
                                <p className="text-sm text-gray-600 mt-1">
                                  {content.action === 'sent' ? 'sent you a connection request' : 
                                   content.action === 'accepted' ? 'accepted your connection request' :
                                   notification.content}
                                </p>
                                {content.title && (
                                  <p className="text-xs text-gray-500 mt-1 truncate">
                                    {content.title}
                                  </p>
                                )}
                              </>
                            ) : (
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {notification.content}
                              </p>
                            )}
                            
                            <div className="flex items-center mt-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3 mr-1" />
                              <span>{formatTimestamp(notification.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-200">
                <button 
                  onClick={() => {
                    navigate('/notifications');
                    setIsOpen(false);
                  }}
                  className="w-full text-center text-sm text-red-600 hover:text-red-800 transition-colors font-medium"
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

export default NotificationDropdown;