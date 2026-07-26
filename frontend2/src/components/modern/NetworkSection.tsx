import React, { useState, useEffect } from 'react';
import { Search, Filter, Users, Building, GraduationCap, MessageCircle, Eye, UserPlus, UserCheck, UserX, Clock, UserMinus } from 'lucide-react';
import { motion } from 'framer-motion';
import { API_URL } from '../../constants';
import { toast } from 'react-hot-toast';

interface Connection {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  role?: 'student' | 'professor' | 'business';
  type?: string; // API uses 'type' instead of 'role' sometimes
  email?: string;
  title?: string; // Job title or company description
  avatar?: string; // API uses 'avatar' for images
  imageUrl?: string;
  photoUrl?: string;
  profileImageUrl?: string;
  university?: string;
  position?: string;
  mutualConnections?: number;
  isConnected?: boolean;
  connectedAt?: string;
}

interface NetworkSectionProps {
  currentUser: any;
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  onOpenChat?: (userId: string, userType: string, userName: string, userAvatar?: string) => void;
  initialTab?: 'connections' | 'discover' | 'pending';
}

const NetworkSection: React.FC<NetworkSectionProps> = ({ currentUser, onViewProfile, onOpenChat, initialTab }) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [availableUsers, setAvailableUsers] = useState<Connection[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);
  const [activeTab, setActiveTab] = useState<'connections' | 'discover' | 'pending'>(initialTab || 'connections');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'student' | 'professor' | 'business'>('all');
  const [loading, setLoading] = useState(false);
  const [connectionIdMap, setConnectionIdMap] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    fetchNetworkData();
  }, [currentUser]);

  // Update active tab when initialTab prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Fetch potential connections when search or filter changes
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (activeTab === 'discover') {
        fetchPotentialConnectionsWithSearch();
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(debounceTimer);
  }, [searchQuery, filterType, activeTab]);

  const fetchNetworkData = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      // Fetch connections
      const connectionsResponse = await fetch(`${API_URL}/connections/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (connectionsResponse.ok) {
        const data = await connectionsResponse.json();
        
        // Ensure we have an array
        let connectionsData = [];
        if (Array.isArray(data)) {
          connectionsData = data;
        } else if (data && Array.isArray(data.connections)) {
          connectionsData = data.connections;
        } else if (data && Array.isArray(data.data)) {
          connectionsData = data.data;
        } else if (data && data.connections && typeof data.connections === 'object') {
          // Handle categorized connections object
          connectionsData = data.connections;
        } else {
          connectionsData = [];
        }
        
        setConnections(connectionsData);
        // Build connection ID map for removal
        const idMap = new Map<string, string>();
        const buildMap = (arr: any[]) => arr.forEach(c => { if (c.id && c.connectionId) idMap.set(c.id, c.connectionId); });
        if (Array.isArray(connectionsData)) {
          buildMap(connectionsData);
        } else if (connectionsData && typeof connectionsData === 'object') {
          const cd = connectionsData as any;
          buildMap(cd.students || []);
          buildMap(cd.professors || []);
          buildMap(cd.businesses || []);
        }
        setConnectionIdMap(idMap);
      }

      // Fetch available users for discovery
      const usersResponse = await fetch(`${API_URL}/connections/potential`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (usersResponse.ok) {
        const data = await usersResponse.json();
        
        // Ensure we have an array
        let usersData = [];
        if (Array.isArray(data)) {
          usersData = data;
        } else if (data && Array.isArray(data.connections)) {
          usersData = data.connections;
        } else if (data && Array.isArray(data.users)) {
          usersData = data.users;
        } else if (data && Array.isArray(data.data)) {
          usersData = data.data;
        } else {
          usersData = [];
        }
        
        setAvailableUsers(usersData);
      }

      // Fetch pending requests
      const pendingResponse = await fetch(`${API_URL}/connections/pending`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (pendingResponse.ok) {
        const data = await pendingResponse.json();
        
        // Ensure we have an array
        let pendingData = [];
        if (Array.isArray(data)) {
          pendingData = data;
        } else if (data && Array.isArray(data.requests)) {
          pendingData = data.requests;
        } else if (data && Array.isArray(data.data)) {
          pendingData = data.data;
        } else {
          console.warn('Pending requests API response is not an array:', data);
          pendingData = [];
        }
        
        setPendingRequests(pendingData);
      }
    } catch (error) {
      console.error('Failed to fetch network data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayName = (user: any) => {
    // Handle pending requests structure where user data is nested
    const userData = user.user || user;
    return userData.name || userData.fullName || userData.companyName || userData.email || 'Unknown User';
  };

  const getDisplayImage = (user: any) => {
    // Handle pending requests structure where user data is nested
    const userData = user.user || user;
    return userData.avatar || userData.imageUrl || userData.photoUrl || userData.profileImageUrl;
  };

  const getDisplayRole = (user: any) => {
    // Handle pending requests structure where user data is nested
    const userData = user.user || user;
    if (userData.type) {
      return userData.type.charAt(0).toUpperCase() + userData.type.slice(1);
    }
    return userData.role ? userData.role.charAt(0).toUpperCase() + userData.role.slice(1) : 'User';
  };

  const fetchPotentialConnectionsWithSearch = async () => {
    try {
      const trimmed = searchQuery.trim();
      const searchParam = trimmed ? `&search=${encodeURIComponent(trimmed)}` : '';
      const response = await fetch(`${API_URL}/connections/potential?type=${filterType}&limit=20${searchParam}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();

        // Ensure we have an array
        let usersData = [];
        if (Array.isArray(data)) {
          usersData = data;
        } else if (data && Array.isArray(data.connections)) {
          usersData = data.connections;
        } else if (data && Array.isArray(data.users)) {
          usersData = data.users;
        } else if (data && Array.isArray(data.data)) {
          usersData = data.data;
        } else {
          usersData = [];
        }

        setAvailableUsers(usersData);
      }
    } catch (error) {
      console.error('Error fetching potential connections:', error);
    }
  };

  const handleConnect = async (userId: string, userType?: string) => {
    try {
      const targetUser = availableUsers.find(u => u.id === userId);
      const targetUserType = userType || (targetUser as any)?.userType || (targetUser as any)?.type?.toUpperCase() || 'STUDENT';

      const response = await fetch(`${API_URL}/connections/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ targetUserId: userId, targetUserType }),
      });

      if (response.ok) {
        // NET-2: Show as "pending" in discover tab instead of removing
        setAvailableUsers(prev => prev.map(u =>
          u.id === userId ? { ...u, isPending: true, canConnect: false } as any : u
        ));
        toast.success('Connection request sent!');
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.message || 'Failed to send request');
      }
    } catch (error) {
      console.error('Failed to send connection request:', error);
    }
  };

  const handleRemoveConnection = async (userId: string) => {
    const connectionId = connectionIdMap.get(userId);
    if (!connectionId) {
      toast.error('Connection ID not found');
      return;
    }
    try {
      const response = await fetch(`${API_URL}/connections/remove/${connectionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        fetchNetworkData();
        toast.success('Connection removed');
      } else {
        toast.error('Failed to remove connection');
      }
    } catch (error) {
      console.error('Failed to remove connection:', error);
    }
  };

  const handleAcceptRequest = async (connectionId: string) => {
    try {
      const response = await fetch(`${API_URL}/connections/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          connectionId,
          action: 'accept'
        }),
      });

      if (response.ok) {
        fetchNetworkData();
      }
    } catch (error) {
      console.error('Failed to accept connection request:', error);
    }
  };

  const handleDeclineRequest = async (connectionId: string) => {
    try {
      const response = await fetch(`${API_URL}/connections/respond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          connectionId,
          action: 'decline'
        }),
      });

      if (response.ok) {
        fetchNetworkData();
      }
    } catch (error) {
      console.error('Failed to decline connection request:', error);
    }
  };

  const filterUsers = (users: Connection[]) => {
    if (!Array.isArray(users)) return [];

    const trimmedQuery = searchQuery.trim().toLowerCase();
    let filtered = users;

    if (filterType !== 'all') {
      filtered = filtered.filter(user => {
        const userRole = (user.role || (user as any).type || '').toLowerCase();
        return userRole === filterType;
      });
    }

    if (trimmedQuery) {
      filtered = filtered.filter(user =>
        getDisplayName(user).toLowerCase().includes(trimmedQuery) ||
        user.email?.toLowerCase().includes(trimmedQuery)
      );
    }

    return filtered;
  };

  const renderUserCard = (user: any, showConnectButton = false, showAcceptButton = false, showConnectionActions = false, index = 0) => {
    const userId = user.user?.id || user.id;
    // NET-23: fix role for pending requests (type is nested under user.user)
    const userRole = (user.user?.type || user.type || user.role || '') as 'student' | 'professor' | 'business';
    const isPending = (user as any).isPending;
    const canConnect = (user as any).canConnect !== false || isPending;
    const retryReason = (user as any).reason;

    const handleViewProfile = () => {
      if (onViewProfile && userId && userRole) {
        onViewProfile(userId, userRole);
      }
    };

    const handleChat = () => {
      const userName = getDisplayName(user);
      const userAvatar = getDisplayImage(user);
      if (onOpenChat) {
        onOpenChat(userId, userRole, userName, userAvatar || undefined);
      } else {
        // Fire a custom event for ModernChatContainer to pick up
        window.dispatchEvent(new CustomEvent('open-direct-chat', {
          detail: { userId, userType: userRole, userName, userAvatar }
        }));
      }
    };

    return (
      <motion.div
        key={user.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.07, 0.5), ease: 'easeOut' }}
        className="bg-white rounded-xl hover:shadow-lg transition-all duration-200 overflow-hidden"
        style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}
      >
        <div className="p-6">
          <div className="flex items-start space-x-4">
            <div className="relative">
              {(() => {
                const ringGrad = userRole === 'professor' ? 'from-purple-500 to-purple-700' :
                                 userRole === 'business' ? 'from-green-500 to-green-700' :
                                 userRole === 'student' ? 'from-blue-500 to-blue-700' :
                                 'from-amber-500 to-rose-600';
                return (
                  <div
                    className={`w-16 h-16 rounded-full p-[3px] bg-gradient-to-br ${ringGrad} cursor-pointer`}
                    onClick={handleViewProfile}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                      {getDisplayImage(user) ? (
                        <img src={getDisplayImage(user)} alt={getDisplayName(user)} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl font-semibold text-white">
                          {(getDisplayName(user) || 'U')[0]?.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
              {userRole === 'business' && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  <Building className="w-3 h-3 text-white" />
                </div>
              )}
              {userRole === 'professor' && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                  <GraduationCap className="w-3 h-3 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3
                className="text-[1.13rem] font-bold text-gray-900 truncate cursor-pointer hover:text-amber-600 transition-colors"
                onClick={handleViewProfile}
              >
                {getDisplayName(user)}
              </h3>
              <p className="text-[1.09rem] text-teal-600 mt-1">
                {user.title || `${getDisplayRole(user)}`}
                {user.university && ` at ${user.university}`}
                {user.position && ` · ${user.position}`}
              </p>
              {user.mutualConnections ? (
                <p className="text-[0.83rem] text-gray-500 mt-2 flex items-center">
                  <Users className="w-3 h-3 mr-1" />
                  {user.mutualConnections} mutual connections
                </p>
              ) : null}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-2">
              {/* Pending requests: Accept / Decline */}
              {showAcceptButton && (
                <>
                  <button
                    onClick={() => handleAcceptRequest(user.connectionId || user.id)}
                    className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-full hover:from-green-700 hover:to-emerald-700 transition-all duration-200 text-[0.92rem] font-semibold shadow-sm"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Accept</span>
                  </button>
                  <button
                    onClick={() => handleDeclineRequest(user.connectionId || user.id)}
                    className="flex items-center space-x-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-all duration-200 text-[0.92rem] font-semibold"
                  >
                    <UserX className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </>
              )}

              {/* Discover tab: Connect / Pending / Blocked */}
              {showConnectButton && (
                isPending ? (
                  <button disabled className="flex items-center space-x-2 px-4 py-2.5 bg-gray-100 text-gray-500 rounded-full text-[0.92rem] font-semibold cursor-default">
                    <Clock className="w-4 h-4" />
                    <span>Request Sent</span>
                  </button>
                ) : !canConnect ? (
                  <button disabled title={retryReason} className="flex items-center space-x-2 px-4 py-2.5 bg-gray-100 text-gray-400 rounded-full text-[0.92rem] font-semibold cursor-not-allowed">
                    <UserX className="w-4 h-4" />
                    <span>Can't Connect</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleConnect(userId, (user as any).userType || userRole?.toUpperCase())}
                    className="flex items-center space-x-2 px-4 py-2.5 text-white rounded-full transition-all duration-200 text-[0.92rem] font-semibold shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #F5A623, #e8941a)' }}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Connect</span>
                  </button>
                )
              )}

              {/* My Connections: Disconnect */}
              {showConnectionActions && (
                <button
                  onClick={() => handleRemoveConnection(userId)}
                  className="flex items-center space-x-2 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-full hover:bg-amber-50 hover:text-amber-600 transition-all duration-200 text-[0.92rem] font-semibold"
                >
                  <UserMinus className="w-4 h-4" />
                  <span>Disconnect</span>
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {/* NET-12/24: Chat only for connected users */}
              {showConnectionActions && (
                <button
                  onClick={handleChat}
                  className="p-2.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-200"
                  title="Send Message"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={handleViewProfile}
                className="p-2.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all duration-200"
                title="View Profile"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  const getCurrentData = () => {
    let data: Connection[] = [];
    
    switch (activeTab) {
      case 'connections':
        // Flatten the categorized connections structure
        if (connections && typeof connections === 'object' && !Array.isArray(connections)) {
          const categorizedConnections = connections as any;
          data = [
            ...(categorizedConnections.students || []),
            ...(categorizedConnections.professors || []),
            ...(categorizedConnections.businesses || [])
          ];
        } else if (Array.isArray(connections)) {
          data = connections;
        } else {
          data = [];
        }
        break;
      case 'discover':
        data = Array.isArray(availableUsers) ? availableUsers : [];
        break;
      case 'pending':
        data = Array.isArray(pendingRequests) ? pendingRequests : [];
        break;
      default:
        data = [];
    }
    
    return filterUsers(data);
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="p-6" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' }}>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-sm" style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
              <Users className="h-[1.3rem] w-[1.3rem] text-white" />
            </div>
            <div>
              <h2 className="text-[1.38rem] font-cal font-bold text-blue-900">My Network</h2>
              <p className="text-[1.09rem] text-blue-700/70">Grow and manage your professional connections</p>
            </div>
          </div>
        </div>
        {/* Tabs */}
        <div className="px-6 py-4 flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setActiveTab('connections')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'connections'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <UserCheck className="h-4 w-4" />
            <span>My Connections</span>
            <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${activeTab === 'connections' ? 'bg-white/30 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {(() => {
                if (connections && typeof connections === 'object' && !Array.isArray(connections)) {
                  const c = connections as any;
                  return (c.students?.length || 0) + (c.professors?.length || 0) + (c.businesses?.length || 0);
                }
                return Array.isArray(connections) ? connections.length : 0;
              })()}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'discover'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Discover</span>
            <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${activeTab === 'discover' ? 'bg-white/30 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {availableUsers.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-[1.09rem] font-semibold transition-colors ${
              activeTab === 'pending'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Pending</span>
            {pendingRequests.length > 0 && (
              <span className={`text-[0.78rem] font-bold px-1.5 py-0.5 rounded-full ${activeTab === 'pending' ? 'bg-white/30 text-white' : 'bg-amber-500 text-white'}`}>
                {pendingRequests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content card */}
      <div className="bg-white rounded-3xl overflow-hidden" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        {/* Search and Filters */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search connections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 focus:bg-white transition-all duration-200"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 focus:bg-white transition-all duration-200 font-medium text-[0.92rem]"
              >
                <option value="all">All Types</option>
                <option value="student">Students</option>
                <option value="professor">Professors</option>
                <option value="business">Businesses</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-6">
                <div className="animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : getCurrentData().length === 0 ? (
          <div className="text-center py-12 px-6">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-[1.13rem] font-bold text-gray-900 mb-2">
              {activeTab === 'connections' && 'No connections yet'}
              {activeTab === 'discover' && 'No people to discover'}
              {activeTab === 'pending' && 'No pending requests'}
            </h3>
            <p className="text-[0.92rem] text-gray-600 max-w-sm mx-auto">
              {activeTab === 'connections' && 'Start connecting with people to build your professional network'}
              {activeTab === 'discover' && 'Check back later for new people to connect with'}
              {activeTab === 'pending' && 'You have no pending connection requests at the moment'}
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            {getCurrentData().map((user, index) =>
              renderUserCard(
                user,
                activeTab === 'discover',
                activeTab === 'pending',
                activeTab === 'connections',
                index
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NetworkSection;