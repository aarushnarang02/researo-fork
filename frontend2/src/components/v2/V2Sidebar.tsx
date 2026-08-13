import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, Users, Bell, Bookmark, Settings, User, LogOut,
  Briefcase, MessageSquare, PanelLeft
} from 'lucide-react';
import { API_URL } from '../../constants';

interface V2SidebarProps {
  isDark: boolean;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser: any;
  refreshTrigger?: number;
}

const V2Sidebar = ({
  isDark, isExpanded, onToggleExpanded,
  activeTab, onTabChange, currentUser, refreshTrigger
}: V2SidebarProps) => {
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);
  const [activeProjectsCount, setActiveProjectsCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');
        if (!token || !userId || !userRole) return;
        const res = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        if (res.ok) {
          const data = await res.json();
          setNotificationCount(data.filter((n: any) => !n.isRead).length);
        }
      } catch {}
    };
    fetchNotificationCount();
    const iv = setInterval(fetchNotificationCount, 30000);
    return () => clearInterval(iv);
  }, [refreshTrigger]);

  useEffect(() => {
    const fetchProjectsCount = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');
        if (!token || !userId || !userRole) return;
        const res = await fetch(`${API_URL}/project/${userRole}/${userId}/projects`, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        if (res.ok) {
          const data = await res.json();
          setActiveProjectsCount(
            data.filter((p: any) => p.status === 'OPEN' || p.status === 'ONGOING' || p.status === 'ACTIVE').length
          );
        }
      } catch {}
    };
    if (currentUser) fetchProjectsCount();
  }, [currentUser]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const menu = document.getElementById('v2-user-menu');
      const btn = document.getElementById('v2-user-btn');
      if (menu && !menu.contains(e.target as Node) && !btn?.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getUserDisplayName = () =>
    currentUser?.fullName || currentUser?.name || currentUser?.companyName || 'User';

  const getUserAvatar = () =>
    currentUser?.photoUrl || currentUser?.imageUrl || currentUser?.profileImageUrl;

  const handleLogout = () => {
    ['token', 'user', 'userId', 'userRole', 'fullName', 'companyName'].forEach(k =>
      localStorage.removeItem(k)
    );
    navigate('/login');
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'network', label: 'Network', icon: Users },
    { id: 'projects', label: 'Projects', icon: Briefcase, badge: activeProjectsCount > 0 ? activeProjectsCount : undefined },
    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notificationCount > 0 ? notificationCount : undefined },
    { id: 'saved', label: 'Saved', icon: Bookmark },
  ];

  // Theme tokens
  const bg = isDark ? 'bg-[#0D1B2A] border-white/[0.07]' : 'bg-white border-gray-200';
  const itemColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const itemTextColor = isDark ? 'text-gray-200' : 'text-gray-700';
  const hoverBg = isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-gray-100';
  const activeBg = isDark ? 'bg-violet-500/[0.15]' : 'bg-violet-50';
  const activeText = isDark ? 'text-violet-400' : 'text-violet-700';
  const divider = isDark ? 'border-white/[0.07]' : 'border-gray-200';
  const dropdownBg = isDark ? 'bg-[#0D2340] border-white/10 shadow-2xl' : 'bg-white border-gray-200 shadow-lg';
  const dropdownItem = isDark ? 'text-gray-300 hover:bg-white/[0.05]' : 'text-gray-700 hover:bg-gray-50';

  return (
    <div
      className={`fixed left-0 top-0 h-screen ${isExpanded ? 'w-60' : 'w-[72px]'} ${bg} border-r flex flex-col transition-all duration-300 z-50`}
    >
      {/* Logo / Toggle */}
      <div className={`h-16 flex items-center flex-shrink-0 ${isExpanded ? 'px-4 justify-between' : 'justify-center'}`}>
        {isExpanded ? (
          <>
            <div className="flex items-center gap-2">
              <img
                src="/logo-left.png"
                alt="Researo"
                className="h-7 w-7"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <span className={`font-semibold text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>Researo</span>
            </div>
            <button
              onClick={onToggleExpanded}
              className={`p-1.5 rounded-lg ${hoverBg} ${itemColor} transition-colors`}
              title="Collapse sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggleExpanded}
            className={`p-2 rounded-xl ${hoverBg} ${itemColor} transition-colors`}
            title="Expand sidebar"
          >
            <PanelLeft className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              title={!isExpanded ? item.label : undefined}
              className={`w-full flex items-center ${isExpanded ? 'px-3 gap-3' : 'justify-center'} py-2.5 rounded-xl transition-all duration-200 ${
                isActive ? `${activeBg} ${activeText}` : `${itemColor} ${hoverBg}`
              }`}
            >
              <div className="relative flex-shrink-0">
                <Icon className="h-5 w-5" />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-1.5 bg-violet-600 text-white text-xs font-semibold px-1 rounded-full min-w-4 text-center leading-4">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              {isExpanded && (
                <span className={`text-sm font-medium flex-1 text-left ${isActive ? activeText : itemTextColor}`}>
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className={`px-2 py-3 border-t ${divider} space-y-0.5 flex-shrink-0`}>
        <button
          onClick={() => navigate('/settings')}
          title={!isExpanded ? 'Settings' : undefined}
          className={`w-full flex items-center ${isExpanded ? 'px-3 gap-3' : 'justify-center'} py-2.5 rounded-xl ${itemColor} ${hoverBg} transition-colors`}
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {isExpanded && <span className={`text-sm font-medium ${itemTextColor}`}>Settings</span>}
        </button>

        <div className="relative">
          <button
            id="v2-user-btn"
            onClick={() => setShowUserMenu(!showUserMenu)}
            title={!isExpanded ? getUserDisplayName() : undefined}
            className={`w-full flex items-center ${isExpanded ? 'px-3 gap-3' : 'justify-center'} py-2.5 rounded-xl ${itemColor} ${hoverBg} transition-colors`}
          >
            <div className="w-7 h-7 rounded-full overflow-hidden bg-violet-600/20 flex items-center justify-center flex-shrink-0">
              {getUserAvatar() ? (
                <img src={getUserAvatar()} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="h-4 w-4 text-violet-400" />
              )}
            </div>
            {isExpanded && (
              <div className="flex-1 text-left min-w-0">
                <div className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {getUserDisplayName()}
                </div>
                <div className="text-xs text-gray-500 capitalize">{currentUser?.role}</div>
              </div>
            )}
          </button>

          {showUserMenu && (
            <div
              id="v2-user-menu"
              className={`absolute bottom-full mb-2 ${isExpanded ? 'left-0 right-0' : 'left-0 w-48'} ${dropdownBg} border rounded-xl py-1 z-50`}
            >
              <button
                onClick={() => { onTabChange('profile'); setShowUserMenu(false); }}
                className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 ${dropdownItem} transition-colors`}
              >
                <User className="h-4 w-4" />
                <span>View Profile</span>
              </button>
              <button
                onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 ${dropdownItem} transition-colors`}
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </button>
              <div className={`my-1 border-t ${divider}`} />
              <button
                onClick={handleLogout}
                className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-2 text-red-500 ${isDark ? 'hover:bg-white/5' : 'hover:bg-red-50'} transition-colors`}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default V2Sidebar;
