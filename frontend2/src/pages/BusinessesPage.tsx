import { motion } from 'framer-motion';
import { Building2, Handshake, TrendingUp, Globe } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const stats = [
  { icon: <Building2 size={20} />, label: 'Industry Partners', value: '100+' },
  { icon: <Handshake size={20} />, label: 'Collaborations', value: '500+' },
  { icon: <TrendingUp size={20} />, label: 'R&D Projects', value: '200+' },
  { icon: <Globe size={20} />, label: 'Countries', value: '30+' },
];

const BusinessesPage = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center max-w-3xl mx-auto"
        >
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-24 h-24 researo-gradient rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg"
          >
            <Building2 size={48} className="text-white" />
          </motion.div>

          <h1 className="text-5xl font-semibold text-slate-800 mb-4 font-display">Industry Partners</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Explore partnerships with innovative businesses and organizations driving research and innovation.
          </p>

          <div className="flex items-center justify-center gap-3 mb-10">
            <motion.span
              className="w-2.5 h-2.5 bg-red-600 rounded-full"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <span className="text-red-600 font-semibold text-lg">Coming Soon</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.12, duration: 0.5, ease: 'easeOut' }}
                whileHover={{ scale: 1.05, y: -4 }}
                className="bg-gray-50 border border-gray-100 rounded-xl p-5 flex flex-col items-center gap-2 shadow-sm"
              >
                <div className="text-red-600">{stat.icon}</div>
                <div className="text-2xl font-semibold text-slate-800">{stat.value}</div>
                <div className="text-xs text-gray-500 font-medium text-center">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default BusinessesPage;
