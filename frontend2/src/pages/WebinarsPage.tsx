import { motion } from 'framer-motion';
import { Video, Bell } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const WebinarsPage = () => {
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
            <Video size={48} className="text-white" />
          </motion.div>

          <h1 className="text-5xl font-semibold text-slate-800 mb-4 font-display">Research Webinars</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Join live webinars and learn from leading researchers, professors, and industry experts worldwide.
          </p>

          <div className="flex items-center justify-center gap-3 mb-8">
            <motion.span
              className="w-2.5 h-2.5 bg-red-600 rounded-full"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            <span className="text-red-600 font-semibold text-lg">Coming Soon</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="space-y-3 max-w-md mx-auto"
          >
            {['Live Q&A Sessions', 'Expert Panel Discussions', 'Research Presentations'].map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.15, duration: 0.4 }}
                className="flex items-center gap-3 bg-red-50 rounded-lg px-4 py-3 text-left"
              >
                <div className="w-2 h-2 bg-red-600 rounded-full flex-shrink-0" />
                <span className="text-slate-700 font-medium">{item}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="mt-8 flex items-center justify-center gap-2 text-gray-500 text-sm"
          >
            <Bell size={16} />
            <span>Notifications will be sent to registered users</span>
          </motion.div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default WebinarsPage;
