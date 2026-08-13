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
  /** Lifts the unread total so the header can render the badge. */
  onUnreadChange?: (count: number) => void;
}

const ModernChatContainer: React.FC<ModernChatContainerProps> = ({
  currentUser,
  isSidebarMinimized: isSidebarMinimizedProp,
  onSidebarMinimizedChange,
  embedded = false,
  onUnreadChange,
}) => {
  const [openChats, setOpenChats] = useState<any[]>([]);
  const [minimizedChats, setMinimizedChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [localSidebarMinimized, setLocalSidebarMinimized] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);

  const isSidebarMinimized = isSidebarMinimizedProp ?? localSidebarMinimized;

  // Keep the header's badge in sync with the unread total.
  useEffect(() => {
    onUnreadChange?.(totalUnread);
  }, [totalUnread, onUnreadChange]);

  // Seed from the server. The counter only ever incremented from live socket
  // events, so anything that arrived while the tab was closed, reloading, or
  // before the socket connected was invisible — the badge sat at zero.
  useEffect(() => {
    if (!currentUser?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/chat/messages/unread/${currentUser.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok || cancelled) return;
        const { unreadCount } = await res.json();
        setTotalUnread(unreadCount || 0);
      } catch {
        // Leave the badge at its current value if this fails.
      }
    })();
    return () => { cancelled = true; };
  }, [currentUser?.id]);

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

  // Track unread count for the header badge. No longer gated on the panel
  // being collapsed: with it open on one chat, a message for a different
  // chat still needs to register.
  useEffect(() => {
    const handleNewMessage = (messageData: any) => {
      if (messageData.senderId !== currentUser?.id) {
        setTotalUnread(prev => prev + 1);
      }
    };
    socketService.on('newMessage', handleNewMessage);
    return () => socketService.off('newMessage', handleNewMessage);
  }, [currentUser?.id]);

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
        // Hidden below xl: as a third column it left no usable width for the
        // feed. Messages stay reachable from the nav on smaller screens.
        ? 'hidden xl:flex w-[317px] flex-shrink-0 h-full rounded-3xl overflow-hidden flex-col shadow-2xl shadow-black/30 bg-white'
        : 'fixed top-0 right-0 w-full max-w-[352px] h-screen shadow-2xl z-40 flex flex-col bg-white'
      }
    >
      {/* Messages header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-mustard-100 flex-shrink-0 bg-mustard-50">
        <h2 className="font-display tracking-tight text-2xl text-navy-800">Messages</h2>
        <button
          onClick={() => setIsSidebarMinimized(true)}
          className="p-2 rounded-lg transition-colors"
          style={{ color: '#1C3D3D99' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#0D2340')}
          onMouseLeave={e => (e.currentTarget.style.color = '#1C3D3D99')}
          title="Collapse Messages"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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

  // Collapsed state renders no affordance of its own. The header's Messages
  // icon is the single entry point now — a floating pill plus a header icon
  // would be two controls for one feature.
  const collapsedButton = (
    <>
      {/* Zero-width placeholder keeps the flex row layout intact when embedded */}
      {embedded && <div className="flex-shrink-0 w-0" />}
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
                    <span className="bg-white text-amber-600 text-xs rounded-full px-1 min-w-4 text-center font-medium">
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
