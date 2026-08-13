import { Link, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Briefcase, 
  BookOpen, 
  Calendar, 
  MessageCircle,
  User,
  Award,
  Building,
  TrendingUp,
  Archive,
  BarChart3
} from 'lucide-react';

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
  bio?: string;
  connections?: number;
  posts?: number;
}

interface LeftSidebarProps {
  currentUser: UserData;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const LeftSidebar = ({ currentUser, activeTab, onTabChange }: LeftSidebarProps) => {
  const navigate = useNavigate();
  
  const handleMenuItemClick = (item: { id: string; path: string }) => {
    // For navigation to different pages, use navigate
    if (item.path && item.path !== '/dashboard') {
      navigate(item.path);
    } else {
      // For dashboard internal tabs, use onTabChange
      onTabChange(item.id);
    }
  };
  
  const getUserDisplayName = () => {
    return currentUser.fullName || currentUser.name || currentUser.companyName || 'User';
  };

  const getUserAvatar = () => {
    return currentUser.photoUrl || currentUser.imageUrl || currentUser.profileImageUrl;
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/dashboard' },
    { id: 'network', label: 'My Network', icon: Users, path: '/connections' },
    { id: 'projects', label: 'Projects', icon: Briefcase, path: '/projects' },
    { id: 'research', label: 'Research Hub', icon: BookOpen, path: '/research' },
    { id: 'discussions', label: 'Discussions', icon: MessageCircle, path: '/discussions' },
    { id: 'webinars', label: 'Webinars', icon: Calendar, path: '/webinars' },
    { id: 'achievements', label: 'Achievements', icon: Award, path: '/achievements' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'saved', label: 'Saved', icon: Archive, path: '/saved' },
  ];

  const getRoleSpecificItems = () => {
    switch (currentUser.role) {
      case 'student':
        return [
          { id: 'opportunities', label: 'Opportunities', icon: TrendingUp, path: '/opportunities' },
          { id: 'mentorship', label: 'Find Mentors', icon: User, path: '/mentors' },
        ];
      case 'professor':
        return [
          { id: 'students', label: 'My Students', icon: User, path: '/my-students' },
          { id: 'publications', label: 'Publications', icon: BookOpen, path: '/publications' },
        ];
      case 'business':
        return [
          { id: 'partnerships', label: 'Partnerships', icon: Building, path: '/partnerships' },
          { id: 'talent', label: 'Find Talent', icon: Users, path: '/talent' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="space-y-4">
      {/* User Profile Card - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Purple Header Background */}
        <div className="h-20 bg-gradient-to-r from-purple-600 to-indigo-700"></div>
        
        {/* Profile Info */}
        <div className="px-6 pb-6 -mt-10">
          <div className="relative">
            <div className="w-20 h-20 bg-white rounded-full border-4 border-white overflow-hidden mx-auto shadow-lg">
              {getUserAvatar() ? (
                <img
                  src={getUserAvatar()}
                  alt={getUserDisplayName()}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-white text-2xl font-semibold">
                    {getUserDisplayName().charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          <div className="text-center mt-3">
            <h3 className="font-semibold text-gray-900 text-lg">
              {getUserDisplayName()}
            </h3>
            <p className="text-sm text-gray-600 capitalize font-medium">
              {currentUser.role}
            </p>
            {currentUser.bio && (
              <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                {currentUser.bio}
              </p>
            )}
          </div>

          {/* Stats Row */}
          <div className="flex justify-center space-x-8 mt-6 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-xl font-semibold text-purple-600">
                {currentUser.connections || 0}
              </p>
              <p className="text-xs text-gray-500 font-medium">Connections</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-semibold text-purple-600">
                {currentUser.posts || 0}
              </p>
              <p className="text-xs text-gray-500 font-medium">Posts</p>
            </div>
          </div>

          <Link
            to={`/${currentUser.role}-profile`}
            className="block w-full mt-5 text-center py-2.5 text-sm font-semibold text-purple-700 hover:text-purple-800 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
          >
            View Profile
          </Link>
        </div>
      </div>

      {/* Navigation Menu - LinkedIn Style */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuItemClick(item)}
                  className={`w-full flex items-center space-x-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-purple-50 text-purple-700 border-l-4 border-purple-600'
                      : 'text-gray-700 hover:text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-purple-700' : 'text-gray-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            
            {/* Role-specific items */}
            {getRoleSpecificItems().length > 0 && (
              <>
                <div className="my-4 border-t border-gray-200"></div>
                {getRoleSpecificItems().map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuItemClick(item)}
                      className={`w-full flex items-center space-x-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-purple-50 text-purple-700 border-l-4 border-purple-600'
                          : 'text-gray-700 hover:text-purple-700 hover:bg-purple-50'
                      }`}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? 'text-purple-700' : 'text-gray-500'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Quick Stats Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h4 className="font-semibold text-gray-900 text-lg mb-4">Your Analytics</h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Profile Views</span>
            <span className="text-lg font-semibold text-purple-600">24</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Post Impressions</span>
            <span className="text-lg font-semibold text-blue-600">156</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
            <span className="text-sm font-medium text-gray-700">Search Appearances</span>
            <span className="text-lg font-semibold text-green-600">8</span>
          </div>
        </div>
        <button className="w-full mt-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-sm">
          View Full Analytics
        </button>
      </div>
    </div>
  );
};

export default LeftSidebar;