import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';

const TermsOfServicePage: React.FC = () => {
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
        title="Terms of Service"
        subtitle="Please read these terms carefully before using our research platform and services."
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="prose prose-lg max-w-none">
            
            {/* Last Updated */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
              <p className="text-red-800 font-medium mb-2">Effective Date: January 12, 2026</p>
              <p className="text-red-700">
                These Terms of Service govern your use of the Probestem research platform and any related services provided by Probestem.
              </p>
            </div>

            {/* Acceptance of Terms */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Acceptance of Terms</h2>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <p className="text-red-800 leading-relaxed">
                  By accessing and using the Probestem platform, you accept and agree to be bound by the terms and provision of this agreement. 
                  If you do not agree to abide by the above, please do not use this service.
                </p>
              </div>
            </section>

            {/* Description of Service */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Description of Service</h2>
              
              <div className="space-y-6">
                <p className="text-gray-600 leading-relaxed">
                  Probestem is a research collaboration platform that connects students, professors, and industry professionals. 
                  Our services include but are not limited to:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Research Collaboration</h3>
                    <ul className="text-gray-600 space-y-2">
                      <li>• Project discovery and matching</li>
                      <li>• Researcher networking</li>
                      <li>• Collaboration tools</li>
                      <li>• Knowledge sharing</li>
                    </ul>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Academic Services</h3>
                    <ul className="text-gray-600 space-y-2">
                      <li>• Discussion forums</li>
                      <li>• Research project listings</li>
                      <li>• Academic profiles</li>
                      <li>• Educational resources</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* User Accounts */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">User Accounts and Registration</h2>
              
              <div className="space-y-6">
                <div className="border-l-4 border-red-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Creation</h3>
                  <p className="text-gray-600 leading-relaxed">
                    You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials.
                  </p>
                </div>

                <div className="border-l-4 border-green-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Responsibility</h3>
                  <p className="text-gray-600 leading-relaxed">
                    You are responsible for all activities that occur under your account. Notify us immediately of any unauthorized use of your account.
                  </p>
                </div>

                <div className="border-l-4 border-yellow-500 pl-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Termination</h3>
                  <p className="text-gray-600 leading-relaxed">
                    We reserve the right to suspend or terminate accounts that violate these terms or engage in harmful activities.
                  </p>
                </div>
              </div>
            </section>

            {/* Acceptable Use */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Acceptable Use Policy</h2>
              
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-semibold text-green-800 mb-4">✅ Permitted Activities</h3>
                  <div className="bg-green-50 rounded-lg p-6">
                    <ul className="text-green-700 space-y-2">
                      <li>• Use the platform for legitimate research and academic purposes</li>
                      <li>• Share accurate and honest information</li>
                      <li>• Respect intellectual property rights</li>
                      <li>• Maintain professional and respectful communication</li>
                      <li>• Follow academic integrity guidelines</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-red-800 mb-4">❌ Prohibited Activities</h3>
                  <div className="bg-red-50 rounded-lg p-6">
                    <ul className="text-red-700 space-y-2">
                      <li>• Post false, misleading, or fraudulent information</li>
                      <li>• Engage in harassment, discrimination, or harmful behavior</li>
                      <li>• Violate intellectual property rights</li>
                      <li>• Attempt to gain unauthorized access to systems</li>
                      <li>• Use the platform for commercial spam or solicitation</li>
                      <li>• Share malicious software or harmful content</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Intellectual Property */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Intellectual Property</h2>
              
              <div className="space-y-6">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-purple-800 mb-3">Platform Content</h3>
                  <p className="text-purple-700 leading-relaxed">
                    The Probestem platform, including its design, features, and content, is owned by Probestem and protected by intellectual property laws. 
                    You may not copy, modify, or distribute our platform content without permission.
                  </p>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-orange-800 mb-3">User Content</h3>
                  <p className="text-orange-700 leading-relaxed">
                    You retain ownership of the content you create and share on the platform. However, by posting content, you grant us a license to use, 
                    display, and distribute that content as necessary to provide our services.
                  </p>
                </div>
              </div>
            </section>

            {/* Privacy and Data */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Privacy and Data Protection</h2>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <p className="text-red-800 leading-relaxed mb-4">
                  Your privacy is important to us. Our collection and use of your personal information is governed by our Privacy Policy, 
                  which is incorporated into these Terms of Service by reference.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-red-700">
                  <div>
                    <h4 className="font-semibold mb-2">We Collect:</h4>
                    <ul className="space-y-1">
                      <li>• Account information</li>
                      <li>• Research interests</li>
                      <li>• Usage data</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">We Protect:</h4>
                    <ul className="space-y-1">
                      <li>• Personal data</li>
                      <li>• Research information</li>
                      <li>• Communication privacy</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Limitation of Liability</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-gray-600 font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Service Availability</h3>
                    <p className="text-gray-600">We strive to maintain service availability but cannot guarantee uninterrupted access.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-gray-600 font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">User Content</h3>
                    <p className="text-gray-600">We are not responsible for the accuracy or quality of user-generated content.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-gray-600 font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Third-Party Links</h3>
                    <p className="text-gray-600">We are not responsible for the content or practices of third-party websites linked from our platform.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Modification of Terms */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Modification of Terms</h2>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed">
                  We reserve the right to modify these Terms of Service at any time. Changes will be effective immediately upon posting. 
                  Your continued use of the platform after changes are posted constitutes your acceptance of the modified terms.
                </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="mb-8">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Contact Information</h2>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 mb-4">
                  If you have questions about these Terms of Service, please contact us:
                </p>
                <div className="space-y-2 text-gray-600">
                  <p><strong>Email:</strong> legal@probestem.com</p>
                  <p><strong>Address:</strong> Probestem Research Platform, Legal Department</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
                </div>
              </div>
            </section>

            {/* Governing Law */}
            <section className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-indigo-800 mb-2">Governing Law</h3>
              <p className="text-indigo-700">
                These Terms of Service shall be governed by and construed in accordance with the laws of the jurisdiction where Probestem is based, 
                without regard to its conflict of law provisions. Any disputes arising from these terms shall be resolved through binding arbitration.
              </p>
            </section>

          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TermsOfServicePage;