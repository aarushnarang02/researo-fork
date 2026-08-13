import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
  category: string;
}

const FAQPage = () => {
  const [openItems, setOpenItems] = useState<number[]>([]);

  const toggleItem = (id: number) => {
    setOpenItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const faqData: FAQItem[] = [
    {
      id: 1,
      category: "Getting Started",
      question: "What is Researo?",
      answer: "Researo is a comprehensive platform that connects researchers, students, and industry professionals to foster collaborative innovation and breakthrough discoveries. Our platform facilitates knowledge sharing, project collaboration, and networking within the research community."
    },
    {
      id: 2,
      category: "Getting Started", 
      question: "How do I create an account?",
      answer: "Creating an account is simple! Click on the 'Sign Up' button in the top right corner, choose your role (Student, Professor, or Business), fill in your details, and verify your email address. Once verified, you can start exploring and connecting with the research community."
    },
    {
      id: 3,
      category: "Getting Started",
      question: "What types of users can join Researo?",
      answer: "Researo welcomes three types of users: Students (undergraduate, graduate, and PhD students), Professors (faculty members and researchers), and Business professionals (industry experts and corporate researchers). Each role has tailored features to enhance their research experience."
    },
    {
      id: 4,
      category: "Platform Features",
      question: "What can I do on Researo?",
      answer: "On Researo, you can: browse and connect with professors and experts, participate in research discussions, collaborate on projects, share your research interests and achievements, access a comprehensive project database, engage with the research community, and showcase your academic profile."
    },
    {
      id: 5,
      category: "Platform Features",
      question: "How do I find relevant researchers or projects?",
      answer: "Use our advanced search and filtering options to find researchers by department, specialization, research interests, or location. You can browse the Professors section to discover experts in your field and view their research interests, publications, and ongoing projects."
    },
    {
      id: 6,
      category: "Platform Features",
      question: "Can I collaborate on research projects?",
      answer: "Yes! Researo facilitates research collaboration through our Projects section where you can discover ongoing research projects, connect with project leaders, and potentially join collaborative efforts. You can also showcase your own projects to attract collaborators."
    },
    {
      id: 7,
      category: "Profile & Privacy",
      question: "How do I update my profile?",
      answer: "Navigate to your profile page by clicking on your name in the top navigation. Click the 'Edit Profile' button to update your information, research interests, achievements, and other details. Make sure to save your changes when complete."
    },
    {
      id: 8,
      category: "Profile & Privacy",
      question: "Is my information secure?",
      answer: "Yes, we take data security seriously. Your personal information is protected using industry-standard encryption and security measures. You have control over what information is visible to other users, and we never share your data with third parties without your consent."
    },
    {
      id: 9,
      category: "Profile & Privacy",
      question: "Can I control who sees my profile?",
      answer: "Your basic profile information (name, institution, research interests) is visible to other verified users to facilitate networking. However, contact details and sensitive information are only shared based on your privacy settings and connection approvals."
    },
    {
      id: 10,
      category: "Communication",
      question: "How can I connect with other researchers?",
      answer: "You can connect with other researchers by visiting their profiles and using the platform's networking features. Participate in discussions, comment on research topics, and engage with the community to build meaningful professional relationships."
    },
    {
      id: 11,
      category: "Communication",
      question: "Are there discussion forums?",
      answer: "Yes, our Discussions section provides forums for various research topics and academic discussions. You can participate in existing conversations, start new discussions, and engage with peers from around the world on topics relevant to your research interests."
    },
    {
      id: 12,
      category: "Technical Support",
      question: "What should I do if I encounter technical issues?",
      answer: "If you experience technical difficulties, first try refreshing your browser or clearing your cache. If the issue persists, contact our support team through the Contact Us page with details about the problem, including your browser type and any error messages."
    },
    {
      id: 13,
      category: "Technical Support",
      question: "Which browsers are supported?",
      answer: "Researo works best on modern browsers including Google Chrome, Mozilla Firefox, Safari, and Microsoft Edge. We recommend using the latest version of your preferred browser for the best experience."
    },
    {
      id: 14,
      category: "Account Management",
      question: "How do I delete my account?",
      answer: "To delete your account, please contact our support team through the Contact Us page with your deletion request. We'll guide you through the process and ensure your data is handled according to our privacy policy."
    },
    {
      id: 15,
      category: "Account Management",
      question: "Can I change my user type after registration?",
      answer: "User type changes may be possible in certain circumstances. Please contact our support team with your request and provide verification of your current status. Each case is reviewed individually to maintain platform integrity."
    }
  ];

  const categories = [...new Set(faqData.map(item => item.category))];

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      {/* Blue Banner Header */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-6xl font-semibold mb-6 font-display">
              Frequently Asked Questions
            </h1>
            <p className="text-lg md:text-xl leading-relaxed max-w-4xl mx-auto">
              Find answers to commonly asked questions about Researo. Can't find what you're looking for? 
              <a href="/contact" className="text-blue-200 hover:text-white underline ml-1">Contact us</a>.
            </p>
          </motion.div>
        </div>
      </section>

      <main className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* FAQ Content */}
          <motion.div 
            className="space-y-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {categories.map((category, categoryIndex) => (
              <motion.div 
                key={category} 
                className="bg-white rounded-lg shadow-sm border border-gray-200"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: categoryIndex * 0.1 }}
              >
                <h2 className="text-2xl font-semibold text-slate-800 p-6 border-b border-gray-200 bg-gray-50">
                  {category}
                </h2>
                <div className="divide-y divide-gray-200">
                  {faqData
                    .filter(item => item.category === category)
                    .map(item => (
                      <div key={item.id} className="p-6">
                        <button
                          onClick={() => toggleItem(item.id)}
                          className="flex justify-between items-center w-full text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded-lg p-2 -m-2"
                        >
                          <h3 className="text-lg font-medium text-slate-800 pr-4">
                            {item.question}
                          </h3>
                          <motion.div
                            animate={{ rotate: openItems.includes(item.id) ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                            className="flex-shrink-0"
                          >
                            <ChevronDown className="w-5 h-5 text-gray-500" />
                          </motion.div>
                        </button>

                        <AnimatePresence initial={false}>
                          {openItems.includes(item.id) && (
                            <motion.div
                              key="answer"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: 'easeInOut' }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pr-8">
                                <p className="text-gray-600 leading-relaxed">
                                  {item.answer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Contact Section */}
          <motion.div 
            className="mt-12 text-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-8"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h3 className="text-2xl font-semibold text-slate-800 mb-4">
              Still have questions?
            </h3>
            <p className="text-gray-600 mb-6">
              Our support team is here to help you make the most of Researo.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              Contact Support
            </a>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQPage;