import { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Filter, ArrowLeft, UserCheck, UserX, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../constants';

interface Connection {
  id: string;
  name: string;
  title: string;
  avatar: string | null;
  type: 'student' | 'professor' | 'business';
  mutualConnections: number;
  connectedAt: string;
  userType?: string;
  canConnect?: boolean;
  reason?: string;
  retryAfter?: string;
}

interface GroupedConnections {
  students: Connection[];
  professors: Connection[];
  businesses: Connection[];
}

interface PendingRequest {
  connectionId: string;
  user: {
    id: string;
    name: string;
    title: string;
    avatar: string | null;
    type: string;
  };
  createdAt: string;
}

const ConnectionsPage = () => {
  const navigate = useNavigate();
  const [connections, setConnections] = useState<Connection[] | GroupedConnections | null>(null);
  const [potentialConnections, setPotentialConnections] = useState<Connection[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'student' | 'professor' | 'business'>('all');
  const [currentView, setCurrentView] = useState<'connections' | 'discover' | 'pending'>('connections');

  useEffect(() => {
    fetchConnections();
    fetchPotentialConnections();
    fetchPendingRequests();
  }, [filterType]);

  // Trigger search when searchTerm changes (with debounce)
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (currentView === 'discover') {
        fetchPotentialConnections();
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const fetchConnections = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/connections?type=${filterType}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      } else {
        console.error('Failed to fetch connections');
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPotentialConnections = async () => {
    try {
      const token = localStorage.getItem('token');
      const searchParam = searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : '';
      const response = await fetch(`${API_URL}/connections/potential?type=${filterType}&limit=20${searchParam}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPotentialConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Error fetching potential connections:', error);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/connections/pending`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    }
  };

  const sendConnectionRequest = async (targetUserId: string, targetUserType: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/connections/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          targetUserId,
          targetUserType
        })
      });

      if (response.ok) {
        // Remove from potential connections
        setPotentialConnections(prev => prev.filter(conn => conn.id !== targetUserId));
        alert('Connection request sent successfully!');
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to send connection request');
      }
    } catch (error) {
      console.error('Error sending connection request:', error);
      alert('Error sending connection request');
    }
  };

  const respondToRequest = async (connectionId: string, action: 'accept' | 'decline') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/connections/respond`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          connectionId,
          action
        })
      });

      if (response.ok) {
        // Remove from pending requests
        setPendingRequests(prev => prev.filter(req => req.connectionId !== connectionId));
        
        if (action === 'accept') {
          // Refresh connections
          fetchConnections();
        }
        
        alert(`Connection request ${action}ed successfully!`);
      } else {
        const error = await response.json();
        alert(error.message || `Failed to ${action} connection request`);
      }
    } catch (error) {
      console.error(`Error ${action}ing connection request:`, error);
      alert(`Error ${action}ing connection request`);
    }
  };

  // Filter connections based on search term
  const getFilteredConnections = () => {
    if (!connections) return [];
    
    if (Array.isArray(connections)) {
      return connections.filter(connection =>
        connection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        connection.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else {
      // Handle grouped connections
      const allConnections = [
        ...connections.students,
        ...connections.professors, 
        ...connections.businesses
      ];
      return allConnections.filter(connection =>
        connection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        connection.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  };

  const getFilteredPotentialConnections = () => {
    return potentialConnections.filter(connection =>
      connection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      connection.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const renderConnectionCard = (connection: Connection, showConnectButton = false) => (
    <motion.div
      key={connection.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg p-6 shadow-sm border hover:shadow-md transition-shadow"
    >
      <div className="flex items-start space-x-4">
        <img
          src={connection.avatar || `https://ui-avatars.com/api/?name=${connection.name}&background=6366f1&color=white`}
          alt={connection.name}
          className="w-16 h-16 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {connection.name}
          </h3>
          <p className="text-sm text-gray-600 mb-2">{connection.title}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 text-xs rounded-full ${
                connection.type === 'student' ? 'bg-blue-100 text-blue-800' :
                connection.type === 'professor' ? 'bg-green-100 text-green-800' :
                'bg-purple-100 text-purple-800'
              }`}>
                {connection.type === 'student' ? 'Student' :
                 connection.type === 'professor' ? 'Professor' : 'Business'}
              </span>
              {!showConnectButton && (
                <span className="text-sm text-gray-500">
                  {connection.mutualConnections} mutual connections
                </span>
              )}
            </div>
            {showConnectButton ? (
              <div className="flex flex-col items-end space-y-2">
                <button
                  onClick={() => sendConnectionRequest(connection.id, connection.userType || connection.type.toUpperCase())}
                  disabled={connection.canConnect === false}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md transition-colors ${
                    connection.canConnect === false
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                  title={connection.canConnect === false ? connection.reason : undefined}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{connection.canConnect === false ? 'Disabled' : 'Connect'}</span>
                </button>
                {connection.canConnect === false && connection.reason && (
                  <div className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded border border-yellow-200">
                    {connection.reason}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex space-x-2">
                <button className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition-colors">
                  Message
                </button>
                <button className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors">
                  View Profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderPendingRequestCard = (request: PendingRequest) => (
    <motion.div
      key={request.connectionId}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg p-6 shadow-sm border hover:shadow-md transition-shadow"
    >
      <div className="flex items-start space-x-4">
        <img
          src={request.user.avatar || `https://ui-avatars.com/api/?name=${request.user.name}&background=6366f1&color=white`}
          alt={request.user.name}
          className="w-16 h-16 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {request.user.name}
          </h3>
          <p className="text-sm text-gray-600 mb-2">{request.user.title}</p>
          <div className="flex items-center justify-between">
            <span className={`px-2 py-1 text-xs rounded-full ${
              request.user.type === 'student' ? 'bg-blue-100 text-blue-800' :
              request.user.type === 'professor' ? 'bg-green-100 text-green-800' :
              'bg-purple-100 text-purple-800'
            }`}>
              {request.user.type === 'student' ? 'Student' :
               request.user.type === 'professor' ? 'Professor' : 'Business'}
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => respondToRequest(request.connectionId, 'accept')}
                className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                <span>Accept</span>
              </button>
              <button
                onClick={() => respondToRequest(request.connectionId, 'decline')}
                className="flex items-center space-x-1 px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <UserX className="w-4 h-4" />
                <span>Decline</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderCategoricalView = (groupedConnections: GroupedConnections) => (
    <div className="space-y-8">
      {groupedConnections.students.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
            Students ({groupedConnections.students.length})
          </h3>
          <div className="grid gap-4">
            {groupedConnections.students.map(connection => renderConnectionCard(connection))}
          </div>
        </div>
      )}
      
      {groupedConnections.professors.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
            Professors ({groupedConnections.professors.length})
          </h3>
          <div className="grid gap-4">
            {groupedConnections.professors.map(connection => renderConnectionCard(connection))}
          </div>
        </div>
      )}
      
      {groupedConnections.businesses.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <span className="w-3 h-3 bg-purple-500 rounded-full mr-2"></span>
            Businesses ({groupedConnections.businesses.length})
          </h3>
          <div className="grid gap-4">
            {groupedConnections.businesses.map(connection => renderConnectionCard(connection))}
          </div>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Users className="w-8 h-8 mr-3 text-indigo-600" />
                My Network
              </h1>
              <p className="text-gray-600 mt-1">
                {currentView === 'connections' && Array.isArray(connections) && `${connections.length} connections`}
                {currentView === 'connections' && !Array.isArray(connections) && connections && 
                  `${(connections.students?.length || 0) + (connections.professors?.length || 0) + (connections.businesses?.length || 0)} connections`}
                {currentView === 'discover' && `${potentialConnections.length} people to connect with`}
                {currentView === 'pending' && `${pendingRequests.length} pending requests`}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-200 p-1 rounded-lg">
          <button
            onClick={() => setCurrentView('connections')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              currentView === 'connections'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            My Connections
          </button>
          <button
            onClick={() => setCurrentView('discover')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              currentView === 'discover'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Discover People
          </button>
          <button
            onClick={() => setCurrentView('pending')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors relative ${
              currentView === 'pending'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Clock className="w-4 h-4 inline mr-1" />
            Pending Requests
            {pendingRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {pendingRequests.length}
              </span>
            )}
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search connections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          
          {(currentView === 'connections' || currentView === 'discover') && (
            <div className="flex items-center space-x-2">
              <Filter className="text-gray-400 w-5 h-5" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="student">Students</option>
                <option value="professor">Professors</option>
                <option value="business">Businesses</option>
              </select>
            </div>
          )}
        </div>

        {/* Content */}
        {currentView === 'connections' && (
          <div>
            {connections && !Array.isArray(connections) && filterType === 'all' ? (
              renderCategoricalView(connections)
            ) : (
              <div className="grid gap-4">
                {getFilteredConnections().map(connection => renderConnectionCard(connection))}
              </div>
            )}
          </div>
        )}

        {currentView === 'discover' && (
          <div className="grid gap-4">
            {getFilteredPotentialConnections().map(connection => 
              renderConnectionCard(connection, true)
            )}
          </div>
        )}

        {currentView === 'pending' && (
          <div className="grid gap-4">
            {pendingRequests.map(request => renderPendingRequestCard(request))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsPage;