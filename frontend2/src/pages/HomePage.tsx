import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  GraduationCap, 
  Building, 
  Users, 
  BookOpen, 
  Award
} from 'lucide-react';

import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import StaticAuthSection from '../components/auth/StaticAuthSection';
import { APP_NAME } from '../constants';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section
            Typographic, not photographic. The previous hero rotated four
            Unsplash photos under a flat colour overlay — the single most
            templated pattern on the web, and 1.2MB of decoration before the
            page could be read. */}
        <section className="relative overflow-hidden bg-navy-900">
          {/* Quiet depth: a single soft radial, no floating blobs. */}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{ background: 'radial-gradient(120% 90% at 15% 0%, #12345C 0%, transparent 60%)' }}
            aria-hidden="true"
          />

          <div className="shell relative z-10">
            <div className="grid grid-cols-1 items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
              {/* Left Column - Welcome Content */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="text-center lg:text-left"
              >
                <p className="eyebrow mb-5 text-mustard-300">
                  Research collaboration platform
                </p>

                <h1 className="display-title text-white">
                  Where research finds
                  <span className="text-mustard-300"> its collaborators</span>
                </h1>

                <p className="lede mt-6 max-w-xl text-white/70 mx-auto lg:mx-0">
                  {APP_NAME} connects students, professors, and industry on the
                  projects that need them — from first enquiry to published work.
                </p>

                {/* Proof points */}
                <div className="mx-auto mt-10 grid max-w-md grid-cols-1 gap-x-8 gap-y-4 text-left sm:grid-cols-2 lg:mx-0 lg:max-w-lg">
                  {[
                    'Global research community',
                    'Live, fundable projects',
                    'Direct professor access',
                    'Industry partnerships',
                  ].map((point, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.25 + i * 0.08 }}
                      className="flex items-start gap-3 text-body text-white/80"
                    >
                      <span
                        className="mt-[0.55rem] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-mustard-400"
                        aria-hidden="true"
                      />
                      {point}
                    </motion.div>
                  ))}
                </div>

                {/* CTA */}
                <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
                  <Link
                    to="/projects"
                    className="inline-flex h-12 items-center justify-center rounded-md bg-mustard-500 px-7 text-body-lg font-medium text-navy-900 transition-colors hover:bg-mustard-400"
                  >
                    Browse projects
                  </Link>
                  <Link
                    to="/about"
                    className="inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-7 text-body-lg font-medium text-white transition-colors hover:border-white/50 hover:bg-white/10"
                  >
                    How it works
                  </Link>
                </div>
              </motion.div>

              {/* Right Column - Auth Form */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.3 }}
                className="flex justify-center lg:justify-end"
                id="auth-section"
              >
                <div className="w-full max-w-lg">
                  <StaticAuthSection />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-semibold mb-6 text-slate-800">
                Why Choose {APP_NAME}?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Discover the features that make us the leading platform for research collaboration
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: <Rocket size={48} className="text-red-600" />,
                  title: "Innovative Projects",
                  description: "Access cutting-edge research projects across multiple disciplines and industries."
                },
                {
                  icon: <Users size={48} className="text-red-600" />,
                  title: "Global Network",
                  description: "Connect with researchers, students, and professionals from around the world."
                },
                {
                  icon: <BookOpen size={48} className="text-red-600" />,
                  title: "Knowledge Sharing",
                  description: "Share insights, methodologies, and findings with the global research community."
                },
                {
                  icon: <GraduationCap size={48} className="text-red-600" />,
                  title: "Expert Mentorship",
                  description: "Learn from experienced researchers and industry experts in your field."
                },
                {
                  icon: <Building size={48} className="text-red-600" />,
                  title: "Industry Partnerships",
                  description: "Bridge the gap between academic research and real-world applications."
                },
                {
                  icon: <Award size={48} className="text-red-600" />,
                  title: "Recognition",
                  description: "Gain recognition for your contributions and build your research profile."
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  <div className="mb-6">{feature.icon}</div>
                  <h3 className="text-2xl font-semibold mb-4 text-slate-800">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 researo-gradient">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-white"
            >
              <h2 className="text-4xl md:text-5xl font-semibold mb-6">
                Ready to Start Your Research Journey?
              </h2>
              <p className="text-xl mb-8 opacity-90">
                Join thousands of researchers, students, and industry professionals already collaborating on {APP_NAME}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-white text-red-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
                >
                  Get Started Free
                </button>
                <Link 
                  to="/projects" 
                  className="border-2 border-white text-white hover:bg-white hover:text-red-600 font-semibold py-4 px-8 rounded-lg transition-all duration-300"
                >
                  Explore Projects
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default HomePage;
