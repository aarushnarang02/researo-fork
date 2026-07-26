import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Smile, MoreVertical, X, Minimize2, Users, Phone, Video } from 'lucide-react';
import { API_URL } from '../../constants';
import socketService from '../../lib/socket';

interface ChatWindowProps {
  chat: any;
  currentUser: any;
  onClose: () => void;
  onMinimize: () => void;
  position: { x: number; y: number };
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  chat,
  currentUser,
  onClose,
  onMinimize,
  position
}) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Track online status - initialize from chat data which comes from ModernChatSidebar
  const [isOnline, setIsOnline] = useState(true); // TEMPORARY: Force online for testing

  useEffect(() => {
    if (chat?.id) {
      fetchMessages();
      markMessagesAsRead();
    }
  }, [chat?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Socket event listeners for real-time updates
  useEffect(() => {
    // Listen for new messages
    const handleNewMessage = (messageData: any) => {
      if (messageData.chatRoomId === chat.id) {
        setMessages(prev => [...prev, messageData]);
        scrollToBottom();
        // Mark as read if chat is open
        markMessagesAsRead();
      }
    };

    // Listen for typing indicators
    const handleUserTyping = (data: { userId: string; chatRoomId: string; isTyping: boolean }) => {
      if (data.chatRoomId === chat.id && data.userId !== currentUser.id) {
        if (data.isTyping) {
          setTypingUsers(prev => [...prev, data.userId]);
        } else {
          setTypingUsers(prev => prev.filter(id => id !== data.userId));
        }
      }
    };

    // Listen for online status updates
    const handleOnlineUsersUpdate = (onlineUsers: { [userId: string]: { isOnline: boolean; userType: string } }) => {
      if (chat.chatType === 'INDIVIDUAL' && chat.otherUser?.id) {
        const userStatus = onlineUsers[chat.otherUser.id];
        const newOnlineStatus = userStatus?.isOnline || false;
        setIsOnline(newOnlineStatus);
      }
    };

    socketService.on('newMessage', handleNewMessage);
    socketService.on('userTyping', handleUserTyping);
    socketService.on('onlineUsersUpdate', handleOnlineUsersUpdate);

    return () => {
      socketService.off('newMessage', handleNewMessage);
      socketService.off('userTyping', handleUserTyping);
      socketService.off('onlineUsersUpdate', handleOnlineUsersUpdate);
    };
  }, [chat?.id, chat.chatType, chat.otherUser?.id, currentUser.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_URL}/chat/messages?chatRoomId=${chat.id}&limit=50`
      );
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const markMessagesAsRead = async () => {
    try {
      await fetch(`${API_URL}/chat/messages/read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatRoomId: chat.id,
          userId: currentUser.id,
        }),
      });
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const response = await fetch(`${API_URL}/chat/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatRoomId: chat.id,
          content: newMessage,
          senderId: currentUser.id,
          senderType: currentUser.role,
        }),
      });

      if (response.ok) {
        const sentMessage = await response.json();

        // Send via socket for real-time delivery
        socketService.sendMessage({
          ...sentMessage,
          chatRoomId: chat.id
        });

        // Add to local state immediately
        setMessages(prev => [...prev, sentMessage]);
        setNewMessage('');
        scrollToBottom();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const getChatTitle = () => {
    switch (chat.chatType) {
      case 'INDIVIDUAL':
        return chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName || 'Unknown User';
      case 'PROJECT':
        return chat.project?.topic || 'Project Chat';
      case 'GROUP':
        return chat.group?.name || 'Group Chat';
      default:
        return 'Chat';
    }
  };

  const getChatSubtitle = () => {
    console.log('🔍 getChatSubtitle called - chatType:', chat.chatType, 'isOnline:', isOnline, 'chat.otherUser:', chat.otherUser);

    switch (chat.chatType) {
      case 'INDIVIDUAL':
        const onlineStatus = isOnline ? 'Online' : 'Offline';
        console.log('📊 Final onlineStatus:', onlineStatus);
        return `${chat.otherUser?.role || ''} • ${onlineStatus}`;
      case 'PROJECT':
        return 'Project Discussion';
      case 'GROUP':
        return `${chat.participants?.length || 0} members`;
      default:
        return '';
    }
  };

  const getChatAvatar = () => {
    if (chat.chatType === 'INDIVIDUAL' && chat.otherUser?.imageUrl) {
      return (
        <img
          src={chat.otherUser.imageUrl}
          alt=""
          className="w-full h-full object-cover"
        />
      );
    } else if (chat.chatType === 'GROUP' && chat.group?.imageUrl) {
      return (
        <img
          src={chat.group.imageUrl}
          alt=""
          className="w-full h-full object-cover"
        />
      );
    } else {
      return (
        <span className="text-xs font-medium text-gray-600">
          {getChatTitle()[0]?.toUpperCase()}
        </span>
      );
    }
  };

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / 36e5;

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else {
      return date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  return (
    <div 
      className="w-96 h-[32rem] bg-white border border-gray-200 rounded-lg shadow-xl flex flex-col"
      style={{ 
        position: 'fixed', 
        bottom: position.y, 
        right: position.x,
        zIndex: 1000 
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="relative">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
              {getChatAvatar()}
            </div>
            {/* Online indicator for individual chats */}
            {chat.chatType === 'INDIVIDUAL' && (
              <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white ${
                isOnline ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {getChatTitle()}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {getChatSubtitle()}
            </p>
            {/* DEBUG: Show raw state values */}
            <p className="text-xs font-mono bg-yellow-100 text-black px-1 rounded">
              DEBUG: chatType={chat.chatType} | isOnline={String(isOnline)} | otherUser.isOnline={String(chat.otherUser?.isOnline)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-1">
          {chat.chatType === 'INDIVIDUAL' && (
            <>
              <button className="p-1.5 hover:bg-gray-200 rounded transition-colors">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
              </button>
              <button className="p-1.5 hover:bg-gray-200 rounded transition-colors">
                <Video className="w-3.5 h-3.5 text-gray-500" />
              </button>
            </>
          )}
          {chat.chatType === 'GROUP' && (
            <button className="p-1.5 hover:bg-gray-200 rounded transition-colors">
              <Users className="w-3.5 h-3.5 text-gray-500" />
            </button>
          )}
          <button className="p-1.5 hover:bg-gray-200 rounded transition-colors">
            <MoreVertical className="w-3.5 h-3.5 text-gray-500" />
          </button>
          <button 
            onClick={onMinimize}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5 text-gray-500" />
          </button>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-sm">No messages yet</p>
              <p className="text-xs text-gray-400 mt-1">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwnMessage = message.senderId === currentUser.id;
            const showSenderName = !isOwnMessage && chat.chatType !== 'INDIVIDUAL' && 
                                  (index === 0 || messages[index - 1].senderId !== message.senderId);
            
            return (
              <div
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex items-end space-x-2 max-w-[75%]">
                  {!isOwnMessage && chat.chatType !== 'INDIVIDUAL' && (
                    <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center mb-1">
                      {message.senderImage ? (
                        <img
                          src={message.senderImage}
                          alt=""
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <span className="text-xs text-gray-600">
                          {(message.senderName || 'U')[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                  )}
                  
                  <div>
                    {showSenderName && (
                      <p className="text-xs text-gray-500 mb-1 px-1">
                        {message.senderName || 'Unknown User'}
                      </p>
                    )}
                    <div
                      className={`px-3 py-2 rounded-lg text-sm break-words ${
                        isOwnMessage
                          ? 'bg-red-600 text-white rounded-br-sm'
                          : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isOwnMessage ? 'text-red-200' : 'text-gray-500'
                        }`}
                      >
                        {formatMessageTime(message.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="ml-2 text-xs">
                  {typingUsers.length === 1 ? 'Someone is typing...' : `${typingUsers.length} people are typing...`}
                </span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-200">
        <div className="flex items-end space-x-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,application/pdf,.doc,.docx"
            onChange={(e) => {
              // Handle file upload
              console.log('File selected:', e.target.files?.[0]);
            }}
          />
          
          <button 
            onClick={handleFileUpload}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Paperclip className="w-4 h-4 text-gray-500" />
          </button>
          
          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm resize-none min-h-[40px] max-h-[80px]"
              rows={1}
              style={{
                height: 'auto',
                minHeight: '40px'
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${Math.min(target.scrollHeight, 80)}px`;
              }}
            />
          </div>
          
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Smile className="w-4 h-4 text-gray-500" />
          </button>
          
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;