import React, { useState, useEffect } from 'react';
import ModernChatSidebar from './ModernChatSidebar';
import ModernChatWindow from './ModernChatWindow';
import ModernCreateGroupModal from './ModernCreateGroupModal';
import socketService from '../../lib/socket';
import { API_URL } from '../../constants';

interface ModernChatContainerProps {
  currentUser: any;
  isSidebarMinimized?: boolean;
  onSidebarMinimizedChange?: (minimized: boolean) => void;
  embedded?: boolean;
}

const ModernChatContainer: React.FC<ModernChatContainerProps> = ({
  currentUser,
  isSidebarMinimized: isSidebarMinimizedProp,
  onSidebarMinimizedChange,
  embedded = false,
}) => {
  const [openChats, setOpenChats] = useState<any[]>([]);
  const [minimizedChats, setMinimizedChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [localSidebarMinimized, setLocalSidebarMinimized] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);

  const isSidebarMinimized = isSidebarMinimizedProp ?? localSidebarMinimized;
  const setIsSidebarMinimized = (val: boolean) => {
    setLocalSidebarMinimized(val);
    onSidebarMinimizedChange?.(val);
    if (!val) setTotalUnread(0);
  };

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

  // NET-26: Listen for open-direct-chat events from NetworkSection
  useEffect(() => {
    const handleOpenDirectChat = async (event: Event) => {
      const { userId, userType, userName, userAvatar } = (event as CustomEvent).detail;
      if (!userId || !currentUser) return;
      try {
        const token = localStorage.getItem('token');
        const myId = localStorage.getItem('userId');
        const myType = localStorage.getItem('userRole')?.toUpperCase();
        const response = await fetch(`${API_URL}/chat/rooms`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ otherUserId: userId, otherUserType: userType?.toUpperCase(), userId: myId, userType: myType })
        });
        if (response.ok) {
          const room = await response.json();
          handleChatSelect({
            id: room.id || room.chatRoomId,
            chatType: 'INDIVIDUAL',
            otherUser: { id: userId, fullName: userName, avatar: userAvatar, type: userType }
          });
        }
      } catch (error) {
        console.error('Failed to open direct chat:', error);
      }
    };

    window.addEventListener('open-direct-chat', handleOpenDirectChat);
    return () => window.removeEventListener('open-direct-chat', handleOpenDirectChat);
  }, [currentUser]);

  // Track unread count for the collapsed pill
  useEffect(() => {
    const handleNewMessage = (messageData: any) => {
      if (isSidebarMinimized && messageData.senderId !== currentUser?.id) {
        setTotalUnread(prev => prev + 1);
      }
    };
    socketService.on('newMessage', handleNewMessage);
    return () => socketService.off('newMessage', handleNewMessage);
  }, [isSidebarMinimized, currentUser?.id]);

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

    // Check if chat is already open (by id or by same other user for individual chats)
    const existingChat = openChats.find(c =>
      c.id === chat.id ||
      (chat.chatType === 'INDIVIDUAL' && c.chatType === 'INDIVIDUAL' &&
       c.otherUser?.id && chat.otherUser?.id && c.otherUser.id === chat.otherUser.id)
    );

    if (!existingChat) {
      // Add new chat window (limit to 3 open chats)
      setOpenChats(prev => {
        const newChats = [...prev, chat];
        return newChats.slice(-3); // Keep only the last 3 chats
      });
    }

    // Remove from minimized if it was there (check both id and otherUser match)
    setMinimizedChats(prev => prev.filter(c =>
      c.id !== chat.id &&
      !(chat.chatType === 'INDIVIDUAL' && c.chatType === 'INDIVIDUAL' &&
        c.otherUser?.id && chat.otherUser?.id && c.otherUser.id === chat.otherUser.id)
    ));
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

  const calculateWindowPosition = (index: number, minimized: boolean = false) => {
    // embedded sidebar: 288px (w-72) + 16px (p-4 right padding) + 12px (gap) = 316px
    // collapsed sidebar: 48px (w-12) + 16px + 12px = 76px
    const sidebarWidth = minimized ? 80 : 320;
    const windowWidth = 340;
    return { x: sidebarWidth + 16 + (index * windowWidth) };
  };

  if (!currentUser) return null;

  // Shared sidebar panel (used in both embedded and fixed modes)
  const sidebarPanel = (
    <div
      className={embedded
        ? 'w-[317px] flex-shrink-0 h-full rounded-3xl overflow-hidden flex flex-col shadow-2xl shadow-black/30'
        : 'fixed top-0 right-0 w-[352px] h-screen shadow-2xl z-40 flex flex-col'
      }
      style={{ background: '#ffffff' }}
    >
      {/* Messages header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-orange-100 flex-shrink-0" style={{ background: '#FFF3E8' }}>
        <h2 className="font-cal tracking-tight text-[1.25rem]" style={{ color: '#1C3D3D' }}>Messages</h2>
        <button
          onClick={() => setIsSidebarMinimized(true)}
          className="p-2 rounded-lg transition-colors"
          style={{ color: '#1C3D3D99' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#1C3D3D')}
          onMouseLeave={e => (e.currentTarget.style.color = '#1C3D3D99')}
          title="Collapse Messages"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-[1.1rem] w-[1.1rem]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Chat sidebar content */}
      <div className="flex-1 overflow-hidden">
        <ModernChatSidebar
          currentUser={currentUser}
          onChatSelect={handleChatSelect}
          selectedChat={selectedChat}
          onCreateGroup={() => setShowCreateGroup(true)}
          openChatIds={openChats.map(c => c.id)}
          refreshTrigger={refreshTrigger}
        />
      </div>
    </div>
  );

  // Collapsed floating pill — shown for both embedded and fixed modes
  const userAvatar = currentUser?.avatar || currentUser?.photoUrl || currentUser?.imageUrl || currentUser?.profileImageUrl || null;
  const userInitial = (currentUser?.fullName || currentUser?.companyName || currentUser?.name || '?')[0]?.toUpperCase();

  const collapsedButton = (
    <>
      {/* Zero-width placeholder keeps the flex row layout intact when embedded */}
      {embedded && <div className="flex-shrink-0 w-0" />}

      {/* Floating pill */}
      <div className="fixed bottom-6 right-12 z-50">
        <button
          onClick={() => setIsSidebarMinimized(false)}
          className="flex items-center gap-3 pl-3 pr-5 py-2 rounded-2xl shadow-2xl transition-all hover:brightness-110 active:scale-[0.98]"
          style={{ background: '#0D2020', color: 'white' }}
          title="Open Messaging"
        >
          {/* Avatar with online dot */}
          <div className="relative flex-shrink-0">
            <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F5A623, #e8941a)' }}>
              {userAvatar
                ? <img src={userAvatar} alt="" className="w-full h-full object-cover" />
                : <span className="font-bold text-[0.95rem] text-white">{userInitial}</span>
              }
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2" style={{ borderColor: '#0D2020' }} />
          </div>

          {/* Label */}
          <span className="font-semibold text-[0.95rem] text-white">Messaging</span>

          {/* Unread badge */}
          {totalUnread > 0 && (
            <span className="bg-red-500 text-white text-[0.72rem] font-bold px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center leading-none">
              {totalUnread > 9 ? '9+' : totalUnread}
            </span>
          )}

          {/* Expand arrow */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Sidebar panel or collapsed button */}
      {isSidebarMinimized ? collapsedButton : sidebarPanel}

      {/* Chat windows */}
      {openChats.map((chat, index) => (
        <ModernChatWindow
          key={chat.id}
          chat={chat}
          currentUser={currentUser}
          onClose={() => handleCloseChat(chat.id)}
          onMinimize={() => handleMinimizeChat(chat)}
          position={calculateWindowPosition(index, isSidebarMinimized)}
          onGroupAction={() => setRefreshTrigger(prev => prev + 1)}
        />
      ))}

      {/* Minimized chats bar */}
      {minimizedChats.length > 0 && (
        <div className="fixed bottom-0 flex space-x-2 z-30" style={{ right: isSidebarMinimized ? '80px' : '336px' }}>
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
                className="w-48 bg-gradient-to-r from-amber-500 to-amber-600 text-white px-3 py-2 rounded-t-lg text-sm truncate hover:from-amber-600 hover:to-amber-700 transition-all"
                title={`Restore chat with ${chatTitle}`}
              >
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-amber-500/60 rounded-full flex items-center justify-center">
                    <span className="text-xs">
                      {chatTitle?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  <span className="truncate">{chatTitle}</span>
                  {chat.unreadCount > 0 && (
                    <span className="bg-white text-amber-600 text-xs rounded-full px-1 min-w-[16px] text-center font-medium">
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
        <ModernCreateGroupModal
          currentUser={currentUser}
          onClose={() => setShowCreateGroup(false)}
          onGroupCreated={(data: any) => {
            setShowCreateGroup(false);
            // Auto-open the new group chat with enriched data
            const enrichedChat = {
              ...data.chatRoom,
              chatType: 'GROUP',
              group: data.group,
              participants: data.participants || [],
              unreadCount: 0
            };
            handleChatSelect(enrichedChat);
            // Trigger sidebar refresh so group appears in the list
            setRefreshTrigger(prev => prev + 1);
          }}
        />
      )}
    </>
  );
};

export default ModernChatContainer;
