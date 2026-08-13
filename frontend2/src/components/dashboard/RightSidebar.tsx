import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Users, 
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { API_URL } from '../../constants';

interface UserData {
  id: string;
  role: 'student' | 'professor' | 'business';
}

interface RightSidebarProps {
  currentUser: UserData;
}

interface TrendingTopic {
  id: string;
  title: string;
  posts: number;
  category: string;
  type?: 'project' | 'discussion';
  score?: number;
}

interface SuggestedConnection {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  mutualConnections: number;
  role: string;
  reason?: string;
  matchType?: string;
}

const RightSidebar = ({ }: RightSidebarProps) => {
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [suggestedConnections, setSuggestedConnections] = useState<SuggestedConnection[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isLoadingTrending, setIsLoadingTrending] = useState(false);

  // Fetch suggested connections from API
  useEffect(() => {
    const fetchSuggestions = async () => {
      setIsLoadingSuggestions(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setIsLoadingSuggestions(false);
          return;
        }

        const response = await fetch(`${API_URL}/suggestions/connections`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setSuggestedConnections(data.suggestions || []);
        } else {
          const errorText = await response.text();
          console.error('Failed to fetch suggestions:', response.status, errorText);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    fetchSuggestions();
  }, []);

  // Fetch trending topics from API
  useEffect(() => {
    const fetchTrendingTopics = async () => {
      setIsLoadingTrending(true);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setIsLoadingTrending(false);
          return;
        }

        const response = await fetch(`${API_URL}/trending/topics`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          setTrendingTopics(data.trends || []);
        } else {
          console.error('Failed to fetch trending topics');
          setTrendingTopics([]);
        }
      } catch (error) {
        console.error('Error fetching trending topics:', error);
        setTrendingTopics([]);
      } finally {
        setIsLoadingTrending(false);
      }
    };

    fetchTrendingTopics();
  }, []);

  const handleConnect = async (targetUserId: string, targetUserRole: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/suggestions/connect`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          targetUserId,
          targetUserRole
        })
      });

      if (response.ok) {
        setSuggestedConnections(prev => 
          prev.filter(conn => conn.id !== targetUserId)
        );
      } else {
        console.error('Failed to send connection request');
      }
    } catch (error) {
      console.error('Error sending connection request:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Trending Now - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-indigo-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">Trending Now</h3>
          </div>
        </div>
        <div className="p-6 space-y-4">
          {isLoadingTrending ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : trendingTopics.length > 0 ? (
            <>
              {trendingTopics.slice(0, 5).map((topic, index) => (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="cursor-pointer hover:bg-purple-50 p-3 rounded-lg transition-colors border border-transparent hover:border-purple-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-semibold text-purple-600">#{index + 1}</span>
                        <span className="text-sm font-semibold text-gray-900 line-clamp-1">{topic.title}</span>
                      </div>
                      <p className="text-sm text-gray-600">{topic.posts.toLocaleString()} posts today</p>
                    </div>
                  </div>
                </motion.div>
              ))}
              <Link
                to="/trending"
                className="block text-center py-2 text-sm text-purple-600 hover:text-purple-700 font-semibold"
              >
                See all trending
              </Link>
            </>
          ) : (
            // Mock trending data for demonstration
            <div className="space-y-4">
              {['#AIInnovation', '#RemoteWork2026', '#ProductDesign', '#TechLeadership'].map((topic, index) => (
                <motion.div
                  key={topic}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="cursor-pointer hover:bg-purple-50 p-3 rounded-lg transition-colors border border-transparent hover:border-purple-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-semibold text-purple-600">#{index + 1}</span>
                        <span className="text-sm font-semibold text-gray-900">{topic}</span>
                      </div>
                      <p className="text-sm text-gray-600">{Math.floor(Math.random() * 50) + 10}K posts today</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* People You May Know - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 text-lg">People you may know</h3>
          </div>
        </div>
        <div className="p-6 space-y-4">
          {isLoadingSuggestions ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse flex space-x-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : suggestedConnections.length > 0 ? (
            <>
              {suggestedConnections.slice(0, 3).map((connection) => (
                <motion.div
                  key={connection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center overflow-hidden">
                    {connection.avatar ? (
                      <img
                        src={connection.avatar}
                        alt={connection.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white font-semibold">
                        {connection.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">
                      {connection.name}
                    </h4>
                    <p className="text-sm text-gray-600 line-clamp-1 mb-2">
                      {connection.title}
                    </p>
                    <button
                      onClick={() => handleConnect(connection.id, connection.role)}
                      className="flex items-center space-x-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Connect</span>
                    </button>
                  </div>
                </motion.div>
              ))}
              <Link
                to="/network"
                className="block text-center py-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
              >
                See all recommendations
              </Link>
            </>
          ) : (
            // Mock suggestions for demonstration
            <div className="space-y-4">
              {[
                { name: 'Alex Martinez', title: 'UX Designer at Google', initial: 'A' },
                { name: 'Jessica Wong', title: 'Product Manager at Meta', initial: 'J' },
                { name: 'Marcus Johnson', title: 'Engineering Manager', initial: 'M' }
              ].map((person, index) => (
                <motion.div
                  key={person.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">{person.initial}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 text-sm line-clamp-1">
                      {person.name}
                    </h4>
                    <p className="text-sm text-gray-600 line-clamp-1 mb-2">
                      {person.title}
                    </p>
                    <button className="flex items-center space-x-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
                      <Plus className="h-4 w-4" />
                      <span>Connect</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Your Impact This Week */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
          <h3 className="font-semibold text-gray-900 text-lg">Your Impact This Week</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-3 gap-4 text-center mb-6">
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-2xl font-semibold text-purple-600">15</p>
              <p className="text-xs text-gray-600 font-medium">Publications</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-semibold text-blue-600">89</p>
              <p className="text-xs text-gray-600 font-medium">Connections</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-semibold text-green-600">4.8</p>
              <p className="text-xs text-gray-600 font-medium">H-Index</p>
            </div>
          </div>
          <button className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-sm">
            View Detailed Analytics
          </button>
        </div>
      </div>
    </div>
  );
};

export default RightSidebar;