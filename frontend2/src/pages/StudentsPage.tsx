import { motion } from 'framer-motion';
import { GraduationCap, Users, BookOpen, Lightbulb } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const features = [
  { icon: <Users size={20} />, label: 'Peer Networking' },
  { icon: <BookOpen size={20} />, label: 'Research Opportunities' },
  { icon: <Lightbulb size={20} />, label: 'Skill Development' },
];

const StudentsPage = () => {
  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-center max-w-2xl mx-auto"
        >
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-24 h-24 researo-gradient rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-lg"
          >
            <GraduationCap size={48} className="text-white" />
          </motion.div>

          <h1 className="text-5xl font-semibold text-slate-800 mb-4 font-display">Student Community</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Connect with fellow students, find research opportunities, and grow your academic network.
          </p>

          <div className="flex items-center justify-center gap-3 mb-8">
            <motion.span
              className="w-2.5 h-2.5 bg-red-600 rounded-full"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <span className="text-red-600 font-semibold text-lg">Coming Soon</span>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
            {features.map((feature, i) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.15, duration: 0.4, ease: 'backOut' }}
                whileHover={{ scale: 1.05 }}
                className="bg-red-50 rounded-xl p-4 flex flex-col items-center gap-2"
              >
                <div className="text-red-600">{feature.icon}</div>
                <span className="text-xs font-medium text-slate-700 text-center">{feature.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default StudentsPage;
