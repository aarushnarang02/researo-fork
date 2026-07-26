import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';
import ModernSidebar from '@/components/modern/ModernSidebar';
import ModernChatContainer from '@/components/modern/ModernChatContainer';
import ModernCreatePost from '@/components/modern/ModernCreatePost';
import V4MasonryFeed from '@/components/v4/V4MasonryFeed';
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

const V4DashboardPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedKey, setFeedKey] = useState(0);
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
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const userData = await response.json();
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

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-[#242424] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[13px] text-[#898989] font-inter">Loading…</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-white">
      {/* Sidebar (reused from classic dashboard) */}
      <ModernSidebar
        currentUser={currentUser}
        activeTab="home"
        onTabChange={(tab) => {
          // Navigate back to the main dashboard for other tabs
          navigate(`/dashboard?tab=${tab}`);
        }}
      />

      {/* Main area */}
      <div className={`ml-[320px] ${isChatMinimized ? 'mr-0' : 'mr-[320px]'} transition-all duration-300 min-h-screen`}>

        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-6 py-3"
          style={{ boxShadow: 'rgba(34,42,53,0.04) 0px 2px 8px 0px' }}>
          <div className="flex items-center justify-between w-full">
            {/* Left: back link + title */}
            <div className="flex items-center gap-5">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-1.5 text-[13px] text-[#898989] hover:text-[#242424] transition-colors group"
              >
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                Classic UI
              </button>

              <div className="w-px h-4 bg-gray-200" />

              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-[#242424] flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
                <h1 className="font-cal text-[18px] font-semibold text-[#242424] tracking-tight">
                  Discover
                </h1>
              </div>

              <span className="text-[11px] text-[#898989] hidden sm:block font-inter">
                Posts · Projects · Discussions — newest first
              </span>
            </div>

            {/* Right: refresh */}
            <button
              onClick={() => setFeedKey(k => k + 1)}
              className="flex items-center gap-1.5 text-[12px] text-[#898989] hover:text-[#242424] transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50"
              style={{ boxShadow: 'rgba(34,42,53,0.06) 0px 0px 0px 1px' }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>
        </header>

        {/* Feed */}
        <main className="px-6 py-6 space-y-6">
          <ModernCreatePost
            currentUser={currentUser}
            onPostCreated={() => setFeedKey(k => k + 1)}
            onCreateProject={() => navigate('/dashboard?tab=projects')}
            onCreateDiscussion={() => navigate('/dashboard?tab=discussions')}
          />
          <V4MasonryFeed key={feedKey} currentUser={currentUser} />
        </main>
      </div>

      {/* Chat (reused) */}
      <ModernChatContainer
        currentUser={currentUser}
        isSidebarMinimized={isChatMinimized}
        onSidebarMinimizedChange={setIsChatMinimized}
      />
    </div>
  );
};

export default V4DashboardPage;
