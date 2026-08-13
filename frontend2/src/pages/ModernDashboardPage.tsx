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
  // Presentation only: whether the off canvas nav drawer is showing below lg.
  const [isNavOpen, setIsNavOpen] = useState(false);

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
  // Messages starts collapsed. Plain component state, deliberately not
  // persisted, so a refresh always comes back collapsed too.
  const [isChatMinimized, setIsChatMinimized] = useState(true);
  // Badge counts for the header's utility cluster, lifted from the components
  // that already poll for them.
  const [chatUnread, setChatUnread] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  // Collapse Messages again on every tab change, so arriving back at home
  // from anywhere else starts collapsed rather than however it was left.
  useEffect(() => {
    setIsChatMinimized(true);
  }, [activeTab]);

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
      <div className="h-screen flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #0D2340 0%, #0D2340 30%, #0D2340 60%, #0D2340 100%)' }}>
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
    // Warm off white shell. Not pure #FFF: the feed and rail are white cards,
    // and on a pure white background they stop reading as separate panels.
    <div className="h-screen overflow-hidden bg-cream">
      <div className="flex h-full gap-0 overflow-hidden lg:gap-4">
      {/* Navigation. Below lg it is an off canvas drawer, because at 375px a
          288px fixed sidebar left the feed clipped and unreachable. */}
      <div
        // Keeps its own dark surface at every width — it renders white text
        // and the shell behind it is light.
        //
        // From lg it floats as its own card: margins let the shell show on
        // its left, top and bottom, and the rounded corners plus overflow
        // clip make it read as a panel rather than a wall. Below lg it stays
        // a full bleed off canvas drawer, where a floating card would be
        // wrong.
        className={`fixed inset-y-0 left-0 z-50 flex bg-navy-800 transition-transform duration-300 ease-out lg:static lg:z-auto lg:my-4 lg:ml-4 lg:translate-x-0 lg:overflow-hidden lg:rounded-2xl lg:shadow-sm ${
          isNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <ModernSidebar
          currentUser={currentUser}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setManagingProjectId(null);
            setIsNavOpen(false);
          }}
          refreshTrigger={notificationRefreshTrigger}
          onNotificationCountChange={setNotificationCount}
        />
      </div>

      {/* Scrim. Only rendered while the drawer is open, below lg. */}
      {isNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Content column. Deliberately not a white card: it used to wrap both
          the feed and the right rail in one surface with one shadow, which is
          why the two never read as distinct panels. */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <ModernHeader
          onViewProfile={handleViewProfile}
          onViewAllSearchResults={handleViewAllSearchResults}
          onMenuClick={() => setIsNavOpen(true)}
          currentUser={currentUser}
          unreadMessages={chatUnread}
          notificationCount={notificationCount}
          onMessagesClick={() => setIsChatMinimized(prev => !prev)}
          onNotificationsClick={() => setActiveTab('notifications')}
          onProfileClick={() => {
            setViewProfileUserId(undefined);
            setViewProfileUserRole(undefined);
            setActiveTab('profile');
          }}
        />

        <div className="flex-1 overflow-y-auto">
        {/* Centred, capped container. Without a max-width the panels kept
            growing on wide monitors and the proportions drifted. */}
        <main className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6">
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
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Network Panel - Full Width */}
              <div className="flex-1 min-w-0">
                <NetworkSection
                  currentUser={currentUser}
                  onViewProfile={handleViewProfile}
                  initialTab={networkInitialTab}
                />
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'notifications' ? (
            // Notifications Panel
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Notifications Panel - Full Width */}
              <div className="flex-1 min-w-0">
                <ModernNotificationsPanel
                  onNotificationUpdate={() => setNotificationRefreshTrigger(prev => prev + 1)}
                />
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'profile' ? (
            // Profile Section
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Profile Panel - Full Width */}
              <div className="flex-1 min-w-0">
                <ModernProfileSection
                  currentUser={currentUser}
                  viewUserId={viewProfileUserId}
                  viewUserRole={viewProfileUserRole}
                  onBack={handleBackFromProfile}
                />
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'search' ? (
            // Search Results Section
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Search Results Panel - Full Width */}
              <div className="flex-1 min-w-0">
                {searchResults && (
                  <SearchResultsSection
                    searchQuery={searchQuery}
                    searchResults={searchResults}
                    onViewProfile={handleViewProfile}
                  />
                )}
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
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
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                {/* Projects Panel */}
                <div className="flex-1 min-w-0">
                  <ProjectsSection
                    currentUser={currentUser}
                    shouldCreate={shouldCreateProject}
                    onCreateComplete={() => setShouldCreateProject(false)}
                    onManage={(projectId) => setManagingProjectId(projectId)}
                  />
                </div>

                {/* Right Sidebar */}
                <div className="w-full lg:w-[300px] lg:shrink-0">
                  <div className="sticky top-4">
                    <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                  </div>
                </div>
              </div>
            )
          ) : activeTab === 'discussions' ? (
            // Discussions Section
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Discussions Panel */}
              <div className="flex-1 min-w-0">
                <DiscussionsSection
                  currentUser={currentUser}
                  shouldCreate={shouldCreateDiscussion}
                  onCreateComplete={() => setShouldCreateDiscussion(false)}
                  onViewProfile={handleViewProfile}
                />
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'saved' ? (
            // Saved Section
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Saved Panel */}
              <div className="flex-1 min-w-0">
                <SavedSection currentUser={currentUser} />
              </div>

              {/* Right Sidebar */}
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : activeTab === 'analytics' ? (
            // Analytics Section
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              <div className="flex-1 min-w-0">
                <ModernAnalyticsSection currentUser={currentUser} />
              </div>
              <div className="w-full lg:w-[300px] lg:shrink-0">
                <div className="sticky top-4">
                  <ModernRightSidebar activeTab={activeTab} onNavigateToDiscover={handleNavigateToDiscover} onViewProfile={handleViewProfile} currentUser={currentUser} />
                </div>
              </div>
            </div>
          ) : (
            // Default Dashboard Content
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
              {/* Main Feed */}
              <div className="flex-1 min-w-0 space-y-6">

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
              <div className="w-full lg:w-[300px] lg:shrink-0">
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
        onUnreadChange={setChatUnread}
        embedded
      />
      </div>{/* flex h-full p-4 gap-3 */}
    </div>
  );
};

export default ModernDashboardPage;