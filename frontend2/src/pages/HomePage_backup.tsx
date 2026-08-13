import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useAnimation } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { 
  Rocket, 
  GraduationCap, 
  Building, 
  ArrowRight, 
  Users, 
  BookOpen, 
  Award,
  Lightbulb
} from 'lucide-react';

import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import AuthModal from '../components/auth/AuthModal';
import { APP_NAME } from '../constants';

const HomePage = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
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
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <HeroSection 
          currentImageIndex={currentImageIndex} 
          heroImages={heroImages}
          onGetStartedClick={() => setIsAuthModalOpen(true)} 
        />
        
        {/* Features Section */}
        <FeaturesSection />
        
        {/* Stats Section */}
        <StatsSection />
        
        {/* How It Works Section */}
        <HowItWorksSection />
        
        {/* Call to Action Section */}
        <CTASection onGetStartedClick={() => setIsAuthModalOpen(true)} />
      </main>
      
      <Footer />
    </div>
  );
};

// Hero Section Component
const HeroSection = ({ currentImageIndex, heroImages }: any) => {
  const bulletPoints = [
    "Connect with leading researchers worldwide",
    "Collaborate on cutting-edge projects",
    "Access industry partnerships",
    "Accelerate your research journey"
  ];

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Images */}
      {heroImages.map((image, index) => (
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
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-5xl md:text-7xl font-semibold mb-6 font-display">
            Welcome to {APP_NAME}
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
            Connecting Research, Innovation, and Collaboration
          </p>
          
          {/* Animated Bullet Points */}
          <div className="mb-12 space-y-4 max-w-2xl mx-auto">
            {bulletPoints.map((point, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 + 1.5 }}
                className="flex items-center justify-center text-lg"
              >
                <div className="w-2 h-2 bg-white rounded-full mr-4" />
                {point}
              </motion.div>
            ))}
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setIsAuthModalOpen(true)}
              className="bg-white text-blue-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Get Started Today
            </button>
            <Link to="/about" className="border-2 border-white text-white hover:bg-white hover:text-blue-600 font-semibold py-4 px-8 rounded-lg transition-all duration-300">
              Learn More
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Features Section Component
const FeaturesSection = () => {
  const features = [
    {
      icon: <GraduationCap className="h-16 w-16 text-blue-600" />,
      title: "Students",
      description: "Connect with faculty and industry experts for research opportunities",
      benefits: [
        "Research & PhD positions",
        "Industry internships", 
        "Collaborative projects"
      ],
      link: "/students",
      color: "from-blue-500 to-purple-600"
    },
    {
      icon: <Users className="h-16 w-16 text-green-600" />,
      title: "Researchers",
      description: "Collaborate with peers and access industry partnerships",
      benefits: [
        "Cross-disciplinary collaboration",
        "Funding opportunities",
        "Industry connections"
      ],
      link: "/professors",
      color: "from-green-500 to-teal-600"
    },
    {
      icon: <Building className="h-16 w-16 text-orange-600" />,
      title: "Industry",
      description: "Access academic expertise and cutting-edge research",
      benefits: [
        "Research partnerships",
        "Talent acquisition",
        "Innovation projects"
      ],
      link: "/businesses",
      color: "from-orange-500 to-red-600"
    }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-semibold text-slate-800 mb-6">
            Who We Serve
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {APP_NAME} bridges the gap between academia and industry, fostering collaboration and innovation
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="researo-card p-8 text-center group hover:shadow-2xl"
            >
              <div className="mb-6">{feature.icon}</div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">{feature.title}</h3>
              <p className="text-gray-600 mb-6">{feature.description}</p>
              <ul className="space-y-2 mb-8">
                {feature.benefits.map((benefit, idx) => (
                  <li key={idx} className="text-gray-700 flex items-center justify-center">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-3" />
                    {benefit}
                  </li>
                ))}
              </ul>
              <Link
                to={feature.link}
                className="researo-btn-primary inline-flex items-center"
              >
                Explore
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Stats Section Component
const StatsSection = () => {
  const stats = [
    { value: "10K+", label: "Active Researchers", icon: <Users className="h-8 w-8" /> },
    { value: "500+", label: "Universities", icon: <GraduationCap className="h-8 w-8" /> },
    { value: "1K+", label: "Projects Completed", icon: <Award className="h-8 w-8" /> },
    { value: "50+", label: "Countries", icon: <Lightbulb className="h-8 w-8" /> }
  ];

  return (
    <section className="py-20 researo-gradient">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center text-white"
            >
              <div className="flex justify-center mb-4 text-white">{stat.icon}</div>
              <div className="text-4xl md:text-5xl font-semibold mb-2">{stat.value}</div>
              <div className="text-lg opacity-90">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// How It Works Section
const HowItWorksSection = () => {
  const steps = [
    {
      step: "1",
      title: "Create Your Profile",
      description: "Sign up and build your professional research profile"
    },
    {
      step: "2", 
      title: "Discover Opportunities",
      description: "Browse projects, collaborations, and research opportunities"
    },
    {
      step: "3",
      title: "Connect & Collaborate", 
      description: "Connect with researchers and start collaborating on projects"
    },
    {
      step: "4",
      title: "Share & Grow",
      description: "Share your findings and grow your research network"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-semibold text-slate-800 mb-6">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get started with {APP_NAME} in four simple steps
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.2 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-16 h-16 researo-gradient rounded-full flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-6">
                {step.step}
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">{step.title}</h3>
              <p className="text-gray-600">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Call to Action Section
const CTASection = ({ onGetStartedClick }: { onGetStartedClick: () => void }) => {
  return (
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
              onClick={onGetStartedClick}
              className="bg-white text-blue-600 hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
            >
              Get Started Free
            </button>
            <Link to="/projects/professor" className="border-2 border-white text-white hover:bg-white hover:text-blue-600 font-semibold py-4 px-8 rounded-lg transition-all duration-300">
              Explore Projects
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
      </main>
      
      <Footer />

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
};

export default HomePage;