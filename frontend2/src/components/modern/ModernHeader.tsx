import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { API_URL } from '../../constants';

interface ModernHeaderProps {
  onViewProfile?: (userId: string, userRole: 'student' | 'professor' | 'business') => void;
  onViewAllSearchResults?: (query: string, results: any) => void;
}

const ModernHeader: React.FC<ModernHeaderProps> = ({ onViewProfile, onViewAllSearchResults }) => {
  const navigate = useNavigate();
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Handle clicking outside search
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      const timer = setTimeout(() => {
        performSearch(searchQuery);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults(null);
      setShowSearchResults(false);
    }
  }, [searchQuery]);

  const performSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/search?q=${encodeURIComponent(query)}&limit=20`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results);
        setShowSearchResults(true);
      } else {
        console.error('Search failed:', response.status);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultClick = (result: any, type: string) => {
    setShowSearchResults(false);
    setSearchQuery('');

    // Navigate based on result type
    if (type === 'users') {
      // Use onViewProfile callback if provided, otherwise navigate
      if (onViewProfile) {
        onViewProfile(result.id, result.type as 'student' | 'professor' | 'business');
      } else {
        if (result.type === 'student') {
          navigate(`/student-profile/${result.id}`);
        } else if (result.type === 'professor') {
          navigate(`/professor-profile/${result.id}`);
        } else if (result.type === 'business') {
          navigate(`/business-profile/${result.id}`);
        }
      }
    } else if (type === 'projects') {
      navigate(`/projects/${result.id}`);
    } else if (type === 'discussions') {
      navigate(`/discussions/${result.id}`);
    } else if (type === 'blogs') {
      navigate(`/blogs/${result.id}`);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setShowSearchResults(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      // Navigate to search page with all results
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      clearSearch();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl" style={{ borderBottom: '1px solid rgba(245,166,35,0.12)', boxShadow: '0 1px 12px rgba(28,61,61,0.08)' }}>
      <div className="max-w-full mx-auto px-8 py-4 pr-6">
        <div className="flex items-center justify-between">
          {/* Search Bar */}
          <div className="flex-1 max-w-2xl relative" ref={searchContainerRef}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for people, jobs, companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                onFocus={() => searchResults && setShowSearchResults(true)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-amber-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-300 transition-all duration-200 text-gray-900 placeholder-gray-400"
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            <AnimatePresence>
              {showSearchResults && searchResults && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto"
                >
                  {isSearching ? (
                    <div className="p-4 text-center text-gray-500">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-500 mx-auto"></div>
                      <p className="mt-2 text-sm">Searching...</p>
                    </div>
                  ) : (
                    <>
                      {/* Users */}
                      {searchResults.users && searchResults.users.length > 0 && (
                        <div className="p-2">
                          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">
                            People
                          </h3>
                          {searchResults.users.slice(0, 3).map((user: any) => (
                            <button
                              key={user.id}
                              onClick={() => handleSearchResultClick(user, 'users')}
                              className="w-full flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                            >
                              <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center overflow-hidden">
                                {user.avatar ? (
                                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-white text-xs font-medium">
                                    {user.name.charAt(0).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user.subtitle}</p>
                                <span className="text-xs text-amber-600 capitalize">{user.type}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Projects */}
                      {searchResults.projects && searchResults.projects.length > 0 && (
                        <div className="p-2 border-t border-gray-100">
                          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">
                            Projects
                          </h3>
                          {searchResults.projects.slice(0, 3).map((project: any) => (
                            <button
                              key={project.id}
                              onClick={() => handleSearchResultClick(project, 'projects')}
                              className="w-full flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                            >
                              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">P</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{project.title}</p>
                                <p className="text-xs text-gray-500 line-clamp-2">{project.content}</p>
                                <p className="text-xs text-amber-600 mt-1">{project.category}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Discussions */}
                      {searchResults.discussions && searchResults.discussions.length > 0 && (
                        <div className="p-2 border-t border-gray-100">
                          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-2 py-1">
                            Discussions
                          </h3>
                          {searchResults.discussions.slice(0, 3).map((discussion: any) => (
                            <button
                              key={discussion.id}
                              onClick={() => handleSearchResultClick(discussion, 'discussions')}
                              className="w-full flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
                            >
                              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">D</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{discussion.title}</p>
                                <p className="text-xs text-gray-500 line-clamp-2">{discussion.description}</p>
                                <p className="text-xs text-purple-600 mt-1">{discussion.category}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* No Results */}
                      {searchResults.total === 0 && (
                        <div className="p-4 text-center text-gray-500">
                          <p className="text-sm">No results found for "{searchQuery}"</p>
                        </div>
                      )}

                      {/* View All Results */}
                      {searchResults.total > 0 && (
                        <div className="p-2 border-t border-gray-100">
                          <button
                            onClick={() => {
                              if (onViewAllSearchResults) {
                                onViewAllSearchResults(searchQuery, searchResults);
                                clearSearch();
                              } else {
                                navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                                clearSearch();
                              }
                            }}
                            className="w-full p-2 text-sm text-amber-600 hover:bg-amber-50 rounded-lg transition-colors text-center"
                          >
                            View all {searchResults.total} results
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </header>
  );
};

export default ModernHeader;