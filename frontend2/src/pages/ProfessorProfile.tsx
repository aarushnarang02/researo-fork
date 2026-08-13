import { useParams } from 'react-router-dom';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import ProfileComponent from '@/components/shared/ProfileComponent';

const ProfessorProfile = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="pt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-semibold text-slate-800 mb-2">Professor Profile</h1>
            <p className="text-gray-600">View professor information and academic details.</p>
          </div>
          
          <ProfileComponent
            profileId={id}
            userRole="professor"
            mode="view"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProfessorProfile;