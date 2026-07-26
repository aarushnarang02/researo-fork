import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ModernSidebar from '@/components/modern/ModernSidebar';
import ModernHeader from '@/components/modern/ModernHeader';
import ModernCreatePost from '@/components/modern/ModernCreatePost';
import ModernRightSidebar from '@/components/modern/ModernRightSidebar';
import HomeFeed from '@/components/modern/HomeFeed';
import ModernChatContainer from '@/components/modern/ModernChatContainer';
import NetworkSection from '@/components/modern/NetworkSection';
import ModernNotificationsPanel from '@/components/modern/ModernNotificationsPanel';
import ModernProfileSection from '@/components/modern/ModernProfileSection';
import SearchResultsSection from '@/components/modern/SearchResultsSection';
import ProjectsSection from '@/components/modern/ProjectsSection';
import ProjectManagementSection from '@/components/modern/ProjectManagementSection';
import DiscussionsSection from '@/components/modern/DiscussionsSection';
import SavedSection from '@/components/modern/SavedSection';
import ModernAnalyticsSection from '@/components/modern/ModernAnalyticsSection';
import { API_URL } from '../constants';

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

const VALID_TABS = ['home', 'network', 'projects', 'discussions', 'notifications', 'saved', 'profile', 'search', 'analytics'];

const ModernDashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const activeTab = VALID_TABS.includes(searchParams.get('tab') || '') ? searchParams.get('tab')! : 'home';
  const setActiveTab = (tab: string) => setSearchParams({ tab }, { replace: true });

  // Open a specific project directly from URL param (e.g. ?tab=projects&project=:id)
  useEffect(() => {
    const projectParam = searchParams.get('project');
    if (projectParam && activeTab === 'projects') {
      setManagingProjectId(projectParam);
      setSearchParams({ tab: 'projects' }, { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);
  const [notificationRefreshTrigger, setNotificationRefreshTrigger] = useState(0);
  const [viewProfileUserId, setViewProfileUserId] = useState<string | undefined>(undefined);
  const [viewProfileUserRole, setViewProfileUserRole] = useState<'student' | 'professor' | 'business' | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [networkInitialTab, setNetworkInitialTab] = useState<'connections' | 'discover' | 'pending'>('connections');
  const [shouldCreateProject, setShouldCreateProject] = useState(false);
  const [managingProjectId, setManagingProjectId] = useState<string | null>(null);
  const [feedRefreshTrigger, setFeedRefreshTrigger] = useState(0);
  const [shouldCreateDiscussion, setShouldCreateDiscussion] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      const userRole = localStorage.getItem('userRole');

      if (!token || !userId || !userRole) {
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_URL}/${userRole}s/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const userData = await response.json();
        setCurrentUser({
          ...userData,
          role: userRole as 'student' | 'professor' | 'business'
        });
      } else {
        console.error('Failed to fetch user data');
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #0D2020 0%, #163535 30%, #1C3D3D 60%, #0A1A1A 100%)' }}>
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-white/25 border-t-white animate-spin mx-auto mb-4" />
          <p className="text-white/80 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div
      className="h-screen overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0D2020 0%, #163535 30%, #1C3D3D 60%, #0A1A1A 100%)' }}
    >
      <div className="flex h-full p-4 gap-3 overflow-hidden">
      {/* Sidebar — transparent flex child, sits on the teal gradient */}
      <ModernSidebar
        currentUser={currentUser}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setManagingProjectId(null);
        }}
        refreshTrigger={notificationRefreshTrigger}
      />

      {/* Main white floating card */}
      <div className="flex-1 bg-white rounded-3xl flex flex-col overflow-hidden shadow-2xl shadow-black/20 min-w-0">
        <ModernHeader
          onViewProfile={handleViewProfile}
          onViewAllSearchResults={handleViewAllSearchResults}
        />

        <div className="flex-1 overflow-y-auto">
        <main className="max-w-full mx-auto px-6 py-6">
          <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
          {activeTab === 'network' ? (
            // Network Section
            <div className="grid grid-cols-12 gap-6">
              {/* Network Panel - Full Width */}
              <div className="col-span-9">
                <NetworkSection
                  currentUser={currentUser}
                  onViewProfile={handleViewProfile}
                  initialTab={networkInitialTab}
                />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'notifications' ? (
            // Notifications Panel
            <div className="grid grid-cols-12 gap-6">
              {/* Notifications Panel - Full Width */}
              <div className="col-span-9">
                <ModernNotificationsPanel
                  onNotificationUpdate={() => setNotificationRefreshTrigger(prev => prev + 1)}
                />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'profile' ? (
            // Profile Section
            <div className="grid grid-cols-12 gap-6">
              {/* Profile Panel - Full Width */}
              <div className="col-span-9">
                <ModernProfileSection
                  currentUser={currentUser}
                  viewUserId={viewProfileUserId}
                  viewUserRole={viewProfileUserRole}
                  onBack={handleBackFromProfile}
                />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'search' ? (
            // Search Results Section
            <div className="grid grid-cols-12 gap-6">
              {/* Search Results Panel - Full Width */}
              <div className="col-span-9">
                {searchResults && (
                  <SearchResultsSection
                    searchQuery={searchQuery}
                    searchResults={searchResults}
                    onViewProfile={handleViewProfile}
                  />
                )}
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'projects' ? (
            // Projects Section
            managingProjectId ? (
              // Project Management View - Full Width without sidebar
              <div className="col-span-12">
                <ProjectManagementSection
                  projectId={managingProjectId}
                  onBack={() => setManagingProjectId(null)}
                />
              </div>
            ) : (
              // Regular Projects List with sidebar
              <div className="grid grid-cols-12 gap-6">
                {/* Projects Panel */}
                <div className="col-span-9">
                  <ProjectsSection
                    currentUser={currentUser}
                    shouldCreate={shouldCreateProject}
                    onCreateComplete={() => setShouldCreateProject(false)}
                    onManage={(projectId) => setManagingProjectId(projectId)}
                  />
                </div>

                {/* Right Sidebar */}
                <div className="col-span-3">
                  <div className="sticky top-4">
                    <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                  </div>
                </div>
              </div>
            )
          ) : activeTab === 'discussions' ? (
            // Discussions Section
            <div className="grid grid-cols-12 gap-6">
              {/* Discussions Panel */}
              <div className="col-span-9">
                <DiscussionsSection
                  currentUser={currentUser}
                  shouldCreate={shouldCreateDiscussion}
                  onCreateComplete={() => setShouldCreateDiscussion(false)}
                  onViewProfile={handleViewProfile}
                />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'saved' ? (
            // Saved Section
            <div className="grid grid-cols-12 gap-6">
              {/* Saved Panel */}
              <div className="col-span-9">
                <SavedSection currentUser={currentUser} />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'analytics' ? (
            // Analytics Section
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-9">
                <ModernAnalyticsSection currentUser={currentUser} />
              </div>
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : (
            // Default Dashboard Content
            <div className="grid grid-cols-12 gap-6">
              {/* Main Feed */}
              <div className="col-span-9 space-y-6">

                <ModernCreatePost
                  currentUser={currentUser}
                  onPostCreated={() => setFeedRefreshTrigger(prev => prev + 1)}
                  onCreateProject={() => {
                    setShouldCreateProject(true);
                    setActiveTab('projects');
                  }}
                  onCreateDiscussion={() => {
                    setActiveTab('discussions');
                  }}
                />
                <HomeFeed
                  currentUser={currentUser}
                  onViewProfile={handleViewProfile}
                  onManageProject={(projectId) => {
                    setManagingProjectId(projectId);
                    setActiveTab('projects');
                  }}
                  onNavigateToProjects={() => setActiveTab('projects')}
                  refreshTrigger={feedRefreshTrigger}
                />
              </div>

              {/* Right Sidebar */}
              <div className="col-span-3">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          )}
          </motion.div>
          </AnimatePresence>
        </main>
        </div>{/* overflow-y-auto scroll area */}
      </div>{/* white card */}

      {/* Chat panel — embedded as flex sibling with rounded corners */}
      <ModernChatContainer
        currentUser={currentUser}
        isSidebarMinimized={isChatMinimized}
        onSidebarMinimizedChange={setIsChatMinimized}
        embedded
      />
      </div>{/* flex h-full p-4 gap-3 */}
    </div>
  );
};

export default ModernDashboardPage;