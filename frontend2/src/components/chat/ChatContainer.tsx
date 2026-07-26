import React, { useState, useEffect } from 'react';
import ModernChatSidebar from '../modern/ModernChatSidebar';
import ChatWindow from './ChatWindow';
import CreateGroupModal from './CreateGroupModal';
import socketService from '../../lib/socket';

interface ChatContainerProps {
  currentUser: any;
}

const ChatContainer: React.FC<ChatContainerProps> = ({ currentUser }) => {
  const [openChats, setOpenChats] = useState<any[]>([]);
  const [minimizedChats, setMinimizedChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // Initialize socket connection when component mounts
  useEffect(() => {
    if (currentUser) {
      socketService.connect();
    }

    return () => {
      // Don't disconnect here as other components might be using it
      // socketService.disconnect();
    };
  }, [currentUser]);

  // Update online status in open chats when it changes
  useEffect(() => {
    const handleOnlineUsersUpdate = (onlineUsers: { [userId: string]: { isOnline: boolean; userType: string } }) => {
      setOpenChats(prevChats =>
        prevChats.map(chat => {
          if (chat.chatType === 'INDIVIDUAL' && chat.otherUser?.id) {
            const userStatus = onlineUsers[chat.otherUser.id];
            return {
              ...chat,
              otherUser: {
                ...chat.otherUser,
                isOnline: userStatus?.isOnline || false
              }
            };
          }
          return chat;
        })
      );
    };

    socketService.on('onlineUsersUpdate', handleOnlineUsersUpdate);

    return () => {
      socketService.off('onlineUsersUpdate', handleOnlineUsersUpdate);
    };
  }, []);

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
    
    // Check if chat is already open
    const existingChatIndex = openChats.findIndex(c => c.id === chat.id);
    
    if (existingChatIndex === -1) {
      // Add new chat window (limit to 3 open chats)
      setOpenChats(prev => {
        const newChats = [...prev, chat];
        return newChats.slice(-3); // Keep only the last 3 chats
      });
    }
    
    // Remove from minimized if it was there
    setMinimizedChats(prev => prev.filter(c => c.id !== chat.id));
  };

  const handleCloseChat = (chatId: string) => {
    setOpenChats(prev => prev.filter(c => c.id !== chatId));
    setMinimizedChats(prev => prev.filter(c => c.id !== chatId));
    
    if (selectedChat?.id === chatId) {
      setSelectedChat(null);
    }
  };

  const handleMinimizeChat = (chat: any) => {
    setOpenChats(prev => prev.filter(c => c.id !== chat.id));
    setMinimizedChats(prev => {
      const exists = prev.find(c => c.id === chat.id);
      return exists ? prev : [...prev, chat];
    });
  };

  const handleRestoreChat = (chat: any) => {
    setMinimizedChats(prev => prev.filter(c => c.id !== chat.id));
    setOpenChats(prev => {
      const exists = prev.find(c => c.id === chat.id);
      return exists ? prev : [...prev, chat];
    });
  };

  const calculateWindowPosition = (index: number) => {
    const windowWidth = 340; // Chat window width + margin
    const baseRightOffset = 420; // Offset from main chat sidebar (increased for wider sidebar)
    
    return {
      x: baseRightOffset + (index * windowWidth),
      y: 20
    };
  };

  return (
    <>
      {/* Main chat sidebar - always visible */}
      <div className="fixed top-16 right-0 w-96 h-[calc(100vh-4rem)] bg-white border-l border-gray-200 shadow-xl z-40 flex flex-col">
        <ModernChatSidebar
          currentUser={currentUser}
          onChatSelect={handleChatSelect}
          selectedChat={selectedChat}
          onCreateGroup={() => setShowCreateGroup(true)}
        />
      </div>

      {/* Chat windows */}
      {openChats.map((chat, index) => (
        <ChatWindow
          key={chat.id}
          chat={chat}
          currentUser={currentUser}
          onClose={() => handleCloseChat(chat.id)}
          onMinimize={() => handleMinimizeChat(chat)}
          position={calculateWindowPosition(index)}
        />
      ))}

      {/* Minimized chats bar */}
      {minimizedChats.length > 0 && (
        <div className="fixed bottom-0 right-96 flex space-x-2 z-30">
          {minimizedChats.map(chat => {
            const chatTitle = chat.chatType === 'INDIVIDUAL' 
              ? (chat.otherUser?.fullName || chat.otherUser?.companyName)
              : chat.chatType === 'PROJECT'
              ? chat.project?.topic
              : chat.group?.name;

            return (
              <button
                key={chat.id}
                onClick={() => handleRestoreChat(chat)}
                className="w-48 bg-gray-800 text-white px-3 py-2 rounded-t-lg text-sm truncate hover:bg-gray-700 transition-colors"
                title={`Restore chat with ${chatTitle}`}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-gray-600 rounded-full flex items-center justify-center">
                    <span className="text-xs">
                      {chatTitle?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  <span className="truncate">{chatTitle}</span>
                  {chat.unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-1 min-w-[16px] text-center">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      {showCreateGroup && (
        <CreateGroupModal
          currentUser={currentUser}
          onClose={() => setShowCreateGroup(false)}
          onGroupCreated={(group) => {
            setShowCreateGroup(false);
            // Optionally auto-open the new group chat
            handleChatSelect(group.chatRoom);
          }}
        />
      )}
    </>
  );
};

export default ChatContainer;