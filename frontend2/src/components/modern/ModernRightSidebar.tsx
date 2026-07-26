import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { TrendingUp, Users, Plus, ArrowRight, Briefcase, MessageCircle, Check } from 'lucide-react';
import { API_URL } from '../../constants';
import GoogleAdSense from '../ads/GoogleAdSense';

interface TrendingProject {
  id: string;
  topic?: string;
  title?: string;
  name?: string;
  description?: string;
  applications?: number;
  posts?: number;
  category?: string;
  type?: string;
}

interface TrendingDiscussion {
  id: string;
  title: string;
  replies?: number;
  posts?: number;
  category?: string;
  metadata?: {
    upvotes?: number;
    answerCount?: number;
  };
}

interface SuggestedConnection {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  title?: string;
  role?: string;
  avatar?: string;
  imageUrl?: string;
  photoUrl?: string;
  profileImageUrl?: string;
  university?: string;
  connected: boolean;
}

interface ModernRightSidebarProps {
  activeTab?: string;
  onNavigateToDiscover?: () => void;
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  currentUser?: any;
}

const ModernRightSidebar: React.FC<ModernRightSidebarProps> = ({ activeTab, onNavigateToDiscover, onViewProfile, currentUser }) => {
  const [connections, setConnections] = useState<SuggestedConnection[]>([]);
  const [trendingProjects, setTrendingProjects] = useState<TrendingProject[]>([]);
  const [trendingDiscussions, setTrendingDiscussions] = useState<TrendingDiscussion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch when user is authenticated
    if (currentUser) {
      fetchTrendingData();
      fetchSuggestedConnections();
    }
  }, [currentUser]);

  const fetchTrendingData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Fetch trending topics (projects + discussions)
      const response = await fetch(`${API_URL}/trending/topics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const trends = data.trends || [];

        // Separate projects and discussions - max 2 projects and 1 discussion (3 total)
        const projects = trends.filter((item: any) => item.type === 'project').slice(0, 2);
        const discussions = trends.filter((item: any) => item.type === 'discussion').slice(0, 1);

        setTrendingProjects(projects);
        setTrendingDiscussions(discussions);
      } else {
        // Set empty arrays - no fallback data
        setTrendingProjects([]);
        setTrendingDiscussions([]);
      }
    } catch (error) {
      // Set empty arrays - no fallback data
      setTrendingProjects([]);
      setTrendingDiscussions([]);
    }
    setLoading(false);
  };

  const fetchSuggestedConnections = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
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
        const suggestions = data.suggestions || [];
        setConnections(suggestions.slice(0, 3).map((user: any) => ({
          ...user,
          connected: false,
        })));
      } else {
        // Set empty array - no fallback data
        setConnections([]);
      }
    } catch (error) {
      // Set empty array - no fallback data
      setConnections([]);
    }
  };

  const handleConnect = async (id: string) => {
    const person = connections.find(c => c.id === id);
    if (!person) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    // Optimistically mark as connected
    setConnections(prev => prev.map(c => c.id === id ? { ...c, connected: true } : c));

    try {
      const response = await fetch(`${API_URL}/connections/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          targetUserId: id,
          targetUserType: (person.role || 'student').toUpperCase()
        })
      });

      if (response.ok) {
        toast.success('Connection request sent!');
        // Remove from list after short delay so user sees the "Sent" state
        setTimeout(() => {
          setConnections(prev => prev.filter(c => c.id !== id));
        }, 1500);
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.message || 'Failed to send request');
        // Revert optimistic update
        setConnections(prev => prev.map(c => c.id === id ? { ...c, connected: false } : c));
      }
    } catch {
      toast.error('Failed to send request');
      setConnections(prev => prev.map(c => c.id === id ? { ...c, connected: false } : c));
    }
  };

  const getDisplayName = (person: SuggestedConnection) => {
    return person.fullName || person.name || person.companyName || 'Unknown User';
  };

  const getDisplayTitle = (person: SuggestedConnection) => {
    if (person.title) return person.title;
    if (person.role === 'professor') {
      return `Professor at ${person.university || 'University'}`;
    } else if (person.role === 'business') {
      return person.companyName || 'Business';
    } else if (person.role === 'student') {
      return `Student at ${person.university || 'University'}`;
    }
    return person.role || 'User';
  };

  const getAvatarUrl = (person: SuggestedConnection) => {
    return person.avatar || person.imageUrl || person.photoUrl || person.profileImageUrl;
  };

  return (
    <div className="space-y-6">
      {/* Trending Now */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white rounded-3xl overflow-hidden border border-gray-200">
        <div className="p-4 border-b border-orange-100" style={{ background: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)' }}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
              <TrendingUp className="h-[1.3rem] w-[1.3rem] text-white" />
            </div>
            <h2 className="text-[1.24rem] font-cal text-orange-900 tracking-[0.2em]">Trending Now</h2>
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-4 bg-gray-200 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : trendingProjects.length === 0 && trendingDiscussions.length === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <TrendingUp className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-[1.09rem]">No trending topics yet</p>
              <p className="text-[0.83rem] text-gray-400 mt-1">Check back later for updates</p>
            </div>
          ) : (
            <>
              {/* Trending Projects */}
              {trendingProjects.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-[0.83rem] font-semibold text-orange-600 flex items-center uppercase tracking-wide">
                    <Briefcase className="w-[1.21rem] h-[1.21rem] mr-1.5" />
                    Hot Projects
                  </h3>
                  {trendingProjects.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.08, ease: 'easeOut' }}
                      className="group cursor-pointer hover:bg-orange-50 rounded-lg p-2 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <span className="text-[1.13rem] font-bold text-orange-500">#{index + 1}</span>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-[1.13rem] group-hover:text-amber-600 transition-colors line-clamp-1">
                            {project.title || project.topic || project.name || 'Untitled Project'}
                          </p>
                          <p className="text-[0.83rem] text-gray-600 mt-1">
                            {project.applications || project.posts || 0} {project.applications ? 'applications' : 'posts'} • {project.category || project.type || 'project'}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Trending Discussions */}
              {trendingDiscussions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-[0.83rem] font-semibold text-purple-600 flex items-center uppercase tracking-wide">
                    <MessageCircle className="w-[1.21rem] h-[1.21rem] mr-1.5" />
                    Hot Discussions
                  </h3>
                  {trendingDiscussions.map((discussion, index) => (
                    <motion.div
                      key={discussion.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.16 + index * 0.08, ease: 'easeOut' }}
                      className="group cursor-pointer hover:bg-purple-50 rounded-lg p-2 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <span className="text-[1.13rem] font-bold text-purple-500">#{index + 1}</span>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-[1.13rem] group-hover:text-amber-600 transition-colors line-clamp-1">
                            {discussion.title}
                          </p>
                          <p className="text-[0.83rem] text-gray-600 mt-1">
                            {discussion.replies || discussion.posts || discussion.metadata?.answerCount || 0} replies
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              <button className="w-full mt-2 text-[1.09rem] text-orange-600 hover:text-orange-700 font-semibold flex items-center justify-center space-x-1 py-2 hover:bg-orange-50 rounded-xl transition-all duration-200">
                <span>See all trends</span>
                <ArrowRight className="h-[1.21rem] w-[1.21rem]" />
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* People You May Know - Show only when NOT on network tab */}
      {activeTab !== 'network' ? (
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
          className="bg-white rounded-3xl overflow-hidden border border-gray-200">
          <div className="p-4 border-b border-blue-100" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' }}>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>
                <Users className="h-[1.3rem] w-[1.3rem] text-white" />
              </div>
              <h2 className="text-[1.24rem] font-cal text-blue-900 tracking-[0.2em]">People you may know</h2>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : connections.length > 0 ? (
              connections.map((person, index) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.08, ease: 'easeOut' }}
                  className="group cursor-pointer hover:bg-blue-50 rounded-lg p-2 transition-colors flex items-center space-x-3"
                >
                  <div className="relative">
                    <div
                      className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden cursor-pointer"
                      onClick={() => onViewProfile && person.role && onViewProfile(person.id, person.role as 'student' | 'professor' | 'business')}
                    >
                      {getAvatarUrl(person) ? (
                        <img
                          src={getAvatarUrl(person)}
                          alt={getDisplayName(person)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-amber-100 flex items-center justify-center">
                          <span className="text-amber-600 font-semibold text-[1.13rem]">
                            {getDisplayName(person)[0]?.toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="font-semibold text-gray-900 text-[1.13rem] truncate group-hover:text-amber-600 transition-colors cursor-pointer"
                      onClick={() => onViewProfile && person.role && onViewProfile(person.id, person.role as 'student' | 'professor' | 'business')}
                    >
                      {getDisplayName(person)}
                    </p>
                    <p className="text-[0.83rem] text-gray-600 truncate">
                      {getDisplayTitle(person)}
                    </p>
                  </div>

                  <motion.button
                    onClick={() => handleConnect(person.id)}
                    disabled={person.connected}
                    whileHover={!person.connected ? { scale: 1.07 } : {}}
                    whileTap={!person.connected ? { scale: 0.93 } : {}}
                    className={`px-4 py-2 rounded-full text-[0.92rem] font-semibold transition-all duration-200 ${
                      person.connected
                        ? 'bg-green-100 text-green-700 cursor-default'
                        : 'text-white shadow-sm'
                    }`}
                    style={!person.connected ? { background: 'linear-gradient(135deg, #3b82f6, #2563eb)' } : {}}
                  >
                    {person.connected ? (
                      <div className="flex items-center space-x-1">
                        <Check className="h-[1.09rem] w-[1.09rem]" />
                        <span>Sent</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1">
                        <Plus className="h-[1.09rem] w-[1.09rem]" />
                        <span>Connect</span>
                      </div>
                    )}
                  </motion.button>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-[1.09rem]">No suggestions available</p>
              </div>
            )}

            <button
              onClick={onNavigateToDiscover}
              className="w-full mt-2 text-[1.09rem] text-blue-600 hover:text-blue-700 font-semibold flex items-center justify-center space-x-1 py-2 hover:bg-blue-50 rounded-xl transition-all duration-200"
            >
              <span>View all suggestions</span>
              <ArrowRight className="h-[1.21rem] w-[1.21rem]" />
            </button>
          </div>
        </motion.div>
      ) : (
        /* Show AdSense instead when on Network tab */
        <div className="bg-white rounded-3xl overflow-hidden p-6" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
          <div className="text-center mb-3">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Advertisement</p>
          </div>
          <GoogleAdSense
            client="ca-pub-XXXXXXXXXXXXXXXX"
            slot="XXXXXXXXXX"
            format="auto"
            responsive={true}
            style={{ minHeight: '250px' }}
          />
          <div className="text-center mt-3">
            <p className="text-xs text-gray-400">Sponsored content</p>
          </div>
        </div>
      )}

      {/* Google AdSense Ad */}
      <div className="bg-white rounded-3xl overflow-hidden p-6" style={{ boxShadow: '0 1px 5px -4px rgba(19,19,22,0.7), 0 0 0 1px rgba(34,42,53,0.08), 0 4px 8px rgba(34,42,53,0.05)' }}>
        <div className="text-center mb-3">
          <p className="text-xs text-gray-500 uppercase tracking-wider">Advertisement</p>
        </div>
        <GoogleAdSense
          client="ca-pub-XXXXXXXXXXXXXXXX"
          slot="XXXXXXXXXX"
          format="auto"
          responsive={true}
          style={{ minHeight: '250px' }}
        />
        <div className="text-center mt-3">
          <p className="text-xs text-gray-400">Sponsored content</p>
        </div>
      </div>
    </div>
  );
};

export default ModernRightSidebar;