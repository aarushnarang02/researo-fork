import { useState, useEffect } from 'react';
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
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Hero background images
  const heroImages = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&h=600&fit=crop',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=600&fit=crop',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          {/* Background Images */}
          {heroImages.map((image: string, index: number) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-70' : 'opacity-0'
              }`}
            >
              <img
                src={image}
                alt={`Research background ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          
          {/* Overlay */}
          <div className="absolute inset-0 researo-gradient opacity-80" />
          
          {/* Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-screen py-20">
              {/* Left Column - Welcome Content */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
                className="text-white text-center lg:text-left"
              >
                <h1 className="text-4xl md:text-6xl font-bold mb-6 font-caveat">
                  Welcome to {APP_NAME}
                </h1>
                <p className="text-lg md:text-xl mb-8 leading-relaxed">
                  Connecting Research, Innovation, and Collaboration
                </p>
                
                {/* Bullet Points */}
                <div className="mb-8 space-y-3 text-left max-w-md mx-auto lg:mx-0">
                  {[
                    'Connect with global research community',
                    'Access cutting-edge research projects',
                    'Collaborate and share knowledge',
                  ].map((point, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.8 + i * 0.15 }}
                      className="flex items-center text-base"
                    >
                      <motion.div
                        className="w-2 h-2 bg-white rounded-full mr-3 flex-shrink-0"
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                      />
                      {point}
                    </motion.div>
                  ))}
                </div>
                
                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link 
                    to="/about" 
                    className="border-2 border-white text-white hover:bg-white hover:text-red-600 font-bold py-3 px-6 rounded-lg transition-all duration-300"
                  >
                    Learn More
                  </Link>
                </div>
              </motion.div>

              {/* Right Column - Auth Form */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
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
              <h2 className="text-4xl md:text-5xl font-bold mb-6 text-slate-800">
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
                  <h3 className="text-2xl font-bold mb-4 text-slate-800">{feature.title}</h3>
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
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Start Your Research Journey?
              </h2>
              <p className="text-xl mb-8 opacity-90">
                Join thousands of researchers, students, and industry professionals already collaborating on {APP_NAME}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-white text-red-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
                >
                  Get Started Free
                </button>
                <Link 
                  to="/projects" 
                  className="border-2 border-white text-white hover:bg-white hover:text-red-600 font-bold py-4 px-8 rounded-lg transition-all duration-300"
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
