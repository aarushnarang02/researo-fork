import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';

const PrivacyPolicyPage: React.FC = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      
      {/* Hero Section */}
      <PageHeader 
        title="Privacy Policy"
        subtitle="Your privacy is important to us. Learn how we collect, use, and protect your information."
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="prose prose-lg max-w-none">
            
            {/* Last Updated */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
              <p className="text-red-800 font-medium mb-2">Last Updated: January 12, 2026</p>
              <p className="text-red-700">
                This Privacy Policy explains how Probestem collects, uses, discloses, and safeguards your information when you use our research platform.
              </p>
            </div>

            {/* Information We Collect */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Information We Collect</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Personal Information</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    When you register for an account or use our services, we may collect:
                  </p>
                  <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                    <li>Name, email address, and contact information</li>
                    <li>Academic credentials and institutional affiliations</li>
                    <li>Professional background and research interests</li>
                    <li>Profile information and photographs</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Usage Information</h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    We automatically collect information about how you use our platform:
                  </p>
                  <ul className="list-disc list-inside text-gray-600 space-y-2 ml-4">
                    <li>Pages visited and features used</li>
                    <li>Time spent on the platform</li>
                    <li>Search queries and interactions</li>
                    <li>Device and browser information</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* How We Use Information */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">How We Use Your Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Platform Services</h3>
                  <ul className="text-gray-600 space-y-2">
                    <li>• Provide and maintain our services</li>
                    <li>• Process your requests and transactions</li>
                    <li>• Facilitate research collaborations</li>
                    <li>• Enable communication between users</li>
                  </ul>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Improvements</h3>
                  <ul className="text-gray-600 space-y-2">
                    <li>• Improve our platform functionality</li>
                    <li>• Personalize your experience</li>
                    <li>• Analyze usage patterns</li>
                    <li>• Develop new features</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Information Sharing */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Information Sharing and Disclosure</h2>
              
              <div className="space-y-6">
                <div className="border-l-4 border-red-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">With Your Consent</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We share your information when you explicitly consent, such as when participating in research collaborations or public discussions.
                  </p>
                </div>

                <div className="border-l-4 border-green-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Service Providers</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We may share information with trusted third-party service providers who assist us in operating our platform, subject to confidentiality agreements.
                  </p>
                </div>

                <div className="border-l-4 border-yellow-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Legal Requirements</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We may disclose information when required by law or to protect our rights, property, or safety, or that of our users or others.
                  </p>
                </div>
              </div>
            </section>

            {/* Data Security */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Data Security</h2>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <p className="text-green-800 leading-relaxed mb-4">
                  We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-green-700">
                  <div>
                    <h4 className="font-semibold mb-2">Technical Measures:</h4>
                    <ul className="space-y-1">
                      <li>• SSL/TLS encryption</li>
                      <li>• Secure data storage</li>
                      <li>• Regular security updates</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Organizational Measures:</h4>
                    <ul className="space-y-1">
                      <li>• Access controls</li>
                      <li>• Employee training</li>
                      <li>• Privacy by design</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Your Rights */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Your Rights and Choices</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Access and Portability</h3>
                    <p className="text-gray-600">Request access to your personal information and receive a copy in a portable format.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Correction and Updating</h3>
                    <p className="text-gray-600">Update or correct your personal information through your account settings.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Deletion</h3>
                    <p className="text-gray-600">Request deletion of your personal information, subject to legal and legitimate business requirements.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-red-600 font-semibold">4</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Opt-out</h3>
                    <p className="text-gray-600">Opt-out of certain data processing activities or marketing communications.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact Information */}
            <section className="mb-8">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Contact Us</h2>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 mb-4">
                  If you have questions about this Privacy Policy or our privacy practices, please contact us:
                </p>
                <div className="space-y-2 text-gray-600">
                  <p><strong>Email:</strong> privacy@probestem.com</p>
                  <p><strong>Address:</strong> Probestem Research Platform, Privacy Officer</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
                </div>
              </div>
            </section>

            {/* Policy Changes */}
            <section className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Policy Updates</h3>
              <p className="text-yellow-700">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. We encourage you to review this Privacy Policy periodically.
              </p>
            </section>

          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;