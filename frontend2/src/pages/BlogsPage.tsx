import { motion } from 'framer-motion';
import { BookOpen, Rss } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const BlogsPage = () => {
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
            <BookOpen size={48} className="text-white" />
          </motion.div>

          <h1 className="text-5xl font-semibold text-slate-800 mb-4 font-display">Research Corner</h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Read the latest research insights, publications, and breakthroughs from the scientific community.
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
            transition={{ delay: 0.4, duration: 0.6 }}
            className="grid grid-cols-3 gap-4 max-w-sm mx-auto"
          >
            {[0.1, 0.2, 0.3].map((delay, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + delay, duration: 0.4 }}
                className="h-28 bg-gray-100 rounded-xl animate-shimmer"
              />
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="mt-8 flex items-center justify-center gap-2 text-gray-500 text-sm"
          >
            <Rss size={16} />
            <span>Subscribe to get notified when we launch</span>
          </motion.div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogsPage;
