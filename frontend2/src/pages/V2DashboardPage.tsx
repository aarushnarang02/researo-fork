import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import V2Sidebar from '@/components/v2/V2Sidebar';
import V2Header from '@/components/v2/V2Header';
import V2RightSidebar from '@/components/v2/V2RightSidebar';
import V2HomeTab from '@/components/v2/V2HomeTab';
import NetworkSection from '@/components/modern/NetworkSection';
import ModernNotificationsPanel from '@/components/modern/ModernNotificationsPanel';
import ModernProfileSection from '@/components/modern/ModernProfileSection';
import SearchResultsSection from '@/components/modern/SearchResultsSection';
import ProjectsSection from '@/components/modern/ProjectsSection';
import ProjectManagementSection from '@/components/modern/ProjectManagementSection';
import DiscussionsSection from '@/components/modern/DiscussionsSection';
import SavedSection from '@/components/modern/SavedSection';
import ModernChatContainer from '@/components/modern/ModernChatContainer';
import { API_URL } from '../constants';
import { LayoutDashboard } from 'lucide-react';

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

const THEME_KEY = 'v2-theme-dark';
const SIDEBAR_KEY = 'v2-sidebar-expanded';

const V2DashboardPage = () => {
  const navigate = useNavigate();

  // Persisted UI state
  const [isDark, setIsDark] = useState<boolean>(() => {
    const stored = localStorage.getItem(THEME_KEY);
    return stored !== null ? stored === 'true' : true; // default dark
  });
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(() => {
    const stored = localStorage.getItem(SIDEBAR_KEY);
    return stored !== null ? stored === 'true' : true;
  });

  // Auth & user
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  // Tab / navigation state
  const [activeTab, setActiveTab] = useState('home');
  const [notificationRefreshTrigger, setNotificationRefreshTrigger] = useState(0);
  const [feedRefreshTrigger, setFeedRefreshTrigger] = useState(0);
  const [viewProfileUserId, setViewProfileUserId] = useState<string | undefined>();
  const [viewProfileUserRole, setViewProfileUserRole] = useState<'student' | 'professor' | 'business' | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [networkInitialTab, setNetworkInitialTab] = useState<'connections' | 'discover' | 'pending'>('connections');
  const [shouldCreateProject, setShouldCreateProject] = useState(false);
  const [managingProjectId, setManagingProjectId] = useState<string | null>(null);
  const [shouldCreateDiscussion, setShouldCreateDiscussion] = useState(false);

  // Persist theme changes
  const toggleDark = () => {
    setIsDark(prev => {
      localStorage.setItem(THEME_KEY, String(!prev));
      return !prev;
    });
  };

  // Persist sidebar toggle
  const toggleSidebar = () => {
    setIsSidebarExpanded(prev => {
      localStorage.setItem(SIDEBAR_KEY, String(!prev));
      return !prev;
    });
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');
      if (!token || !userId || !userRole) { navigate('/login'); return; }

      const res = await fetch(`${API_URL}/${userRole}s/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (res.ok) {
        const userData = await res.json();
        setCurrentUser({ ...userData, role: userRole as UserData['role'] });
      } else {
        navigate('/login');
      }
    } catch {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab);
    setManagingProjectId(null);
  }, []);

  const handleViewProfile = (userId: string, userRole: 'student' | 'professor' | 'business') => {
    setViewProfileUserId(userId);
    setViewProfileUserRole(userRole);
    setActiveTab('profile');
  };

  const handleBackFromProfile = () => {
    setViewProfileUserId(undefined);
    setViewProfileUserRole(undefined);
    setActiveTab('network');
  };

  const handleViewAllSearchResults = (query: string, results: any) => {
    setSearchQuery(query);
    setSearchResults(results);
    setActiveTab('search');
  };

  const handleNavigateToDiscover = () => {
    setNetworkInitialTab('discover');
    setActiveTab('network');
  };

  // Dynamic left margin based on sidebar state
  const leftMargin = isSidebarExpanded ? 'ml-60' : 'ml-[72px]';

  // Theme: page background & content wrapper colors
  const pageBg = isDark ? 'bg-[#0D1B2A]' : 'bg-gray-50';
  const contentPanelBg = isDark
    ? 'bg-[#0D2340] border-white/[0.07]'
    : 'bg-white border-gray-200';

  if (loading) {
    return (
      <div className={`min-h-screen ${pageBg} flex items-center justify-center`}>
        <div className="text-center">
          <div className="h-10 w-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <div className={`min-h-screen ${pageBg}`}>
      {/* Left Sidebar */}
      <V2Sidebar
        isDark={isDark}
        isExpanded={isSidebarExpanded}
        onToggleExpanded={toggleSidebar}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        currentUser={currentUser}
        refreshTrigger={notificationRefreshTrigger}
      />

      {/* Main content — shifts with sidebar */}
      <div className={`${leftMargin} mr-[280px] transition-all duration-300 min-h-screen flex flex-col`}>
        <V2Header
          isDark={isDark}
          onToggleDark={toggleDark}
          onViewProfile={handleViewProfile}
          onViewAllSearchResults={handleViewAllSearchResults}
        />

        <main className="flex-1 p-6 max-w-full">
          {/* Switch back banner */}
          <div className="mb-5 flex items-center justify-end">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-xl transition-colors ${
                isDark
                  ? 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.05]'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Switch to classic UI</span>
            </Link>
          </div>

          {/* Tab routing */}
          {activeTab === 'home' && (
            <V2HomeTab
              isDark={isDark}
              currentUser={currentUser}
              onManageProject={id => { setManagingProjectId(id); setActiveTab('projects'); }}
              onNavigateToProjects={() => setActiveTab('projects')}
              refreshTrigger={feedRefreshTrigger}
            />
          )}

          {activeTab === 'network' && (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12">
                <NetworkSection
                  currentUser={currentUser}
                  onViewProfile={handleViewProfile}
                  initialTab={networkInitialTab}
                />
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className={`${contentPanelBg} border rounded-3xl overflow-hidden`} style={{ height: 'calc(100vh - 200px)' }}>
              <ModernNotificationsPanel
                onNotificationUpdate={() => setNotificationRefreshTrigger(prev => prev + 1)}
              />
            </div>
          )}

          {activeTab === 'profile' && (
            <ModernProfileSection
              currentUser={currentUser}
              viewUserId={viewProfileUserId}
              viewUserRole={viewProfileUserRole}
              onBack={handleBackFromProfile}
            />
          )}

          {activeTab === 'search' && searchResults && (
            <SearchResultsSection
              searchQuery={searchQuery}
              searchResults={searchResults}
              onViewProfile={handleViewProfile}
            />
          )}

          {activeTab === 'projects' && (
            managingProjectId ? (
              <ProjectManagementSection
                projectId={managingProjectId}
                onBack={() => setManagingProjectId(null)}
              />
            ) : (
              <ProjectsSection
                currentUser={currentUser}
                shouldCreate={shouldCreateProject}
                onCreateComplete={() => setShouldCreateProject(false)}
                onManage={id => setManagingProjectId(id)}
              />
            )
          )}

          {activeTab === 'discussions' && (
            <DiscussionsSection
              currentUser={currentUser}
              shouldCreate={shouldCreateDiscussion}
              onCreateComplete={() => setShouldCreateDiscussion(false)}
            />
          )}

          {activeTab === 'saved' && <SavedSection />}
        </main>
      </div>

      {/* Right Sidebar */}
      <V2RightSidebar
        isDark={isDark}
        currentUser={currentUser}
        onNavigateToDiscover={handleNavigateToDiscover}
      />

      {/* Chat */}
      <ModernChatContainer currentUser={currentUser} />
    </div>
  );
};

export default V2DashboardPage;
