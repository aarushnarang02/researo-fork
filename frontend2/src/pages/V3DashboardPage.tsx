import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';

// V3 Components
import V3Sidebar from '@/components/v3/V3Sidebar';
import V3Header from '@/components/v3/V3Header';
import V3HomeTab from '@/components/v3/V3HomeTab';
import V3NetworkNodes from '@/components/v3/V3NetworkNodes';
import V3AnalyticsTab from '@/components/v3/V3AnalyticsTab';
import { lightTheme, darkTheme } from '@/components/v3/V3Theme';

// Reuse existing functional sections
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

const MANROPE_URL = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap';

const V3DashboardPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('v3-theme-dark') === 'true');
  const [notificationCount, setNotificationCount] = useState(0);
  const [notificationRefreshTrigger, setNotificationRefreshTrigger] = useState(0);

  // Profile/search state
  const [viewProfileUserId, setViewProfileUserId] = useState<string | undefined>();
  const [viewProfileUserRole, setViewProfileUserRole] = useState<'student' | 'professor' | 'business' | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [networkInitialTab, setNetworkInitialTab] = useState<'connections' | 'discover' | 'pending'>('connections');

  // Project state
  const [managingProjectId, setManagingProjectId] = useState<string | null>(null);
  const [shouldCreateProject, setShouldCreateProject] = useState(false);
  const [shouldCreateDiscussion, setShouldCreateDiscussion] = useState(false);

  const theme = isDark ? darkTheme : lightTheme;

  // Inject Manrope font
  useEffect(() => {
    const existing = document.querySelector(`link[href="${MANROPE_URL}"]`);
    if (existing) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = MANROPE_URL;
    document.head.appendChild(link);
  }, []);

  // Persist theme
  useEffect(() => {
    localStorage.setItem('v3-theme-dark', String(isDark));
  }, [isDark]);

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

      const res = await fetch(`${API_URL}/${userRole}s/${userId}`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser({ ...data, role: userRole as UserData['role'] });
      } else {
        navigate('/login');
      }
    } catch {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  // Fetch notification count
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userRole = localStorage.getItem('userRole');
        if (!token || !userId || !userRole) return;

        const res = await fetch(`${API_URL}/notifications/${userRole}/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setNotificationCount(data.filter((n: any) => !n.isRead).length);
        }
      } catch { /* silent */ }
    };

    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [notificationRefreshTrigger]);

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

  const handleOpenChat = useCallback((user: any) => {
    // The ModernChatContainer manages its own state.
    // Signal it via a custom event so it can open a chat.
    window.dispatchEvent(new CustomEvent('v3-open-chat', { detail: user }));
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab !== 'projects') setManagingProjectId(null);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: theme.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'Manrope, sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              border: `3px solid ${theme.accentLight}`,
              borderTop: `3px solid ${theme.accent}`,
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 14px',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" replace />;

  const sectionStyle = {
    minHeight: 'calc(100vh - 68px)',
    padding: '24px 28px',
    maxWidth: '100%',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: theme.bg,
        fontFamily: 'Manrope, sans-serif',
        transition: 'background 0.3s',
        color: theme.textPrimary,
      }}
    >
      {/* Left Sidebar */}
      <V3Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        currentUser={currentUser}
        theme={theme}
        isDark={isDark}
        notificationCount={notificationCount}
      />

      {/* Top Header */}
      <V3Header
        currentUser={currentUser}
        theme={theme}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        notificationCount={notificationCount}
        onViewProfile={handleViewProfile}
        onViewAllSearchResults={handleViewAllSearchResults}
        onTabChange={handleTabChange}
      />

      {/* Right Sidebar — Network Nodes */}
      <V3NetworkNodes
        currentUser={currentUser}
        theme={theme}
        onOpenChat={handleOpenChat}
      />

      {/* Main Content */}
      <main
        style={{
          marginLeft: '80px',
          marginRight: '280px',
          paddingTop: '68px',
          minHeight: '100vh',
          boxSizing: 'border-box',
        }}
      >
        {/* Home */}
        {activeTab === 'home' && (
          <div style={sectionStyle}>
            <V3HomeTab currentUser={currentUser} theme={theme} />
          </div>
        )}

        {/* Network */}
        {activeTab === 'network' && (
          <div style={{ padding: '24px 28px' }}>
            <NetworkSection
              currentUser={currentUser}
              onViewProfile={handleViewProfile}
              initialTab={networkInitialTab}
            />
          </div>
        )}

        {/* Notifications */}
        {activeTab === 'notifications' && (
          <div style={{ padding: '24px 28px' }}>
            <div style={{ background: theme.card, borderRadius: '20px', border: `1px solid ${theme.border}`, overflow: 'hidden', height: 'calc(100vh - 116px)' }}>
              <ModernNotificationsPanel
                onNotificationUpdate={() => setNotificationRefreshTrigger((p) => p + 1)}
              />
            </div>
          </div>
        )}

        {/* Profile */}
        {activeTab === 'profile' && (
          <div style={{ padding: '24px 28px' }}>
            <ModernProfileSection
              currentUser={currentUser}
              viewUserId={viewProfileUserId}
              viewUserRole={viewProfileUserRole}
              onBack={handleBackFromProfile}
            />
          </div>
        )}

        {/* Search Results */}
        {activeTab === 'search' && searchResults && (
          <div style={{ padding: '24px 28px' }}>
            <SearchResultsSection
              searchQuery={searchQuery}
              searchResults={searchResults}
              onViewProfile={handleViewProfile}
            />
          </div>
        )}

        {/* Projects */}
        {activeTab === 'projects' && (
          <div style={{ padding: '24px 28px' }}>
            {managingProjectId ? (
              <ProjectManagementSection
                projectId={managingProjectId}
                onBack={() => setManagingProjectId(null)}
              />
            ) : (
              <ProjectsSection
                currentUser={currentUser}
                onManageProject={(id: string) => setManagingProjectId(id)}
                shouldCreateProject={shouldCreateProject}
                onCreateProjectHandled={() => setShouldCreateProject(false)}
              />
            )}
          </div>
        )}

        {/* Discussions */}
        {activeTab === 'discussions' && (
          <div style={{ padding: '24px 28px' }}>
            <DiscussionsSection
              currentUser={currentUser}
              shouldCreateDiscussion={shouldCreateDiscussion}
              onCreateDiscussionHandled={() => setShouldCreateDiscussion(false)}
            />
          </div>
        )}

        {/* Saved */}
        {activeTab === 'saved' && (
          <div style={{ padding: '24px 28px' }}>
            <SavedSection currentUser={currentUser} onViewProfile={handleViewProfile} />
          </div>
        )}

        {/* Analytics */}
        {activeTab === 'analytics' && (
          <div style={{ padding: '24px 28px' }}>
            <V3AnalyticsTab currentUser={currentUser} theme={theme} />
          </div>
        )}
      </main>

      {/* Floating Chat Container */}
      <ModernChatContainer currentUser={currentUser} />
    </div>
  );
};

export default V3DashboardPage;
