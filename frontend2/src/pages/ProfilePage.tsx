import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import ProfileComponent from '@/components/shared/ProfileComponent';

const ProfilePage = () => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      toast.error('Please log in to view your profile');
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      setCurrentUser(user);
      setLoading(false);
    } catch (error) {
      toast.error('Invalid session. Please log in again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <Navbar />
        <main className="pt-20 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!currentUser) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="pt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-semibold text-slate-800 mb-2">My Profile</h1>
            <p className="text-gray-600">Manage your profile information and settings.</p>
          </div>
          
          <ProfileComponent
            profileId={currentUser.id}
            userRole={currentUser.role}
            mode="edit"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProfilePage;