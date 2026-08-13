import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  BookOpen,
  ArrowRight,
  ExternalLink,
  Clock,
  MapPin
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

interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  type: 'webinar' | 'conference' | 'workshop';
}

const RightSidebar = ({ currentUser }: RightSidebarProps) => {
  // TODO: currentUser parameter will be used for personalized content
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [suggestedConnections, setSuggestedConnections] = useState<SuggestedConnection[]>([]);
  const [upcomingEvents] = useState<UpcomingEvent[]>([]);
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
          const errorText = await response.text();
          console.error('Failed to fetch trending topics:', response.status, errorText);
          // Fallback to empty array instead of mock data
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
        // Remove the connected user from suggestions
        setSuggestedConnections(prev => 
          prev.filter(conn => conn.id !== targetUserId)
        );
        // Connection request sent successfully
      } else {
        console.error('Failed to send connection request');
      }
    } catch (error) {
      console.error('Error sending connection request:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Trending Topics - LinkedIn Style */}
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
              {[...Array(3)].map((_, i) => (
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
                        <span className="text-sm font-semibold text-gray-900">{topic.title}</span>
                      </div>
                      <p className="text-sm text-gray-600">{topic.posts.toLocaleString()} posts today</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </>
          ) : (
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">
                        {topic.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {topic.posts} {topic.type === 'project' ? 'projects' : 'discussions'} â€¢ {topic.category}
                      </p>
                    </div>
                    <span className="text-xs text-blue-600 font-medium">
                      #{index + 1}
                    </span>
                  </div>
                </motion.div>
              ))}
              <Link
                to="/trending"
                className="block text-center py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                See all trending topics
              </Link>
            </>
          ) : (
            <div className="text-center py-6">
              <TrendingUp className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No trending topics yet</p>
              <p className="text-xs text-gray-400">Check back later for updates</p>
            </div>
          )}
        </div>
      </div>

      {/* Suggested Connections */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">
              People You May Know
            </h3>
            <Users className="h-4 w-4 text-gray-400" />
          </div>
        </div>
        <div className="p-4 space-y-4">
          {isLoadingSuggestions ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-3 animate-pulse">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  <div className="w-16 h-6 bg-gray-200 rounded-full"></div>
                </div>
              ))}
            </div>
          ) : suggestedConnections.length > 0 ? (
            suggestedConnections.slice(0, 3).map((person) => (
              <div key={person.id} className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center overflow-hidden">
                  {person.avatar ? (
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-sm font-medium">
                      {person.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {person.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {person.title}
                  </p>
                  {person.reason && (
                    <p className="text-xs text-blue-600">
                      {person.reason}
                    </p>
                  )}
                </div>
                <button 
                  onClick={() => handleConnect(person.id, person.role)}
                  className="px-3 py-1 text-xs font-medium text-blue-600 border border-blue-600 rounded-full hover:bg-blue-50 transition-colors"
                >
                  Connect
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-4">
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No suggestions available</p>
            </div>
          )}
          <Link
            to="/dashboard?tab=suggestions"
            className="block text-center py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View all suggestions
          </Link>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">
              Upcoming Events
            </h3>
            <Calendar className="h-4 w-4 text-gray-400" />
          </div>
        </div>
        <div className="p-4 space-y-4">
          {upcomingEvents.slice(0, 3).map((event) => (
            <div key={event.id} className="border-l-4 border-blue-600 pl-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
                    {event.title}
                  </h4>
                  <div className="mt-1 space-y-1">
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      <span>{event.date} at {event.time}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {event.attendees} attending
                    </p>
                  </div>
                </div>
                <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  Join
                </button>
              </div>
            </div>
          ))}
          <Link
            to="/events"
            className="block text-center py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View all events
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 text-sm">Quick Actions</h3>
        </div>
        <div className="p-4 space-y-2">
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4 text-gray-400" />
              <span>Start a Discussion</span>
            </div>
            <ArrowRight className="h-3 w-3 text-gray-400" />
          </button>
          
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-gray-400" />
              <span>Find Collaborators</span>
            </div>
            <ArrowRight className="h-3 w-3 text-gray-400" />
          </button>
          
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>Schedule Meeting</span>
            </div>
            <ArrowRight className="h-3 w-3 text-gray-400" />
          </button>
          
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center space-x-2">
              <ExternalLink className="h-4 w-4 text-gray-400" />
              <span>Share Research</span>
            </div>
            <ArrowRight className="h-3 w-3 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Research Stats */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-4 text-white">
        <h3 className="font-semibold text-sm mb-3">Your Research Impact</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-semibold">127</p>
            <p className="text-xs opacity-80">Citations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold">15</p>
            <p className="text-xs opacity-80">Publications</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold">89</p>
            <p className="text-xs opacity-80">Connections</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold">4.8</p>
            <p className="text-xs opacity-80">H-Index</p>
          </div>
        </div>
        <button className="w-full mt-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
          View Detailed Analytics
        </button>
      </div>
    </div>
  );
};


export default RightSidebar;
