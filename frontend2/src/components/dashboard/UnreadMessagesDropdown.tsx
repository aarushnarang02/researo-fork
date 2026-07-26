import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, User, Clock, ChevronRight } from 'lucide-react';
import { API_URL } from '../../constants';

interface UnreadMessage {
  id: string;
  content: string;
  createdAt: string;
  chatRoomId: string;
  senderName: string;
  senderImage?: string;
  senderRole: string;
  chatType: 'INDIVIDUAL' | 'PROJECT' | 'GROUP';
  otherUserName?: string;
  projectName?: string;
  groupName?: string;
}

interface UnreadMessagesDropdownProps {
  currentUser: any;
  onMessageClick: (chatRoomId: string) => void;
}

const UnreadMessagesDropdown: React.FC<UnreadMessagesDropdownProps> = ({ 
  currentUser, 
  onMessageClick 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState<UnreadMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUser && isOpen) {
      fetchUnreadMessages();
    }
  }, [currentUser, isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUnreadMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_URL}/chat/messages/unread/${currentUser.id}/details?userType=${currentUser.role}`
      );
      if (response.ok) {
        const data = await response.json();
        setUnreadMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Failed to fetch unread messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMessageClick = (message: UnreadMessage) => {
    onMessageClick(message.chatRoomId);
    setIsOpen(false);
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const messageDate = new Date(dateString);
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return messageDate.toLocaleDateString();
  };

  const getChatDisplayName = (message: UnreadMessage) => {
    if (message.chatType === 'INDIVIDUAL') {
      return message.otherUserName || message.senderName;
    } else if (message.chatType === 'PROJECT') {
      return message.projectName || 'Project Chat';
    } else {
      return message.groupName || 'Group Chat';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-gray-600 hover:text-amber-600 hover:bg-gray-100 rounded-lg transition-colors relative"
        title="Messages"
      >
        <MessageCircle className="h-5 w-5" />
        {unreadMessages.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadMessages.length > 9 ? '9+' : unreadMessages.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
              <span className="text-sm text-gray-500">
                {unreadMessages.length} unread
              </span>
            </div>
          </div>

          <div className="overflow-y-auto max-h-80">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-500"></div>
              </div>
            ) : unreadMessages.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No unread messages</p>
                <p className="text-xs mt-1">All caught up!</p>
              </div>
            ) : (
              unreadMessages.map((message) => (
                <div
                  key={message.id}
                  onClick={() => handleMessageClick(message)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-b-0 transition-colors"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                      {message.senderImage ? (
                        <img
                          src={message.senderImage}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-gray-500" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {getChatDisplayName(message)}
                        </p>
                        <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                          {formatTimeAgo(message.createdAt)}
                        </span>
                      </div>
                      
                      <p className="text-xs text-gray-500 mb-1 capitalize">
                        {message.senderName} • {message.senderRole}
                      </p>
                      
                      <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">
                        {message.content}
                      </p>
                      
                      <div className="flex items-center mt-2">
                        <span className="text-xs text-amber-600 font-medium">
                          {message.chatType === 'INDIVIDUAL' ? 'Direct Message' : 
                           message.chatType === 'PROJECT' ? 'Project Chat' : 'Group Chat'}
                        </span>
                        <ChevronRight className="w-3 h-3 text-gray-400 ml-1" />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {unreadMessages.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => {
                  setIsOpen(false);
                  // Navigate to messages/dashboard
                }}
                className="w-full text-center text-sm text-amber-600 font-medium hover:text-amber-700 transition-colors"
              >
                View all messages
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UnreadMessagesDropdown;