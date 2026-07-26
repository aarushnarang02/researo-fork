import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Users,
  Bell,
  BarChart3,
  Bookmark,
  Settings,
  ChevronRight,
  User,
  LogOut,
  ChevronDown,
  Briefcase,
  MessageSquare
} from 'lucide-react';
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
  connections?: number;
  following?: number;
}

interface MockUser {
  name: string;
  role: string;
  connections: number;
  following: number;
  avatar: string;
}

interface ModernSidebarProps {
  currentUser?: UserData;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  refreshTrigger?: number;
}

const LEAGUE_TIERS = [
  { name: 'Bronze',   emoji: '▲', color: '#CD7C2F', min: 0    },
  { name: 'Silver',   emoji: '◆', color: '#9CA3AF', min: 300  },
  { name: 'Gold',     emoji: '★', color: '#F59E0B', min: 800  },
  { name: 'Platinum', emoji: '✦', color: '#A78BFA', min: 2000 },
  { name: 'Diamond',  emoji: '💎', color: '#67E8F9', min: 5000 },
];

function getLeagueTier(score: number) {
  return [...LEAGUE_TIERS].reverse().find(t => score >= t.min) ?? LEAGUE_TIERS[0];
}

const ModernSidebar = ({ currentUser, activeTab, onTabChange, refreshTrigger }: ModernSidebarProps) => {
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [connectionsCount, setConnectionsCount] = useState(0);
  const [activeProjectsCount, setActiveProjectsCount] = useState(0);
  const [leagueTier, setLeagueTier] = useState<typeof LEAGUE_TIERS[0] | null>(null);

  // Fetch notification count
  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');

        if (!token || !userId || !userRole) return;

        const response = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const unreadCount = data.filter((n: any) => !n.isRead).length;
          setNotificationCount(unreadCount);
        }
      } catch (error) {
        console.error('Failed to fetch notification count:', error);
      }
    };

    fetchNotificationCount();
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotificationCount, 30000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  // Fetch connections and projects count
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');

        if (!token || !userId || !userRole) {
          return;
        }

        // Fetch connections count
        const connectionsResponse = await fetch(`${API_URL}/connections`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (connectionsResponse.ok) {
          const connectionsData = await connectionsResponse.json();
          // The API returns { success, connections: { students, professors, businesses }, total }
          // We need to use the 'total' field
          if (connectionsData.total !== undefined) {
            setConnectionsCount(connectionsData.total);
          } else if (connectionsData.connections) {
            // Fallback: count all connections manually
            const { students = [], professors = [], businesses = [] } = connectionsData.connections;
            setConnectionsCount(students.length + professors.length + businesses.length);
          }
        }

        // Fetch active projects count - correct endpoint is /api/project/{userType}/{userId}/projects
        const projectsResponse = await fetch(`${API_URL}/project/${userRole}/${userId}/projects`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          // Count active projects (OPEN, ONGOING, or ACTIVE)
          const activeProjects = projectsData.filter((p: any) =>
            p.status === 'OPEN' || p.status === 'ONGOING' || p.status === 'ACTIVE'
          );
          setActiveProjectsCount(activeProjects.length);
        }
      } catch (error) {
        // Silently handle errors - stats will show 0
      }
    };

    if (currentUser) {
      fetchUserStats();
    }
  }, [currentUser]);

  // Fetch league tier for the profile badge
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    const token = localStorage.getItem('token');
    if (!userId || !userRole || !token) return;

    fetch(`${API_URL}/analysis/score/${userId}/${userRole}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => { if (d?.totalScore !== undefined) setLeagueTier(getLeagueTier(d.totalScore)); })
      .catch(() => {});
  }, [currentUser]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const dropdown = document.getElementById('user-dropdown');
      const profileButton = document.getElementById('profile-button');
      if (
        dropdown &&
        !dropdown.contains(event.target as Node) &&
        !profileButton?.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const mockUser: MockUser = {
    name: 'Sarah Anderson',
    role: 'Senior Product Designer',
    connections: 847,
    following: 2800,
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
  };

  const getUserDisplayName = () => {
    if (currentUser) {
      return currentUser.fullName || currentUser.name || currentUser.companyName || 'User';
    }
    return mockUser.name;
  };

  const getUserAvatar = () => {
    if (currentUser) {
      return currentUser.photoUrl || currentUser.imageUrl || currentUser.profileImageUrl;
    }
    return mockUser.avatar;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('fullName');
    localStorage.removeItem('companyName');
    navigate('/login');
  };

  const handleMenuItemClick = (item: { id: string; path?: string }) => {
    // These items use in-page tab switching
    if (['network', 'notifications', 'profile', 'projects', 'discussions', 'saved', 'analytics'].includes(item.id)) {
      if (onTabChange) onTabChange(item.id);
      return;
    }

    if (item.path) navigate(item.path);
    if (onTabChange) onTabChange(item.id);
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/dashboard' },
    { id: 'network', label: 'Network', icon: Users },
    { id: 'projects', label: 'Projects', icon: Briefcase, badge: activeProjectsCount > 0 ? activeProjectsCount : undefined },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notificationCount > 0 ? notificationCount : undefined },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
    { id: 'saved', label: 'Saved', icon: Bookmark },
  ];

  return (
    <motion.div
      className="w-[288px] flex-shrink-0 text-white flex flex-col overflow-y-auto overflow-x-hidden relative"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Decorative orb */}
      <div className="absolute bottom-32 left-0 w-40 h-40 rounded-full opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, #2A5555, transparent)', transform: 'translate(-40%, 0)' }} />

      {/* Logo */}
      <div className="px-6 pt-3 pb-4 relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-white/15 shadow-inner">
            <img src="/logo.svg" alt="Researo" className="h-8 w-auto" />
          </div>
          <span className="text-[1.6rem] font-cal text-white antialiased" style={{ letterSpacing: '0.1em' }}>Researo</span>
        </div>
      </div>

      {/* User Profile */}
      <div className="px-5 pb-5 relative z-10">
        <div
          className="rounded-2xl border border-white/15 overflow-hidden cursor-pointer group"
          style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.05) 100%)', backdropFilter: 'blur(12px)' }}
          onClick={() => onTabChange && onTabChange('profile')}
          title="View my profile"
        >
          {/* Top: avatar + name */}
          <div className="px-5 pt-5 pb-4 flex flex-col items-center text-center">
            {/* Avatar ring */}
            <div
              className="relative mb-3"
            >
              <div
                className="w-20 h-20 rounded-full p-[3px] transition-all group-hover:scale-105"
                style={{ background: leagueTier ? `linear-gradient(135deg, ${leagueTier.color}, ${leagueTier.color}55)` : 'rgba(255,255,255,0.3)' }}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-[#0D2020]">
                  <img
                    src={getUserAvatar()}
                    alt={getUserDisplayName()}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              {/* League badge */}
              {leagueTier && (
                <div
                  title={`${leagueTier.name} League`}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-sm shadow-lg border-2 border-[#0D2020] select-none"
                  style={{ background: leagueTier.color }}
                >
                  {leagueTier.emoji}
                </div>
              )}
            </div>

            <h3 className="font-bold text-white text-[1.38rem] leading-tight group-hover:text-white/90 transition-colors">
              {getUserDisplayName()}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-white/60 text-[1.09rem] capitalize">{currentUser?.role || mockUser.role}</span>
              {leagueTier && (
                <span
                  className="text-[0.92rem] font-bold px-2.5 py-0.5 rounded-full"
                  style={{ background: `${leagueTier.color}25`, color: leagueTier.color }}
                >
                  {leagueTier.name}
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="mx-5 border-t border-white/10" />

          {/* Stats */}
          <div className="flex">
            <div className="flex-1 flex flex-col items-center py-4">
              <span className="text-[1.73rem] font-bold text-white font-cal leading-none">{connectionsCount}</span>
              <span className="text-white/50 text-[0.83rem] mt-1.5 tracking-wide uppercase">Connections</span>
            </div>
            <div className="w-px bg-white/10 my-3" />
            <div className="flex-1 flex flex-col items-center py-4">
              <span className="text-[1.73rem] font-bold text-white font-cal leading-none">{activeProjectsCount}</span>
              <span className="text-white/50 text-[0.83rem] mt-1.5 tracking-wide uppercase">Projects</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-5 space-y-1.5 relative z-10 overflow-y-auto">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + index * 0.05, ease: 'easeOut' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleMenuItemClick(item)}
              className={`w-full flex items-center space-x-3 px-4 py-4 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-[#F5A623] text-white shadow-lg font-semibold'
                  : 'text-white/75 hover:text-white hover:bg-white/15'
              }`}
            >
              <Icon className={`h-[1.44rem] w-[1.44rem] shrink-0 stroke-[2.5] ${isActive ? 'text-white' : 'text-white/70 group-hover:text-white'}`} />
              <span className={`flex-1 text-left text-[1.13rem] ${isActive ? 'font-bold tracking-tight text-white' : 'font-medium'}`}>{item.label}</span>
              {item.badge && (
                <motion.span
                  key={item.badge}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className={`text-sm px-2.5 py-0.5 rounded-full font-semibold min-w-[24px] text-center ${isActive ? 'bg-white/30 text-white' : 'bg-white/25 text-white'}`}
                >
                  {item.badge}
                </motion.span>
              )}
              {isActive && <ChevronRight className="h-[1.21rem] w-[1.21rem] text-white stroke-[2.5] shrink-0" />}
            </motion.button>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="px-5 py-4 relative z-10 border-t border-white/10">
        <div className="relative">
          <button
            id="profile-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-white/75 hover:text-white hover:bg-white/15 transition-all duration-200 group"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white/20 flex items-center justify-center">
              {getUserAvatar() ? (
                <img
                  src={getUserAvatar()}
                  alt={getUserDisplayName()}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-white" />
              )}
            </div>
            <div className="flex-1 text-left">
              <div className="font-bold text-white text-[1.17rem] leading-tight">
                {getUserDisplayName()}
              </div>
              <div className="text-white/60 text-[0.93rem]">
                {currentUser?.role ? currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1) : 'User'}
              </div>
            </div>
            <motion.span animate={{ rotate: showUserMenu ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown className="h-[0.98rem] w-[0.98rem]" />
            </motion.span>
          </button>

          {/* Dropdown Menu */}
          <AnimatePresence>
          {showUserMenu && (
            <motion.div
              id="user-dropdown"
              className="absolute bottom-full left-4 right-4 mb-2 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50"
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <button
                onClick={() => {
                  if (onTabChange) {
                    onTabChange('profile');
                  }
                  setShowUserMenu(false);
                }}
                className="w-full px-4 py-3 text-left text-[1.09rem] font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-700 flex items-center space-x-3 transition-colors"
              >
                <User className="h-[1.21rem] w-[1.21rem]" />
                <span>View Profile</span>
              </button>
              <button
                onClick={() => {
                  navigate('/settings');
                  setShowUserMenu(false);
                }}
                className="w-full px-4 py-3 text-left text-[1.09rem] font-medium text-gray-700 hover:bg-amber-50 hover:text-amber-700 flex items-center space-x-3 transition-colors"
              >
                <Settings className="h-[1.21rem] w-[1.21rem]" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-gray-100"></div>
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-[1.09rem] font-medium text-amber-600 hover:bg-amber-50 hover:text-amber-700 flex items-center space-x-3 transition-colors"
              >
                <LogOut className="h-[1.21rem] w-[1.21rem]" />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

export default ModernSidebar;