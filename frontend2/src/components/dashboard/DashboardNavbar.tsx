import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  User,
  Users,
  Settings,
  LogOut,
  Home,
  X,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationsDropdown from './NotificationsDropdown';
import UnreadMessagesDropdown from './UnreadMessagesDropdown';
import Logo from '../shared/Logo';
import { API_URL } from '../../constants';

interface UserData {
  id: string;
  name?: string;
  fullName?: string;
  companyName?: string;
  email: string;
  role: 'student' | 'professor' | 'business';
  photoUrl?: string;
  imageUrl?: string;
  profileImageUrl?: string;
}

interface DashboardNavbarProps {
  currentUser: UserData;
}

const DashboardNavbar = ({ currentUser }: DashboardNavbarProps) => {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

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

  // Fetch unread notification count
  useEffect(() => {
    fetchUnreadNotificationCount();
  }, [currentUser]);

  const fetchUnreadNotificationCount = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      
      if (!token || !userId || !userRole) {
        return;
      }

      const response = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const notifications = await response.json();
        const unreadCount = notifications.filter((n: any) => !n.isRead).length;
        setUnreadNotificationCount(unreadCount);
      }
    } catch (error) {
      console.error('Error fetching notification count:', error);
    }
  };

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
      if (result.type === 'student') {
        navigate(`/student-profile/${result.id}`);
      } else if (result.type === 'professor') {
        navigate(`/professor-profile/${result.id}`);
      } else if (result.type === 'business') {
        navigate(`/business-profile/${result.id}`);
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

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const searchContainer = document.getElementById('search-container');
      if (searchContainer && !searchContainer.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('fullName');
    localStorage.removeItem('companyName');
    navigate('/login');
  };

  const getUserDisplayName = () => {
    return currentUser.fullName || currentUser.name || currentUser.companyName || 'User';
  };

  const getUserAvatar = () => {
    return currentUser.photoUrl || currentUser.imageUrl || currentUser.profileImageUrl;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-gray-100 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo & Search */}
          <div className="flex items-center space-x-6">
            {/* Updated Logo */}
            <Logo 
              variant="default" 
              size="md" 
              showText={true}
              linkTo="/"
              className="hidden sm:flex"
            />
            {/* Compact logo for mobile */}
            <Logo 
              variant="compact" 
              size="sm" 
              showText={false}
              linkTo="/"
              className="sm:hidden"
            />
            
            {/* Search Bar - LinkedIn Style */}
            <div id="search-container" className="hidden md:block relative">
              <div className="relative">
                <div className="flex items-center bg-gray-100 hover:bg-gray-200 transition-colors rounded-lg px-4 py-2.5 w-80">
                  <Search className="h-4 w-4 text-gray-500 mr-3" />
                  <input
                    type="text"
                    placeholder="Search for people, projects, or discussions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchResults && setShowSearchResults(true)}
                    className="bg-transparent flex-1 text-sm text-gray-900 placeholder-gray-500 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      onClick={clearSearch}
                      className="ml-2 p-1 hover:bg-gray-300 rounded"
                    >
                      <X className="h-3 w-3 text-gray-500" />
                    </button>
                  )}
                </div>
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
                                </div>
                                <span className="text-xs text-amber-600 capitalize">{user.type}</span>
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
                                  <span className="text-white text-xs font-semibold">P</span>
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
                                  <span className="text-white text-xs font-semibold">D</span>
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
                                navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                                clearSearch();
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

          {/* Right Section - Navigation & User Menu */}
          <div className="flex items-center space-x-2">
            {/* Navigation Icons - LinkedIn Style */}
            <button
              onClick={() => navigate('/')}
              className="flex flex-col items-center p-3 text-gray-600 hover:text-purple-700 transition-colors rounded-lg"
              title="Home"
            >
              <Home className="h-5 w-5" />
              <span className="text-xs font-medium mt-1 hidden lg:block">Home</span>
            </button>

            <button
              onClick={() => navigate('/connections')}
              className="flex flex-col items-center p-3 text-gray-600 hover:text-purple-700 transition-colors rounded-lg"
              title="My Network"
            >
              <Users className="h-5 w-5" />
              <span className="text-xs font-medium mt-1 hidden lg:block">Network</span>
            </button>

            {/* Messages Dropdown */}
            <div className="flex flex-col items-center p-3 text-gray-600 hover:text-purple-700 transition-colors rounded-lg">
              <UnreadMessagesDropdown
                currentUser={currentUser}
                onMessageClick={(chatRoomId) => {
                  console.log('Navigate to chat:', chatRoomId);
                }}
              />
              <span className="text-xs font-medium mt-1 hidden lg:block">Messages</span>
            </div>

            {/* Notifications */}
            <div className="relative flex flex-col items-center">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="flex flex-col items-center p-3 text-gray-600 hover:text-purple-700 transition-colors rounded-lg relative"
                title="Notifications"
              >
                <div className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-medium text-xs">
                      {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium mt-1 hidden lg:block">Notifications</span>
              </button>
              <NotificationsDropdown 
                isOpen={showNotifications} 
                onClose={() => setShowNotifications(false)}
                onNotificationRead={fetchUnreadNotificationCount}
              />
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex flex-col items-center p-3 text-gray-600 hover:text-purple-700 transition-colors rounded-lg"
              >
                <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
                  {getUserAvatar() ? (
                    <img
                      src={getUserAvatar()}
                      alt={getUserDisplayName()}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-xs font-semibold">
                      {getUserDisplayName().charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium mt-1 hidden lg:block">Me</span>
              </button>

              {/* Dropdown Menu - LinkedIn Style */}
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-4 z-50"
                >
                  {/* User Info Section */}
                  <div className="px-4 pb-4 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center overflow-hidden">
                        {getUserAvatar() ? (
                          <img
                            src={getUserAvatar()}
                            alt={getUserDisplayName()}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-lg font-semibold">
                            {getUserDisplayName().charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">
                          {getUserDisplayName()}
                        </p>
                        <p className="text-sm text-gray-600 capitalize">
                          {currentUser.role}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    <button
                      onClick={() => {
                        navigate(`/${currentUser.role}-profile`);
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center space-x-3 transition-colors"
                    >
                      <User className="h-4 w-4" />
                      <span>View Profile</span>
                    </button>
                    <button
                      onClick={() => {
                        navigate('/settings');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700 flex items-center space-x-3 transition-colors"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Settings & Privacy</span>
                    </button>
                    <div className="my-2 border-t border-gray-100"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-3 text-left text-sm font-medium text-amber-600 hover:bg-amber-50 flex items-center space-x-3 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default DashboardNavbar;