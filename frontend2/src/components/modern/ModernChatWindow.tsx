import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, X, Minimize2, Phone, Video, CheckCheck, Check, Info, Trash2, LogOut, Shield, Users, MoreVertical, UserMinus, ShieldOff, Image, UserPlus, Search, Briefcase } from 'lucide-react';
import { API_URL } from '../../constants';
import socketService from '../../lib/socket';

interface ModernChatWindowProps {
  chat: any;
  currentUser: any;
  onClose: () => void;
  onMinimize: () => void;
  position: { x: number; y?: number };
  onGroupAction?: () => void;
}

const ModernChatWindow: React.FC<ModernChatWindowProps> = ({
  chat,
  currentUser,
  onClose,
  onMinimize,
  position,
  onGroupAction
}) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isOnline, setIsOnline] = useState(
    chat.chatType === 'INDIVIDUAL' && chat.otherUser?.id
      ? socketService.isUserOnline(chat.otherUser.id)
      : false
  );
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Group info panel state
  const [groupInfoTab, setGroupInfoTab] = useState<'members' | 'media'>('members');
  const [groupMedia, setGroupMedia] = useState<any[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [addableUsers, setAddableUsers] = useState<any[]>([]);
  const [loadingAddableUsers, setLoadingAddableUsers] = useState(false);
  const [addMemberSearch, setAddMemberSearch] = useState('');
  const [participants, setParticipants] = useState<any[]>(chat.participants || []);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>(() => {
    const online = socketService.getOnlineUsers();
    return Object.keys(online);
  });

  useEffect(() => {
    if (chat?.id) {
      fetchMessages();
      markMessagesAsRead();
    }
  }, [chat?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Keep participants in sync with chat prop
  useEffect(() => {
    if (chat.participants) {
      setParticipants(chat.participants);
    }
  }, [chat.participants]);

  // Socket event listeners for real-time updates
  useEffect(() => {
    const handleNewMessage = (messageData: any) => {
      if (messageData.chatRoomId === chat.id && messageData.senderId !== currentUser.id) {
        setMessages(prev => [...prev, messageData]);
        scrollToBottom();
        markMessagesAsRead();
      }
    };

    const handleOnlineUsersUpdate = (onlineUsers: { [userId: string]: { isOnline: boolean; userType: string } }) => {
      if (chat.chatType === 'INDIVIDUAL' && chat.otherUser?.id) {
        const userStatus = onlineUsers[chat.otherUser.id];
        setIsOnline(userStatus?.isOnline || false);
      }
      setOnlineUserIds(Object.keys(onlineUsers));
    };

    const handleMessagesRead = (data: { chatRoomId: string; readerId: string }) => {
      if (data.chatRoomId === chat.id) {
        setMessages(prev => prev.map(msg =>
          msg.senderId === currentUser.id ? { ...msg, isRead: true } : msg
        ));
      }
    };

    socketService.on('newMessage', handleNewMessage);
    socketService.on('onlineUsersUpdate', handleOnlineUsersUpdate);
    socketService.on('messagesRead', handleMessagesRead);

    return () => {
      socketService.off('newMessage', handleNewMessage);
      socketService.off('onlineUsersUpdate', handleOnlineUsersUpdate);
      socketService.off('messagesRead', handleMessagesRead);
    };
  }, [chat?.id, chat.chatType, chat.otherUser?.id, currentUser.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/chat/messages?chatRoomId=${chat.id}`);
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
      const response = await fetch(`${API_URL}/chat/messages/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatRoomId: chat.id, userId: currentUser.id }),
      });

      if (response.ok && chat.chatType === 'INDIVIDUAL' && chat.otherUser?.id) {
        socketService.emitMessagesRead({
          chatRoomId: chat.id,
          readerId: currentUser.id,
          senderId: chat.otherUser.id
        });
      }
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const messageData = {
      content: newMessage.trim(),
      chatRoomId: chat.id,
      senderId: currentUser.id,
      senderType: currentUser.role
    };

    try {
      const response = await fetch(`${API_URL}/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageData),
      });

      if (response.ok) {
        const sentMessage = await response.json();

        socketService.sendMessage({
          ...sentMessage,
          chatRoomId: chat.id,
          receiverId: chat.chatType === 'INDIVIDUAL' ? chat.otherUser?.id : undefined,
          participantIds: (chat.chatType === 'GROUP' || chat.chatType === 'PROJECT') ? participants?.map((p: any) => p.userId) : undefined
        });

        setMessages(prev => [...prev, sentMessage]);
        setNewMessage('');
        scrollToBottom();
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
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
    switch (chat.chatType) {
      case 'INDIVIDUAL':
        const onlineStatus = isOnline ? 'Online' : 'Offline';
        return `${chat.otherUser?.role || ''} • ${onlineStatus}`;
      case 'PROJECT':
        return `${participants?.length || 0} members`;
      case 'GROUP':
        return `${participants?.length || 0} members`;
      default:
        return '';
    }
  };

  const getChatAvatar = () => {
    const individualAvatar = chat.otherUser?.imageUrl || chat.otherUser?.photoUrl
      || chat.otherUser?.profileImageUrl || chat.otherUser?.avatar;
    if (chat.chatType === 'INDIVIDUAL' && individualAvatar) {
      return <img src={individualAvatar} alt="" className="w-full h-full object-cover" />;
    } else if (chat.chatType === 'GROUP' && chat.group?.imageUrl) {
      return <img src={chat.group.imageUrl} alt="" className="w-full h-full object-cover" />;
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
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  };

  const isGroupAdmin = chat.chatType === 'GROUP' && (
    chat.group?.createdById === currentUser.id ||
    participants?.some((p: any) => p.userId === currentUser.id && p.role === 'admin')
  );

  const isProjectAdmin = chat.chatType === 'PROJECT' && (
    participants?.some((p: any) => p.userId === currentUser.id && p.role === 'admin')
  );

  const isInfoPanelChat = chat.chatType === 'GROUP' || chat.chatType === 'PROJECT';

  // Group management handlers
  const handleDeleteGroup = async () => {
    if (!confirm('Are you sure you want to delete this group? This cannot be undone.')) return;
    setDeletingGroup(true);
    try {
      const response = await fetch(`${API_URL}/chat/rooms/${chat.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (response.ok) {
        onClose();
        onGroupAction?.();
      }
    } catch (error) {
      console.error('Failed to delete group:', error);
    } finally {
      setDeletingGroup(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!confirm('Are you sure you want to leave this group?')) return;
    try {
      const groupId = chat.group?.id || chat.groupId;
      const response = await fetch(`${API_URL}/chat/groups/${groupId}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, userType: currentUser.role })
      });
      if (response.ok) {
        onClose();
        onGroupAction?.();
      }
    } catch (error) {
      console.error('Failed to leave group:', error);
    }
  };

  const handlePromoteToAdmin = async (targetUserId: string) => {
    setActionLoading(targetUserId);
    try {
      const groupId = chat.group?.id || chat.groupId;
      const response = await fetch(`${API_URL}/chat/groups/${groupId}/promote`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, promotedById: currentUser.id })
      });
      if (response.ok) {
        setParticipants(prev => prev.map(p =>
          p.userId === targetUserId ? { ...p, role: 'admin' } : p
        ));
      }
    } catch (error) {
      console.error('Failed to promote user:', error);
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const handleDemoteToMember = async (targetUserId: string) => {
    setActionLoading(targetUserId);
    try {
      const groupId = chat.group?.id || chat.groupId;
      const response = await fetch(`${API_URL}/chat/groups/${groupId}/demote`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, demotedById: currentUser.id })
      });
      if (response.ok) {
        setParticipants(prev => prev.map(p =>
          p.userId === targetUserId ? { ...p, role: 'member' } : p
        ));
      }
    } catch (error) {
      console.error('Failed to demote user:', error);
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const handleKickUser = async (targetUserId: string) => {
    if (!confirm('Remove this member from the group?')) return;
    setActionLoading(targetUserId);
    try {
      const groupId = chat.group?.id || chat.groupId;
      const response = await fetch(`${API_URL}/chat/groups/${groupId}/kick`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, kickedById: currentUser.id })
      });
      if (response.ok) {
        setParticipants(prev => prev.filter(p => p.userId !== targetUserId));
      }
    } catch (error) {
      console.error('Failed to kick user:', error);
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const fetchGroupMedia = async () => {
    setLoadingMedia(true);
    try {
      const response = await fetch(`${API_URL}/chat/rooms/${chat.id}/media`);
      if (response.ok) {
        const data = await response.json();
        setGroupMedia(data.media || []);
      }
    } catch (error) {
      console.error('Failed to fetch media:', error);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchAddableUsers = async () => {
    setLoadingAddableUsers(true);
    try {
      const response = await fetch(`${API_URL}/chat/users/${currentUser.id}/available?userType=${currentUser.role}`);
      if (response.ok) {
        const data = await response.json();
        const users = Array.isArray(data) ? data : [];
        const existingIds = new Set(participants.map((p: any) => p.userId));
        setAddableUsers(users.filter((u: any) => !existingIds.has(u.id)));
      }
    } catch (error) {
      console.error('Failed to fetch addable users:', error);
    } finally {
      setLoadingAddableUsers(false);
    }
  };

  const handleAddMember = async (user: any) => {
    setActionLoading(user.id);
    try {
      const groupId = chat.group?.id || chat.groupId;
      const response = await fetch(`${API_URL}/chat/groups/add-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          groupId,
          userId: user.id,
          userType: user.role || user.type || 'student',
          addedById: currentUser.id
        })
      });
      if (response.ok) {
        const newParticipant = await response.json();
        setParticipants(prev => [...prev, {
          ...newParticipant,
          userId: user.id,
          userType: user.role || user.type || 'student',
          role: 'member',
          fullName: user.name || user.fullName || user.companyName,
          imageUrl: user.avatar || user.imageUrl,
          photoUrl: user.photoUrl,
          profileImageUrl: user.profileImageUrl,
          companyName: user.companyName
        }]);
        setAddableUsers(prev => prev.filter(u => u.id !== user.id));
        onGroupAction?.();
      }
    } catch (error) {
      console.error('Failed to add member:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMediaTabClick = () => {
    setGroupInfoTab('media');
    if (groupMedia.length === 0) {
      fetchGroupMedia();
    }
  };

  const handleAddMemberClick = () => {
    setShowAddMember(true);
    setAddMemberSearch('');
    setAddableUsers([]);
    fetchAddableUsers();
  };

  const filteredAddableUsers = addableUsers.filter(u => {
    const name = (u.name || u.fullName || u.companyName || '').toLowerCase();
    return name.includes(addMemberSearch.toLowerCase());
  });

  // Render group info panel
  const renderGroupInfoPanel = () => (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Group identity */}
      <div className="px-4 py-3 flex items-center space-x-3 border-b border-white/10">
        <div className="w-10 h-10 bg-white/15 rounded-full flex items-center justify-center overflow-hidden ring-2 ring-white/20 flex-shrink-0">
          {chat.group?.imageUrl ? (
            <img src={chat.group.imageUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <Users className="w-5 h-5 text-white/80" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white text-sm truncate">{chat.group?.name || 'Group Chat'}</h4>
          <p className="text-[11px] text-white/50">{participants?.length || 0} members</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 px-3 py-2 border-b border-white/10">
        <button
          onClick={() => setGroupInfoTab('members')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
            groupInfoTab === 'members'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          Members
        </button>
        <button
          onClick={handleMediaTabClick}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
            groupInfoTab === 'media'
              ? 'bg-amber-500 text-white shadow-sm'
              : 'text-white/50 hover:text-white hover:bg-white/10'
          }`}
        >
          Media & Files
        </button>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
        {groupInfoTab === 'members' ? renderMembersTab() : renderMediaTab()}
      </div>

      {/* Footer action */}
      <div className="px-3 py-2 border-t border-white/10">
        {isGroupAdmin ? (
          <button
            onClick={handleDeleteGroup}
            disabled={deletingGroup}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/15 text-white/70 hover:text-white rounded-xl transition-all text-xs font-medium disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{deletingGroup ? 'Deleting...' : 'Delete Group'}</span>
          </button>
        ) : (
          <button
            onClick={handleLeaveGroup}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/15 text-white/70 hover:text-white rounded-xl transition-all text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Leave Group</span>
          </button>
        )}
      </div>
    </div>
  );

  // Render members tab
  const renderMembersTab = () => (
    <div className="p-2 space-y-0.5">
      {/* Add Member (admin only) */}
      {isGroupAdmin && !showAddMember && (
        <button
          onClick={handleAddMemberClick}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-white/10 transition-colors text-left mb-1"
        >
          <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
            <UserPlus className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-xs font-medium text-amber-400">Add Member</span>
        </button>
      )}

      {/* Add Member Search */}
      {showAddMember && (
        <div className="mb-2 px-1">
          <div className="flex items-center space-x-2 mb-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
              <input
                type="text"
                value={addMemberSearch}
                onChange={(e) => setAddMemberSearch(e.target.value)}
                placeholder="Search connections..."
                className="w-full pl-8 pr-2 py-1.5 text-xs bg-white/10 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-amber-500"
                autoFocus
              />
            </div>
            <button onClick={() => setShowAddMember(false)} className="text-xs text-white/50 hover:text-white">Cancel</button>
          </div>
          <div className="max-h-28 overflow-y-auto space-y-0.5">
            {loadingAddableUsers ? (
              <p className="text-xs text-white/40 text-center py-2">Searching...</p>
            ) : filteredAddableUsers.length === 0 ? (
              <p className="text-xs text-white/40 text-center py-2">
                {addMemberSearch ? 'No matches' : 'No connections to add'}
              </p>
            ) : (
              filteredAddableUsers.map(user => (
                <div key={user.id} className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-white/10">
                  <div className="w-7 h-7 bg-white/15 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                    {user.avatar
                      ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                      : <span className="text-[10px] text-white font-medium">{(user.name || 'U')[0].toUpperCase()}</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">{user.name || user.fullName || user.companyName}</p>
                    <p className="text-[10px] text-white/40 capitalize">{user.role}</p>
                  </div>
                  <button
                    onClick={() => handleAddMember(user)}
                    disabled={actionLoading === user.id}
                    className="text-[11px] text-amber-400 font-medium hover:text-amber-300 disabled:opacity-50 px-2 py-1 rounded-lg hover:bg-amber-500/20"
                  >
                    {actionLoading === user.id ? '...' : 'Add'}
                  </button>
                </div>
              ))
            )}
          </div>
          <div className="border-b border-white/10 mt-2" />
        </div>
      )}

      {/* Members List */}
      {participants?.map((participant: any) => {
        const isCreator = participant.userId === chat.group?.createdById;
        const isAdmin = participant.role === 'admin' || isCreator;
        const avatar = participant.imageUrl || participant.photoUrl || participant.profileImageUrl || participant.avatar;
        const name = participant.fullName || participant.companyName || participant.name || 'Unknown';
        const isCurrentUser = participant.userId === currentUser.id;
        const isMemberOnline = onlineUserIds.includes(participant.userId);
        const canShowMenu = isGroupAdmin && !isCurrentUser && !isCreator;

        return (
          <div key={participant.userId || participant.id} className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-white/8 transition-colors relative group">
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 bg-white/15 rounded-full flex items-center justify-center overflow-hidden">
                {avatar
                  ? <img src={avatar} alt="" className="w-full h-full object-cover" />
                  : <span className="text-xs font-semibold text-white">{name[0]?.toUpperCase()}</span>
                }
              </div>
              <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#1C3D3D] ${isMemberOnline ? 'bg-green-400' : 'bg-white/20'}`} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-medium text-white truncate">
                  {name}{isCurrentUser ? ' (You)' : ''}
                </span>
                {isCreator && (
                  <span className="bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">
                    Creator
                  </span>
                )}
                {isAdmin && !isCreator && (
                  <span className="inline-flex items-center gap-0.5 bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">
                    <Shield className="w-2.5 h-2.5" />
                    admin
                  </span>
                )}
              </div>
              <p className="text-[10px] text-white/40 capitalize">{participant.userType || ''}</p>
            </div>

            {canShowMenu && (
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === participant.userId ? null : participant.userId); }}
                  className="p-1 hover:bg-white/15 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  {actionLoading === participant.userId
                    ? <div className="animate-spin h-3.5 w-3.5 border-b-2 border-amber-400 rounded-full" />
                    : <MoreVertical className="w-3.5 h-3.5 text-white/50" />
                  }
                </button>
                {openMenuId === participant.userId && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                    <div className="absolute right-0 top-7 rounded-xl shadow-xl z-20 py-1 w-40 border border-white/10 overflow-hidden" style={{ background: '#0D2020' }}>
                      {!isAdmin ? (
                        <>
                          <button
                            onClick={() => handlePromoteToAdmin(participant.userId)}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-white/10 flex items-center space-x-2 text-white/80"
                          >
                            <Shield className="w-3.5 h-3.5 text-green-400" />
                            <span>Make Admin</span>
                          </button>
                          <button
                            onClick={() => handleKickUser(participant.userId)}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 text-amber-400 flex items-center space-x-2"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleDemoteToMember(participant.userId)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-white/10 flex items-center space-x-2 text-white/80"
                        >
                          <ShieldOff className="w-3.5 h-3.5 text-orange-400" />
                          <span>Remove Admin</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  // Render media tab
  const renderMediaTab = () => (
    <div className="p-3">
      {loadingMedia ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin h-6 w-6 border-b-2 border-amber-400 rounded-full" />
        </div>
      ) : groupMedia.length === 0 ? (
        <div className="text-center py-8">
          <Image className="w-8 h-8 mx-auto mb-2 text-white/30" />
          <p className="text-xs text-white/40">No media shared yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {groupMedia.map(item => (
            <a
              key={item.id}
              href={item.fileUrl || item.mediaUrls?.[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="aspect-square bg-white/10 rounded-xl overflow-hidden hover:opacity-80 transition-opacity"
            >
              {(item.fileType?.includes('image') || item.mediaType?.includes('image')) ? (
                <img src={item.fileUrl || item.mediaUrls?.[0]} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-1">
                  <Paperclip className="w-4 h-4 text-white/50" />
                  <span className="text-[10px] text-white/40 mt-1 truncate w-full text-center">
                    {item.fileType || 'File'}
                  </span>
                </div>
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );

  // Render project info panel
  const renderProjectInfoPanel = () => {
    const renderProjectMembersTab = () => (
      <div className="p-2 space-y-0.5">
        {/* Add Member (admin only) */}
        {isProjectAdmin && !showAddMember && (
          <button
            onClick={handleAddMemberClick}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-white/10 transition-colors text-left mb-1"
          >
            <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-4 h-4 text-amber-400" />
            </div>
            <span className="text-xs font-medium text-amber-400">Add Member</span>
          </button>
        )}

        {/* Add Member Search */}
        {showAddMember && (
          <div className="mb-2 px-1">
            <div className="flex items-center space-x-2 mb-2">
              <div className="flex-1 relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
                <input
                  type="text"
                  value={addMemberSearch}
                  onChange={(e) => setAddMemberSearch(e.target.value)}
                  placeholder="Search connections..."
                  className="w-full pl-8 pr-2 py-1.5 text-xs bg-white/10 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  autoFocus
                />
              </div>
              <button onClick={() => setShowAddMember(false)} className="text-xs text-white/50 hover:text-white">Cancel</button>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-0.5">
              {loadingAddableUsers ? (
                <p className="text-xs text-white/40 text-center py-2">Searching...</p>
              ) : filteredAddableUsers.length === 0 ? (
                <p className="text-xs text-white/40 text-center py-2">
                  {addMemberSearch ? 'No matches' : 'No connections to add'}
                </p>
              ) : (
                filteredAddableUsers.map(user => (
                  <div key={user.id} className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-white/10">
                    <div className="w-7 h-7 bg-white/15 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                      {user.avatar
                        ? <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                        : <span className="text-[10px] text-white font-medium">{(user.name || 'U')[0].toUpperCase()}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{user.name || user.fullName || user.companyName}</p>
                      <p className="text-[10px] text-white/40 capitalize">{user.role}</p>
                    </div>
                    <button
                      onClick={() => handleAddProjectMember(user)}
                      disabled={actionLoading === user.id}
                      className="text-[11px] text-amber-400 font-medium hover:text-amber-300 disabled:opacity-50 px-2 py-1 rounded-lg hover:bg-amber-500/20"
                    >
                      {actionLoading === user.id ? '...' : 'Add'}
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="border-b border-white/10 mt-2" />
          </div>
        )}

        {/* Members List */}
        {participants?.map((participant: any) => {
          const isAdmin = participant.role === 'admin';
          const avatar = participant.imageUrl || participant.photoUrl || participant.profileImageUrl || participant.avatar;
          const name = participant.fullName || participant.companyName || participant.name || 'Unknown';
          const isCurrentUser = participant.userId === currentUser.id;
          const isMemberOnline = onlineUserIds.includes(participant.userId);
          const canShowMenu = isProjectAdmin && !isCurrentUser && !isAdmin;

          return (
            <div key={participant.userId || participant.id} className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-white/8 transition-colors relative group">
              <div className="relative flex-shrink-0">
                <div className="w-8 h-8 bg-white/15 rounded-full flex items-center justify-center overflow-hidden">
                  {avatar
                    ? <img src={avatar} alt="" className="w-full h-full object-cover" />
                    : <span className="text-xs font-semibold text-white">{name[0]?.toUpperCase()}</span>
                  }
                </div>
                <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#1C3D3D] ${isMemberOnline ? 'bg-green-400' : 'bg-white/20'}`} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium text-white truncate">
                    {name}{isCurrentUser ? ' (You)' : ''}
                  </span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 bg-amber-500/20 text-amber-400 text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">
                      <Shield className="w-2.5 h-2.5" />
                      leader
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-white/40 capitalize">{participant.userType || ''}</p>
              </div>

              {canShowMenu && (
                <div className="relative">
                  <button
                    onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === participant.userId ? null : participant.userId); }}
                    className="p-1 hover:bg-white/15 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    {actionLoading === participant.userId
                      ? <div className="animate-spin h-3.5 w-3.5 border-b-2 border-amber-400 rounded-full" />
                      : <MoreVertical className="w-3.5 h-3.5 text-white/50" />
                    }
                  </button>
                  {openMenuId === participant.userId && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenMenuId(null)} />
                      <div className="absolute right-0 top-7 rounded-xl shadow-xl z-20 py-1 w-40 border border-white/10" style={{ background: '#0D2020' }}>
                        <button
                          onClick={() => handleRemoveProjectMember(participant.userId)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-amber-500/10 text-amber-400 flex items-center space-x-2"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );

    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Project Header */}
        <div className="px-4 py-3 flex items-center space-x-3 border-b border-white/10">
          <div className="w-10 h-10 bg-white/15 rounded-full flex items-center justify-center ring-2 ring-white/20 flex-shrink-0">
            <Briefcase className="w-5 h-5 text-white/80" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-white text-sm truncate">{chat.project?.topic || 'Project Chat'}</h4>
            <p className="text-[11px] text-white/50">{participants?.length || 0} members</p>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex gap-1 px-3 py-2 border-b border-white/10">
          <button
            onClick={() => setGroupInfoTab('members')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
              groupInfoTab === 'members' ? 'bg-amber-500 text-white shadow-sm' : 'text-white/50 hover:text-white hover:bg-white/10'
            }`}
          >
            Members
          </button>
          <button
            onClick={handleMediaTabClick}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
              groupInfoTab === 'media' ? 'bg-amber-500 text-white shadow-sm' : 'text-white/50 hover:text-white hover:bg-white/10'
            }`}
          >
            Media & Files
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
          {groupInfoTab === 'members' ? renderProjectMembersTab() : renderMediaTab()}
        </div>

        {/* Actions Footer */}
        {!isProjectAdmin && (
          <div className="px-3 py-2 border-t border-white/10">
            <button
              onClick={handleLeaveProject}
              className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-white/10 hover:bg-white/15 text-white/70 hover:text-white rounded-xl transition-all text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Leave Project</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  // Project member management handlers
  const handleAddProjectMember = async (user: any) => {
    setActionLoading(user.id);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/project/${chat.project?.id}/team/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          userId: user.id,
          userType: user.role || user.type || 'student',
          role: 'member',
          requesterId: currentUser.id
        })
      });
      if (response.ok) {
        const newMember = await response.json();
        setParticipants(prev => [...prev, {
          userId: user.id,
          userType: user.role || user.type || 'student',
          role: 'member',
          fullName: user.name || user.fullName || user.companyName,
          imageUrl: user.avatar || user.imageUrl,
          photoUrl: user.photoUrl,
          profileImageUrl: user.profileImageUrl,
          companyName: user.companyName
        }]);
        setAddableUsers(prev => prev.filter(u => u.id !== user.id));
        onGroupAction?.();
      }
    } catch (error) {
      console.error('Failed to add project member:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveProjectMember = async (targetUserId: string) => {
    if (!confirm('Remove this member from the project?')) return;
    setActionLoading(targetUserId);
    try {
      // Find the ProjectMember ID — we need to look it up first
      const token = localStorage.getItem('token');
      const teamRes = await fetch(`${API_URL}/project/${chat.project?.id}/team`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (teamRes.ok) {
        const teamData = await teamRes.json();
        const member = teamData.members?.find((m: any) => m.userId === targetUserId);
        if (member) {
          const response = await fetch(`${API_URL}/project/${chat.project?.id}/team/${member.id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ requesterId: currentUser.id })
          });
          if (response.ok) {
            setParticipants(prev => prev.filter(p => p.userId !== targetUserId));
            onGroupAction?.();
          }
        }
      }
    } catch (error) {
      console.error('Failed to remove project member:', error);
    } finally {
      setActionLoading(null);
      setOpenMenuId(null);
    }
  };

  const handleLeaveProject = async () => {
    if (!confirm('Are you sure you want to leave this project?')) return;
    try {
      const token = localStorage.getItem('token');
      const teamRes = await fetch(`${API_URL}/project/${chat.project?.id}/team`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (teamRes.ok) {
        const teamData = await teamRes.json();
        const myMember = teamData.members?.find((m: any) => m.userId === currentUser.id);
        if (myMember) {
          const response = await fetch(`${API_URL}/project/${chat.project?.id}/team/${myMember.id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ requesterId: currentUser.id })
          });
          if (response.ok) {
            onClose();
            onGroupAction?.();
          }
        }
      }
    } catch (error) {
      console.error('Failed to leave project:', error);
    }
  };

  return (
    <div
      className="fixed z-30 flex flex-col rounded-2xl overflow-hidden"
      style={{
        right: `${position.x}px`,
        bottom: '20px',
        width: '320px',
        height: '500px',
        background: 'linear-gradient(160deg, #0D2020 0%, #163535 50%, #1C3D3D 100%)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(245,166,35,0.12)'
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white flex-shrink-0">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="relative">
            <div className="w-9 h-9 bg-white/15 rounded-full flex items-center justify-center overflow-hidden ring-2 ring-white/20">
              {getChatAvatar()}
            </div>
            {chat.chatType === 'INDIVIDUAL' && (
              <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#163535] ${
                isOnline ? 'bg-green-400' : 'bg-white/30'
              }`} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[0.95rem] truncate text-white">{getChatTitle()}</h3>
            <p className="text-[0.8rem] text-white/60">{getChatSubtitle()}</p>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {chat.chatType === 'INDIVIDUAL' && (
            <>
              <button className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                <Phone className="w-3.5 h-3.5 text-white/70" />
              </button>
              <button className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                <Video className="w-3.5 h-3.5 text-white/70" />
              </button>
            </>
          )}
          {isInfoPanelChat && (
            <button
              onClick={() => { setShowGroupInfo(!showGroupInfo); setOpenMenuId(null); setShowAddMember(false); }}
              className={`p-1.5 rounded-lg transition-colors ${showGroupInfo ? 'bg-amber-500/30 text-amber-300' : 'hover:bg-white/10 text-white/70'}`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={onMinimize} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
            <Minimize2 className="w-3.5 h-3.5 text-white/70" />
          </button>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-3.5 h-3.5 text-white/70" />
          </button>
        </div>
      </div>

      {/* Info Panel or Messages */}
      {showGroupInfo && chat.chatType === 'GROUP' ? (
        renderGroupInfoPanel()
      ) : showGroupInfo && chat.chatType === 'PROJECT' ? (
        renderProjectInfoPanel()
      ) : (
        <>
          {/* Messages area — white card floating on dark bg */}
          <div className="flex-1 overflow-y-auto p-3 mx-2 mt-2 mb-0 rounded-xl bg-white" style={{ scrollbarWidth: 'thin' }}>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-500" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  {getChatAvatar()}
                </div>
                <p className="text-sm font-medium text-gray-700">{getChatTitle()}</p>
                <p className="text-xs mt-1">{getChatSubtitle()}</p>
                <p className="text-xs mt-3 text-gray-400">Start the conversation!</p>
              </div>
            ) : (
              <>
                {messages.map((message, index) => {
                  const isOwnMessage = message.senderId === currentUser.id;
                  const showSenderName = !isOwnMessage && chat.chatType !== 'INDIVIDUAL' &&
                                        (index === 0 || messages[index - 1].senderId !== message.senderId);

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-2.5`}
                    >
                      <div className="flex items-end space-x-1.5 max-w-[78%]">
                        {!isOwnMessage && chat.chatType !== 'INDIVIDUAL' && (
                          <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center mb-1 flex-shrink-0">
                            {message.senderImage ? (
                              <img src={message.senderImage} alt="" className="w-full h-full object-cover rounded-full" />
                            ) : (
                              <span className="text-[10px] text-teal-700 font-medium">
                                {(message.senderName || 'U')[0].toUpperCase()}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col">
                          {showSenderName && (
                            <span className="text-[0.78rem] text-gray-400 mb-1 px-2">
                              {message.senderName || 'Unknown'}
                            </span>
                          )}

                          <div
                            className={`px-3 py-2 rounded-2xl break-words text-[0.92rem] ${
                              isOwnMessage
                                ? 'text-white rounded-br-sm'
                                : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                            }`}
                            style={isOwnMessage ? { background: 'linear-gradient(135deg, #F5A623, #D4871A)' } : {}}
                          >
                            {message.fileUrl ? (
                              <div>
                                {message.content && <p className="mb-1.5">{message.content}</p>}
                                <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" className="underline opacity-90">
                                  {message.fileName || 'View attachment'}
                                </a>
                              </div>
                            ) : (
                              <p>{message.content}</p>
                            )}
                            <div className={`flex items-center justify-end space-x-1 text-[0.72rem] mt-1 ${isOwnMessage ? 'text-white/70' : 'text-gray-400'}`}>
                              <span>{formatMessageTime(message.createdAt || message.timestamp)}</span>
                              {isOwnMessage && chat.chatType === 'INDIVIDUAL' && (
                                <CheckCheck className={`w-3.5 h-3.5 ${message.isRead ? 'text-blue-200' : 'text-white/50'}`} />
                              )}
                              {isOwnMessage && chat.chatType !== 'INDIVIDUAL' && (
                                <Check className="w-3.5 h-3.5 text-white/50" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {typingUsers.length > 0 && (
                  <div className="flex justify-start mb-2.5">
                    <div className="bg-gray-100 px-3 py-2 rounded-2xl rounded-bl-sm">
                      <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Message Input */}
          <div className="px-2 py-2 flex-shrink-0">
            <div className="flex items-center space-x-2 bg-white/10 rounded-xl px-3 py-2 border border-white/10">
              <button onClick={handleFileUpload} className="text-white/50 hover:text-amber-400 transition-colors flex-shrink-0">
                <Paperclip className="w-4 h-4" />
              </button>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Message..."
                className="flex-1 bg-transparent text-white text-[0.92rem] placeholder-white/40 resize-none focus:outline-none"
                rows={1}
                style={{ minHeight: '22px', maxHeight: '66px' }}
              />
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all disabled:opacity-30"
                style={{ background: newMessage.trim() ? 'linear-gradient(135deg, #F5A623, #D4871A)' : 'rgba(255,255,255,0.1)' }}
              >
                <Send className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
            <input type="file" ref={fileInputRef} onChange={() => {}} className="hidden" accept="image/*,application/pdf,.doc,.docx" />
          </div>
        </>
      )}
    </div>
  );
};

export default ModernChatWindow;
