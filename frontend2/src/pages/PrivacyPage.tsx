import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const PrivacyPage = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="pt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-semibold text-slate-800 mb-8">Privacy Policy</h1>
          <p className="text-gray-600">Learn about how we protect your privacy and handle your data.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPage;