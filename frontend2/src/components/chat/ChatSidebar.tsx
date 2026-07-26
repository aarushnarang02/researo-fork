import React, { useState, useEffect } from 'react';
import { Users, MessageCircle, Briefcase, Plus, Search, Settings } from 'lucide-react';
import { API_URL } from '../../constants';
import socketService from '../../lib/socket';

interface ChatSidebarProps {
  currentUser: any;
  onChatSelect: (chat: any) => void;
  selectedChat: any;
}

interface ChatData {
  individual: any[];
  projects: any[];
  groups: any[];
}

interface AvailableUsersData {
  users: any[];
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ currentUser, onChatSelect, selectedChat }) => {
  const [chatData, setChatData] = useState<ChatData>({ individual: [], projects: [], groups: [] });
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<{[userId: string]: {isOnline: boolean; userType: string}}>({});
  const [activeTab, setActiveTab] = useState<'individual' | 'projects' | 'groups'>('individual');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  useEffect(() => {
    if (currentUser?.id) {
      fetchChats();
      fetchAvailableUsers();
      
      // Setup socket listeners for real-time online status
      const handleOnlineUsersUpdate = (users: {[userId: string]: {isOnline: boolean; userType: string}}) => {
        console.log('🔄 ChatSidebar: Online users update received:', users);
        setOnlineUsers(users);
        // Update available users with new online status
        setAvailableUsers(prevUsers => 
          prevUsers.map(user => ({
            ...user,
            isOnline: users[user.id]?.isOnline || false
          }))
        );
      };

      socketService.on('onlineUsersUpdate', handleOnlineUsersUpdate);

      return () => {
        socketService.off('onlineUsersUpdate', handleOnlineUsersUpdate);
      };
    }
  }, [currentUser]);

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
      const response = await fetch(
        `${API_URL}/chat/users/${currentUser.id}/available?userType=${currentUser.role}`
      );
      if (response.ok) {
        const users = await response.json();
        setAvailableUsers(users);
      }
    } catch (error) {
      console.error('Failed to fetch available users:', error);
    }
  };

  const handleChatClick = async (chat: any) => {
    // Check if this user already has a chat room in the database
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
          // Use existing chat
          onChatSelect(existingChat);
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
            // Ensure all required fields are present for display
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

  const filteredChats = () => {
    if (activeTab === 'individual') {
      // For individual chats, primarily show available users (connections)
      // Only show existing chats if they have recent messages or unread messages
      const existingChats = chatData.individual || [];
      const activeExistingChats = existingChats.filter(chat => 
        chat.unreadCount > 0 || 
        chat.lastMessage || 
        (chat.messages && chat.messages.length > 0)
      );
      
      // Get IDs of users we already have active chats with
      const activeChatUserIds = activeExistingChats.map(chat => chat.otherUser?.id);
      
      // Show available users (connections) who don't have active chats
      const newUsers = availableUsers.filter(user => !activeChatUserIds.includes(user.id));
      
      // Convert available users to chat format
      const userChats = newUsers.map(user => ({
        id: `new-${user.id}`,
        isNewChat: true,
        otherUser: user,
        unreadCount: 0,
        lastMessage: null
      }));
      
      // Combine active existing chats with available users
      const allItems = [...activeExistingChats, ...userChats];
      
      if (!searchQuery) return allItems;
      
      return allItems.filter((item: any) => {
        const user = item.otherUser;
        return (
          user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    } else {
      // Original logic for projects and groups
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

  const getCategorizedUsers = () => {
    if (activeTab !== 'individual') return null;
    
    // Show ALL available users (connections), don't filter out those with existing chats
    // The existing chat logic was causing users to disappear after messaging
    
    // Convert available users to chat format, updating with real-time online status
    const userChats = availableUsers.map(user => ({
      id: `user-${user.id}`, // Use a consistent ID format
      isNewChat: false, // We'll determine this when clicking
      otherUser: {
        ...user,
        isOnline: onlineUsers[user.id]?.isOnline || user.isOnline || false
      },
      unreadCount: 0, // TODO: Get real unread count
      lastMessage: null
    }));
    
    // Filter by search query if present
    const filteredItems = searchQuery 
      ? userChats.filter((item: any) => {
          const user = item.otherUser;
          return (
            user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        })
      : userChats;
    
    // Group by role
    const students = filteredItems.filter(item => item.otherUser?.role === 'student');
    const professors = filteredItems.filter(item => item.otherUser?.role === 'professor');
    const businesses = filteredItems.filter(item => item.otherUser?.role === 'business');
    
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
        className={`p-4 cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors ${
          isSelected ? 'bg-red-50 border-l-4 border-l-red-500' : ''
        }`}
      >
        <div className="flex items-center space-x-3">
          <div className="relative">
            {activeTab === 'individual' ? (
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                {chat.otherUser?.avatar || chat.otherUser?.imageUrl ? (
                  <img
                    src={chat.otherUser.avatar || chat.otherUser.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-medium text-gray-600">
                    {(chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName)?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
            ) : (
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                {activeTab === 'projects' ? (
                  <Briefcase className="w-6 h-6 text-red-600" />
                ) : chat.group?.imageUrl ? (
                  <img
                    src={chat.group.imageUrl}
                    alt=""
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <Users className="w-6 h-6 text-red-600" />
                )}
              </div>
            )}
            
            {/* Online status for individual chats */}
            {activeTab === 'individual' && chat.otherUser?.isOnline && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900 truncate">
                {activeTab === 'individual' 
                  ? (chat.otherUser?.name || chat.otherUser?.fullName || chat.otherUser?.companyName)
                  : activeTab === 'projects'
                  ? chat.project?.topic
                  : chat.group?.name
                }
              </p>
              {chat.unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                  {chat.unreadCount}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">
              {activeTab === 'individual'
                ? chat.isNewChat 
                  ? `Start chatting with ${chat.otherUser?.role}`
                  : `${chat.otherUser?.role} • ${chat.otherUser?.email || 'No recent messages'}`
                : activeTab === 'projects'
                ? 'Project Chat'
                : `${chat.participants?.length || 0} members`
              }
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full bg-white flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-gray-900">Messages</h2>
          <button className="p-1 hover:bg-gray-100 rounded transition-colors">
            <Settings className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('individual')}
            className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'individual'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center space-x-1">
              <MessageCircle className="w-4 h-4" />
              <span>Users</span>
              {getUnreadCountForTab('individual') > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1 min-w-[16px] text-center">
                  {getUnreadCountForTab('individual')}
                </span>
              )}
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'projects'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center space-x-1">
              <Briefcase className="w-4 h-4" />
              <span>Projects</span>
              {getUnreadCountForTab('projects') > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1 min-w-[16px] text-center">
                  {getUnreadCountForTab('projects')}
                </span>
              )}
            </div>
          </button>
          
          <button
            onClick={() => setActiveTab('groups')}
            className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'groups'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center justify-center space-x-1">
              <Users className="w-4 h-4" />
              <span>Groups</span>
              {getUnreadCountForTab('groups') > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1 min-w-[16px] text-center">
                  {getUnreadCountForTab('groups')}
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Create button for groups */}
      {activeTab === 'groups' && (
        <div className="p-4 border-b border-gray-200">
          <button 
            onClick={() => setShowCreateGroup(true)}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Create Group</span>
          </button>
        </div>
      )}

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          </div>
        ) : activeTab === 'individual' ? (
          (() => {
            const categorizedUsers = getCategorizedUsers();
            if (!categorizedUsers || (categorizedUsers.students.length === 0 && categorizedUsers.professors.length === 0 && categorizedUsers.businesses.length === 0)) {
              return (
                <div className="text-center py-8 text-gray-500">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No individual chats yet</p>
                  <p className="text-xs mt-2">Start a conversation with someone you're connected to</p>
                </div>
              );
            }
            
            return (
              <div>
                {/* Students Section */}
                {categorizedUsers.students.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 text-sm font-medium text-gray-700 border-b">
                      Students ({categorizedUsers.students.length})
                    </div>
                    {categorizedUsers.students.map(renderChatItem)}
                  </div>
                )}
                
                {/* Faculty Section */}
                {categorizedUsers.professors.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 text-sm font-medium text-gray-700 border-b">
                      Faculty ({categorizedUsers.professors.length})
                    </div>
                    {categorizedUsers.professors.map(renderChatItem)}
                  </div>
                )}
                
                {/* Businesses Section */}
                {categorizedUsers.businesses.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-50 text-sm font-medium text-gray-700 border-b">
                      Businesses ({categorizedUsers.businesses.length})
                    </div>
                    {categorizedUsers.businesses.map(renderChatItem)}
                  </div>
                )}
              </div>
            );
          })()
        ) : filteredChats().length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No {activeTab} chats yet</p>
            {activeTab === 'projects' && (
              <p className="text-xs mt-2">Project chats will appear here when you join projects</p>
            )}
            {activeTab === 'groups' && (
              <p className="text-xs mt-2">Create or join a group to start chatting</p>
            )}
          </div>
        ) : (
          filteredChats().map(renderChatItem)
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;