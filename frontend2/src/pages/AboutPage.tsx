import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  Rocket, 
  GraduationCap, 
  Building, 
  BookOpen, 
  Users, 
  Lightbulb,
  Globe,
  Award
} from "lucide-react";
import Navbar from "../components/shared/Navbar";
import Footer from "../components/shared/Footer";
import PageHeader from "../components/shared/PageHeader";
import { APP_NAME } from "../constants";

// CountUpAnimation Component
interface CountUpAnimationProps {
  end: number;
  duration?: number;
  label?: string;
}

const CountUpAnimation: React.FC<CountUpAnimationProps> = ({
  end,
  duration = 2000,
  label = "",
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: DOMHighResTimeStamp | undefined;
    const animateCount = (timestamp: DOMHighResTimeStamp) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const nextCount = Math.min(Math.floor((progress / duration) * end), end);
      setCount(nextCount);
      if (nextCount < end) {
        requestAnimationFrame(animateCount);
      }
    };
    requestAnimationFrame(animateCount);
  }, [end, duration]);

  return (
    <div className="text-center">
      <div className="text-4xl font-semibold text-red-600">{count}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
};

// Stats Component
const Stats = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/90 backdrop-blur shadow-xl rounded-lg p-6 mb-12">
    <CountUpAnimation end={5000} label="Students Enrolled" />
    <CountUpAnimation end={200} label="Professors Associated" />
    <CountUpAnimation end={100} label="Industries Associated" />
    <CountUpAnimation end={500} label="Projects Completed" />
  </div>
);

const AboutPage = () => {
  return (
    <div className="bg-white min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <PageHeader 
        title={`About ${APP_NAME}`}
        subtitle="Empowering the next generation of innovators through collaborative research and breakthrough discoveries"
      />

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container mx-auto px-4 sm:px-6 lg:px-8 py-16"
      >
        {/* Stats Section */}
        <div className="mb-16">
          <Stats />
        </div>

        {/* Mission Section */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-semibold text-gray-900 mb-6">Our Mission</h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Bridging the gap between academia and industry to ensure practical impacts and actionable solutions that drive innovation and create meaningful change in the world.
          </p>
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mb-20"
        >
          <h2 className="text-4xl font-semibold text-gray-900 mb-8 text-center">About {APP_NAME}</h2>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-lg text-gray-700 leading-relaxed">
                {APP_NAME} is a pioneering platform dedicated to bridging the gap between academia and industry in the Science, Technology, Engineering and Mathematics fields. We believe in creating meaningful connections that transform theoretical knowledge into practical innovations.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                Our platform serves as a dynamic ecosystem where students, professors, and industry professionals collaborate on cutting-edge projects, share knowledge, and drive technological advancement. Through our innovative approach, we are reshaping how STEM education translates into real-world impact.
              </p>
              <div className="bg-red-50 p-6 rounded-lg">
                <h3 className="text-xl font-semibold text-red-900 mb-4">Our Objectives:</h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-red-600 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Facilitate opportunities for faculty to engage in industrial R&D projects and technology solutions</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-red-600 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Provide students with access to industrial internships and research opportunities</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-red-600 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Enhance skill development through expert mentorship and interdisciplinary learning</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-red-500 to-red-700 rounded-lg p-8 text-white text-center">
                <Rocket size={64} className="mx-auto mb-4" />
                <h3 className="text-2xl font-semibold mb-4">Innovation Hub</h3>
                <p className="text-red-100">
                  Where groundbreaking ideas meet practical solutions, fostering a community of researchers, innovators, and industry leaders working together to solve tomorrow's challenges.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Core Features Section */}
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mb-20"
        >
          <h2 className="text-4xl font-semibold text-gray-900 mb-12 text-center">Core Features</h2>
          
          {/* First Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <Building className="text-red-600 mr-4" size={32} />
                <h3 className="text-2xl font-semibold text-gray-900">Industry Collaboration</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                In today's era of rapid innovation, academia and industry often operate in isolation. We bridge this gap by empowering researchers to make meaningful contributions aligned with real-world applications, while enabling industry partners to connect with expert consultants in academia.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <Users className="text-red-600 mr-4" size={32} />
                <h3 className="text-2xl font-semibold text-gray-900">Knowledge Exchange</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                Our discussion forum fosters insightful conversations and Q&A sessions on a wide range of topics. We ensure that all discussions are accurate and trustworthy, helping students navigate challenges and advance their careers through reliable academic discourse.
              </p>
            </motion.div>
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <BookOpen className="text-red-600 mr-4" size={32} />
                <h3 className="text-2xl font-semibold text-gray-900">Research Projects</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                Connect with cutting-edge research projects across multiple disciplines. Whether you're a student seeking experience or a researcher looking for collaboration, our platform provides access to innovative projects that bridge theory and practice.
              </p>
            </motion.div>

            <motion.div
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center mb-6">
                <Lightbulb className="text-red-600 mr-4" size={32} />
                <h3 className="text-2xl font-semibold text-gray-900">Innovation Corner</h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                A platform for researchers to showcase breakthroughs and impactful discoveries. Share announcements, call for collaboration, promote events, and enhance professional networking within our vibrant research community.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Why Choose Section */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="text-center bg-gray-50 rounded-2xl p-12"
        >
          <h2 className="text-4xl font-semibold text-gray-900 mb-8">Why Choose {APP_NAME}?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: <Globe className="text-red-600 mx-auto mb-4" size={48} />, title: 'Global Network', desc: 'Connect with researchers, students, and professionals from around the world' },
              { icon: <Award className="text-red-600 mx-auto mb-4" size={48} />, title: 'Excellence', desc: 'Access to high-quality research and industry-standard projects' },
              { icon: <GraduationCap className="text-red-600 mx-auto mb-4" size={48} />, title: 'Growth', desc: 'Continuous learning and professional development opportunities' },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.15, duration: 0.5 }}
                whileHover={{ scale: 1.05 }}
              >
                {item.icon}
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <Footer />
    </div>
  );
};

export default AboutPage;
