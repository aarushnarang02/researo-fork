import { useState, useEffect, useCallback } from 'react';
import { API_URL } from '../../constants';

interface ChatHookOptions {
  userId: string;
  userType: string;
}

export const useChat = ({ userId, userType }: ChatHookOptions) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isConnected, setIsConnected] = useState(false);

  // Fetch unread message count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/chat/messages/unread/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [userId]);

  // Initialize chat system
  useEffect(() => {
    if (userId && userType) {
      fetchUnreadCount();
      
      // Set up polling for unread count (in a real app, you'd use WebSocket)
      const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [userId, userType, fetchUnreadCount]);

  // Create or get individual chat room
  const createIndividualChat = async (otherUserId: string, otherUserType: string) => {
    try {
      const response = await fetch(`${API_URL}/chat/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userOneId: userId,
          userOneType: userType,
          userTwoId: otherUserId,
          userTwoType: otherUserType,
        }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to create individual chat:', error);
    }
    return null;
  };

  // Create project chat room
  const createProjectChat = async (projectId: string) => {
    try {
      const response = await fetch(`${API_URL}/chat/rooms/project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          createdById: userId,
          createdByType: userType,
        }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to create project chat:', error);
    }
    return null;
  };

  // Send message
  const sendMessage = async (chatRoomId: string, content: string, fileUrl?: string) => {
    try {
      const response = await fetch(`${API_URL}/chat/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatRoomId,
          content,
          senderId: userId,
          senderType: userType,
          fileUrl,
        }),
      });

      if (response.ok) {
        const message = await response.json();
        // Update unread count
        fetchUnreadCount();
        return message;
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
    return null;
  };

  // Mark messages as read
  const markMessagesAsRead = async (chatRoomId: string) => {
    try {
      const response = await fetch(`${API_URL}/chat/messages/read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatRoomId,
          userId,
        }),
      });

      if (response.ok) {
        // Update unread count
        fetchUnreadCount();
        return true;
      }
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
    return false;
  };

  return {
    unreadCount,
    onlineUsers,
    isConnected,
    createIndividualChat,
    createProjectChat,
    sendMessage,
    markMessagesAsRead,
    refreshUnreadCount: fetchUnreadCount,
  };
};

export default useChat;