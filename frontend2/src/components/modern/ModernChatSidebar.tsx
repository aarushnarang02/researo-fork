import React, { useState, useEffect } from 'react';
import { Users, MessageCircle, Briefcase, Plus, Search, ChevronDown } from 'lucide-react';
import { API_URL } from '../../constants';
import socketService from '../../lib/socket';

interface ModernChatSidebarProps {
  currentUser: any;
  onChatSelect: (chat: any) => void;
  selectedChat: any;
  onCreateGroup: () => void;
  openChatIds?: string[];
  refreshTrigger?: number;
}

interface ChatData {
  individual: any[];
  projects: any[];
  groups: any[];
}

const ModernChatSidebar: React.FC<ModernChatSidebarProps> = ({
  currentUser,
  onChatSelect,
  selectedChat,
  onCreateGroup,
  openChatIds = [],
  refreshTrigger = 0
}) => {
  const [chatData, setChatData] = useState<ChatData>({ individual: [], projects: [], groups: [] });
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<{[userId: string]: {isOnline: boolean; userType: string}}>(socketService.getOnlineUsers());
  const [activeTab, setActiveTab] = useState<'individual' | 'projects' | 'groups'>('individual');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Fetch data when user changes or refresh is triggered (e.g. after group creation)
  useEffect(() => {
    if (currentUser?.id) {
      fetchChats();
      fetchAvailableUsers();
    }
  }, [currentUser, refreshTrigger]);

  // Socket listeners — separate effect so openChatIds changes don't re-fetch data
  useEffect(() => {
    if (!currentUser?.id) return;

    // Setup socket listeners for real-time online status
    const handleOnlineUsersUpdate = (users: {[userId: string]: {isOnline: boolean; userType: string}}) => {
      setOnlineUsers(users);
      setAvailableUsers(prevUsers =>
        prevUsers.map(user => ({
          ...user,
          isOnline: users[user.id]?.isOnline || false
        }))
      );
    };

    // Listen for new messages to update unread counts in real-time
    const handleNewMessage = (messageData: any) => {
      if (messageData.senderId === currentUser.id) return; // Skip own messages

      setChatData(prev => {
        // Move the conversation to the front and bump its unread count, so
        // new activity surfaces immediately instead of waiting for a refetch.
        // Hoisting runs even when the chat window is open — the ordering
        // should still be right underneath it.
        const hoist = (chats: any[]) => {
          const i = chats.findIndex(c => c.id === messageData.chatRoomId);
          if (i === -1) return chats;
          const isOpen = openChatIds.includes(messageData.chatRoomId);
          const updated = {
            ...chats[i],
            unreadCount: isOpen ? chats[i].unreadCount : (chats[i].unreadCount || 0) + 1,
            updatedAt: messageData.createdAt || new Date().toISOString()
          };
          return [updated, ...chats.slice(0, i), ...chats.slice(i + 1)];
        };
        return {
          individual: hoist(prev.individual),
          projects: hoist(prev.projects),
          groups: hoist(prev.groups)
        };
      });
    };

    socketService.on('onlineUsersUpdate', handleOnlineUsersUpdate);
    socketService.on('newMessage', handleNewMessage);

    return () => {
      socketService.off('onlineUsersUpdate', handleOnlineUsersUpdate);
      socketService.off('newMessage', handleNewMessage);
    };
  }, [currentUser, openChatIds]);

  const fetchChats = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_URL}/chat/rooms/${currentUser.id}?userType=${currentUser.role}`
      );
      if (response.ok) {
        const data = await response.json();
        setChatData(data);
      }
    } catch (error) {
      console.error('Failed to fetch chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      // Fetch connections for chat instead of just any available users
      const response = await fetch(`${API_URL}/connections/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();

        // Ensure we have an array to work with
        let connections = [];
        if (Array.isArray(data)) {
          connections = data;
        } else if (data && data.connections && typeof data.connections === 'object') {
          // Handle grouped connections structure
          if (data.connections.students || data.connections.professors || data.connections.businesses) {
            connections = [
              ...(data.connections.students || []),
              ...(data.connections.professors || []),
              ...(data.connections.businesses || [])
            ];
          } else {
            // Single connection object
            connections = [data.connections];
          }
        } else if (Array.isArray(data.connections)) {
          connections = data.connections;
        } else if (Array.isArray(data.data)) {
          connections = data.data;
        } else {
          connections = [];
        }

        // Convert connections to the format expected by chat
        const users = connections.map((connection: any) => ({
          ...connection,
          role: connection.type, // Map type to role for consistency
          isOnline: onlineUsers[connection.id]?.isOnline || false
        }));
        setAvailableUsers(users);
      }
    } catch (error) {
      console.error('Failed to fetch available users:', error);
    }
  };

  const handleChatClick = async (chat: any) => {
    // For group and project chats, just select them directly
    if (chat.chatType === 'GROUP' || chat.chatType === 'PROJECT') {
      // Reset unread count
      const tabKey = chat.chatType === 'GROUP' ? 'groups' : 'projects';
      setChatData(prev => ({
        ...prev,
        [tabKey]: prev[tabKey as keyof ChatData].map((c: any) =>
          c.id === chat.id ? { ...c, unreadCount: 0 } : c
        )
      }));
      onChatSelect(chat);
      return;
    }

    // Reset unread count for individual chats
    setChatData(prev => ({
      ...prev,
      individual: prev.individual.map(c =>
        c.id === chat.id ? { ...c, unreadCount: 0 } : c
      )
    }));

    try {
      // First try to get existing chat room
      const checkResponse = await fetch(
        `${API_URL}/chat/rooms/${currentUser.id}?userType=${currentUser.role}`
      );

      if (checkResponse.ok) {
        const existingChats = await checkResponse.json();
        const existingChat = existingChats.individual?.find((c: any) =>
          c.otherUser?.id === chat.otherUser.id
        );

        if (existingChat) {
          // Enrich existing chat with online status from the clicked chat
          const enrichedChat = {
            ...existingChat,
            chatType: 'INDIVIDUAL',
            otherUser: {
              ...existingChat.otherUser,
              isOnline: chat.otherUser?.isOnline || onlineUsers[chat.otherUser.id]?.isOnline || false
            }
          };

          onChatSelect(enrichedChat);
          return;
        }
      }

      // Create new chat room if none exists
      const response = await fetch(`${API_URL}/chat/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userOneId: currentUser.id,
          userOneType: currentUser.role,
          userTwoId: chat.otherUser.id,
          userTwoType: chat.otherUser.role
        })
      });

      if (response.ok) {
        const newChatRoom = await response.json();
        // Refresh the chats to include the new chat room
        fetchChats();
        // Select the newly created chat
        onChatSelect({
          ...newChatRoom,
          chatType: 'INDIVIDUAL',
          otherUser: {
            ...chat.otherUser,
            fullName: chat.otherUser.name,
            companyName: chat.otherUser.role === 'business' ? chat.otherUser.name : undefined
          },
          unreadCount: 0,
          lastMessage: null
        });
      }
    } catch (error) {
      console.error('Failed to create chat room:', error);
    }
  };

  const getCategorizedUsers = () => {
    if (activeTab !== 'individual') return null;

    // Track user IDs we've already added to avoid duplicates
    const seenUserIds = new Set<string>();

    // First, include existing individual chat rooms (so users can see messages)
    const existingChats = chatData.individual.map(chat => {
      const otherUserId = chat.otherUser?.id;
      if (otherUserId) seenUserIds.add(otherUserId);
      const isOnline = onlineUsers[otherUserId]?.isOnline || chat.otherUser?.isOnline || false;
      return {
        ...chat,
        chatType: 'INDIVIDUAL',
        otherUser: {
          ...chat.otherUser,
          name: chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName,
          avatar: chat.otherUser?.avatar || chat.otherUser?.imageUrl || chat.otherUser?.photoUrl || chat.otherUser?.profileImageUrl,
          role: chat.otherUser?.role || chat.otherUser?.type || chat.otherUserType,
          isOnline
        }
      };
    });

    // Then add connected users who don't have an existing chat room yet
    const connectionChats = availableUsers
      .filter(user => !seenUserIds.has(user.id))
      .map(user => {
        const isOnline = onlineUsers[user.id]?.isOnline || user.isOnline || false;
        return {
          id: `user-${user.id}`,
          chatType: 'INDIVIDUAL',
          isNewChat: true,
          otherUser: {
            ...user,
            isOnline: isOnline
          },
          unreadCount: 0,
          lastMessage: null
        };
      });

    const allItems = [...existingChats, ...connectionChats];

    // Filter by search query if present
    const filteredItems = searchQuery
      ? allItems.filter((item: any) => {
          const user = item.otherUser;
          return (
            user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        })
      : allItems;

    // Sort: online users first, then offline
    const sortByOnline = (a: any, b: any) => {
      const aOnline = a.otherUser?.isOnline ? 1 : 0;
      const bOnline = b.otherUser?.isOnline ? 1 : 0;
      return bOnline - aOnline;
    };

    // Group by role and sort online first
    const students = filteredItems
      .filter(item => item.otherUser?.role === 'student')
      .sort(sortByOnline);
    const professors = filteredItems
      .filter(item => item.otherUser?.role === 'professor')
      .sort(sortByOnline);
    const businesses = filteredItems
      .filter(item => item.otherUser?.role === 'business')
      .sort(sortByOnline);

    return { students, professors, businesses };
  };

  const getUnreadCountForTab = (tabName: keyof ChatData) => {
    return chatData[tabName].reduce((acc, chat) => acc + chat.unreadCount, 0);
  };

  const renderChatItem = (chat: any) => {
    const isSelected = selectedChat?.id === chat.id;

    return (
      <div
        key={chat.id}
        onClick={() => handleChatClick(chat)}
        className={`px-3 py-3 mx-2 my-1 cursor-pointer rounded-xl transition-all ${
          isSelected
            ? 'bg-amber-500/20 border border-amber-500/30'
            : 'hover:bg-gray-50 border border-transparent'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div className="relative flex-shrink-0">
            {activeTab === 'individual' ? (
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden ring-1 ring-gray-200">
                {(chat.otherUser?.avatar || chat.otherUser?.imageUrl || chat.otherUser?.photoUrl || chat.otherUser?.profileImageUrl) ? (
                  <img
                    src={chat.otherUser.avatar || chat.otherUser.imageUrl || chat.otherUser.photoUrl || chat.otherUser.profileImageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-semibold text-gray-600">
                    {(chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName)?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
            ) : (
              <div className="w-12 h-12 bg-white/15 rounded-full flex items-center justify-center ring-1 ring-white/10">
                {activeTab === 'projects' ? (
                  <Briefcase className="w-6 h-6 text-amber-400" />
                ) : chat.group?.imageUrl ? (
                  <img src={chat.group.imageUrl} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <Users className="w-6 h-6 text-amber-400" />
                )}
              </div>
            )}

            {activeTab === 'individual' && (
              <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                chat.otherUser?.isOnline ? 'bg-green-400' : 'bg-gray-300'
              }`} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-lg font-medium text-gray-900 truncate">
                {activeTab === 'individual'
                  ? (chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName)
                  : activeTab === 'projects'
                  ? chat.project?.topic
                  : chat.group?.name
                }
              </p>
              {chat.unreadCount > 0 && (
                <span className="bg-amber-500 text-white text-xs rounded-full px-2 py-0.5 min-w-5 text-center font-medium">
                  {chat.unreadCount}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between mt-1">
              <p className="text-sm text-gray-500 truncate">
                {activeTab === 'individual' && (
                  <>
                    {chat.otherUser?.role && (
                      <span className="capitalize text-gray-400">{chat.otherUser.role}</span>
                    )}
                    {chat.otherUser?.role && <span className="mx-1 text-gray-300">·</span>}
                    <span className={chat.otherUser?.isOnline ? 'text-green-500' : 'text-gray-400'}>
                      {chat.otherUser?.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </>
                )}
                {(activeTab === 'groups' || activeTab === 'projects') && chat.participants && (
                  <span className="text-gray-500">{chat.participants.length} members</span>
                )}
                {(activeTab === 'groups' || activeTab === 'projects') && chat.participants && chat.lastMessage && (
                  <span className="mx-1 text-gray-300">·</span>
                )}
                {chat.lastMessage && activeTab !== 'individual' && (
                  <span className="text-gray-500 truncate">{chat.lastMessage.content || 'File'}</span>
                )}
              </p>
              {chat.lastMessage && (
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const filteredChats = () => {
    if (activeTab === 'individual') {
      return [];
    } else {
      const chats = chatData[activeTab] || [];
      if (!searchQuery) return chats;

      return chats.filter((chat: any) => {
        switch (activeTab) {
          case 'projects':
            return chat.project?.topic?.toLowerCase().includes(searchQuery.toLowerCase());
          case 'groups':
            return chat.group?.name?.toLowerCase().includes(searchQuery.toLowerCase());
          default:
            return false;
        }
      });
    }
  };

  return (
    <div className="flex flex-col h-full text-gray-900">
      {/* Tab bar */}
      <div className="border-b border-gray-200 px-3 pt-3 pb-2">
        <div className="flex gap-1.5 mb-3">
          {(['individual', 'projects', 'groups'] as const).map((tab) => {
            const icons = { individual: Users, projects: Briefcase, groups: MessageCircle };
            const labels = { individual: 'Users', projects: 'Projects', groups: 'Groups' };
            const Icon = icons[tab];
            const unread = getUnreadCountForTab(tab);
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-lg font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  activeTab === tab
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4 stroke-[2.5]" />
                <span>{labels[tab]}</span>
                {unread > 0 && (
                  <span className="bg-gray-200 text-gray-600 text-xs rounded-full px-1.5 min-w-4 text-center leading-5">
                    {unread}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 text-base text-gray-900 placeholder-gray-400"
          />
        </div>

        {/* Create Group Button */}
        {activeTab === 'groups' && (
          <button
            onClick={onCreateGroup}
            className="w-full mt-2.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition-all text-base font-medium flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Group
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,0,0,0.1) transparent' }}>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
          </div>
        ) : activeTab === 'individual' ? (
          (() => {
            const categorizedUsers = getCategorizedUsers();
            
            if (!categorizedUsers || 
                (categorizedUsers.students.length === 0 && 
                 categorizedUsers.professors.length === 0 && 
                 categorizedUsers.businesses.length === 0)) {
              return (
                <div className="flex flex-col items-center justify-center h-32 text-gray-400 text-center p-6">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg">No connections yet</p>
                  <p className="text-sm mt-1 text-gray-400">Connect with others to chat</p>
                </div>
              );
            }
            
            const toggleCategory = (key: string) => {
              setCollapsedCategories(prev => ({ ...prev, [key]: !prev[key] }));
            };

            const renderCategory = (label: string, key: string, items: any[]) => {
              if (items.length === 0) return null;
              const onlineCount = items.filter(i => i.otherUser?.isOnline).length;
              const isCollapsed = collapsedCategories[key];

              return (
                <div key={key}>
                  <button
                    onClick={() => toggleCategory(key)}
                    className="w-full px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center justify-between hover:text-gray-600 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span>{label}</span>
                      <span className="text-gray-400 font-normal normal-case tracking-normal">({items.length})</span>
                      {onlineCount > 0 && (
                        <span className="flex items-center gap-1 text-green-400 normal-case tracking-normal font-normal">
                          <span className="w-2 h-2 bg-green-400 rounded-full" />
                          <span>{onlineCount}</span>
                        </span>
                      )}
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                  </button>
                  {!isCollapsed && items.map(renderChatItem)}
                </div>
              );
            };

            return (
              <div>
                {renderCategory('Students', 'students', categorizedUsers.students)}
                {renderCategory('Faculty', 'professors', categorizedUsers.professors)}
                {renderCategory('Businesses', 'businesses', categorizedUsers.businesses)}
              </div>
            );
          })()
        ) : filteredChats().length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-400 text-center p-6">
            {activeTab === 'projects' ? (
              <>
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg">No project chats yet</p>
                <p className="text-sm mt-1 text-gray-400">Join projects to start chatting</p>
              </>
            ) : (
              <>
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-lg">No group chats yet</p>
                <p className="text-sm mt-1 text-gray-400">Create a group to get started</p>
              </>
            )}
          </div>
        ) : (
          <div>
            {filteredChats().map(renderChatItem)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModernChatSidebar;
