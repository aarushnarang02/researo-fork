import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import DashboardNavbar from '@/components/dashboard/DashboardNavbar';
import LeftSidebar from '@/components/dashboard/LeftSidebar';
import MainFeed from '@/components/dashboard/MainFeed';
import RightSidebar from '@/components/dashboard/RightSidebar';
import CreatePostModal from '@/components/dashboard/CreatePostModal';
import ChatContainer from '@/components/chat/ChatContainer';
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
  bio?: string;
  connections?: number;
  posts?: number;
}

const DashboardPage = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    checkAuthAndFetchUser();
  }, []);

  const checkAuthAndFetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const userRole = localStorage.getItem('userRole');
      const userId = localStorage.getItem('userId');

      if (!token || !userRole || !userId) {
        navigate('/login');
        return;
      }

      // Fetch user data based on role
      const response = await fetch(`${API_URL}/${userRole}s/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }

      const userData = await response.json();
      setCurrentUser({
        id: userId,
        role: userRole as 'student' | 'professor' | 'business',
        ...userData
      });
    } catch (error) {
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Navigation */}
      <DashboardNavbar 
        currentUser={currentUser}
      />

      {/* Main Layout with padding for chat sidebar */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 ${currentUser ? "pr-96" : ""}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-3">
            <LeftSidebar 
              currentUser={currentUser}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-6">
            <MainFeed 
              currentUser={currentUser}
              onCreatePost={() => setShowCreatePost(true)}
              activeTab={activeTab}
            />
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3">
            <RightSidebar currentUser={currentUser} />
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreatePost && (
        <CreatePostModal
          currentUser={currentUser}
          onClose={() => setShowCreatePost(false)}
        />
      )}

      {/* Chat System - Only on dashboard */}
      {currentUser && (
        <ChatContainer
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default DashboardPage;
