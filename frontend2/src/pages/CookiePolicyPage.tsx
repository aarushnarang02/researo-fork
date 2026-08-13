import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import Footer from '../components/shared/Footer';
import PageHeader from '../components/shared/PageHeader';

const CookiePolicyPage: React.FC = () => {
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
        title="Cookie Policy"
        subtitle="Learn about how we use cookies and similar technologies to improve your experience on our platform."
      />

      {/* Main Content */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="prose prose-lg max-w-none">
            
            {/* Last Updated */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <p className="text-blue-800 font-medium mb-2">Last Updated: January 12, 2026</p>
              <p className="text-blue-700">
                This Cookie Policy explains how Probestem uses cookies and similar technologies when you visit our research platform.
              </p>
            </div>

            {/* What Are Cookies */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">What Are Cookies?</h2>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <p className="text-green-800 leading-relaxed">
                  Cookies are small text files that are stored on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and analyzing how you use our platform.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 rounded-lg p-6 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🍪</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Small Files</h3>
                  <p className="text-gray-600 text-sm">Tiny text files stored on your device</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Fast Loading</h3>
                  <p className="text-gray-600 text-sm">Help pages load faster and remember settings</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6 text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🎯</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 mb-2">Personalization</h3>
                  <p className="text-gray-600 text-sm">Customize your experience and preferences</p>
                </div>
              </div>
            </section>

            {/* Types of Cookies */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Types of Cookies We Use</h2>
              
              <div className="space-y-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-red-600 font-semibold">E</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Essential Cookies</h3>
                      <p className="text-gray-600 leading-relaxed mb-3">
                        These cookies are necessary for the website to function properly. They enable core functionality such as security, 
                        network management, and accessibility.
                      </p>
                      <div className="bg-red-50 rounded p-3">
                        <p className="text-danger-700 text-sm font-medium">Required - Cannot be disabled</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-600 font-semibold">F</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Functional Cookies</h3>
                      <p className="text-gray-600 leading-relaxed mb-3">
                        These cookies allow us to remember choices you make and provide enhanced, more personal features. 
                        They may be set by us or by third-party providers.
                      </p>
                      <div className="bg-blue-50 rounded p-3">
                        <p className="text-blue-700 text-sm">
                          <strong>Examples:</strong> Language preferences, login status, research interests
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-green-600 font-semibold">A</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Analytics Cookies</h3>
                      <p className="text-gray-600 leading-relaxed mb-3">
                        These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.
                      </p>
                      <div className="bg-green-50 rounded p-3">
                        <p className="text-green-700 text-sm">
                          <strong>Purpose:</strong> Improve website performance, understand user behavior, optimize features
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-purple-600 font-semibold">P</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Performance Cookies</h3>
                      <p className="text-gray-600 leading-relaxed mb-3">
                        These cookies collect information about how you use our website, such as which pages you visit most often, 
                        and if you get error messages from web pages.
                      </p>
                      <div className="bg-purple-50 rounded p-3">
                        <p className="text-purple-700 text-sm">
                          <strong>Benefits:</strong> Faster page loading, better user experience, error tracking
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Third-Party Cookies */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Third-Party Cookies</h2>
              
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-orange-800 mb-3">External Services</h3>
                <p className="text-orange-700 leading-relaxed">
                  We may use third-party services that set their own cookies. These services help us provide better functionality 
                  and analyze our website performance.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-3">Analytics Services</h4>
                  <ul className="text-gray-600 space-y-2">
                    <li>• Google Analytics</li>
                    <li>• Usage tracking</li>
                    <li>• Performance monitoring</li>
                    <li>• User behavior analysis</li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-800 mb-3">Social Media</h4>
                  <ul className="text-gray-600 space-y-2">
                    <li>• Social sharing buttons</li>
                    <li>• Embedded content</li>
                    <li>• Login integrations</li>
                    <li>• Profile connections</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Cookie Management */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Managing Your Cookie Preferences</h2>
              
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-blue-800 mb-3">Browser Settings</h3>
                  <p className="text-blue-700 leading-relaxed mb-4">
                    Most web browsers allow you to control cookies through their settings. You can choose to accept all cookies, 
                    reject all cookies, or be notified when a cookie is set.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Popular Browsers:</h4>
                      <ul className="text-blue-700 space-y-1">
                        <li>• Chrome: Settings → Privacy and Security</li>
                        <li>• Firefox: Options → Privacy & Security</li>
                        <li>• Safari: Preferences → Privacy</li>
                        <li>• Edge: Settings → Site permissions</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">Cookie Options:</h4>
                      <ul className="text-blue-700 space-y-1">
                        <li>• Block all cookies</li>
                        <li>• Block third-party cookies</li>
                        <li>• Delete existing cookies</li>
                        <li>• Set cookie expiration rules</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">Important Note</h3>
                  <p className="text-yellow-700">
                    Disabling certain cookies may limit the functionality of our platform. Some features may not work properly 
                    if essential cookies are blocked.
                  </p>
                </div>
              </div>
            </section>

            {/* Cookie Consent */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Your Consent</h2>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">First Visit</h3>
                    <p className="text-gray-600">We'll ask for your consent when you first visit our platform.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Granular Control</h3>
                    <p className="text-gray-600">You can choose which types of cookies to accept or reject.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-green-600 font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Withdraw Consent</h3>
                    <p className="text-gray-600">You can change your cookie preferences at any time through your browser settings.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Updates to Policy */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Updates to This Policy</h2>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed">
                  We may update this Cookie Policy from time to time to reflect changes in our practices or for other operational, 
                  legal, or regulatory reasons. We will notify you of any material changes by posting the new policy on our website.
                </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="mb-8">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Questions About Cookies</h2>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 mb-4">
                  If you have questions about our use of cookies or this Cookie Policy, please contact us:
                </p>
                <div className="space-y-2 text-gray-600">
                  <p><strong>Email:</strong> cookies@probestem.com</p>
                  <p><strong>Address:</strong> Probestem Research Platform, Privacy Team</p>
                  <p><strong>Phone:</strong> +1 (555) 123-4567</p>
                </div>
              </div>
            </section>

            {/* Additional Resources */}
            <section className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-indigo-800 mb-4">Additional Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-indigo-700">
                <div>
                  <h4 className="font-semibold mb-2">Learn More About Cookies:</h4>
                  <ul className="space-y-1">
                    <li>• All About Cookies (allaboutcookies.org)</li>
                    <li>• Your Online Choices (youronlinechoices.com)</li>
                    <li>• Network Advertising Initiative (networkadvertising.org)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Related Policies:</h4>
                  <ul className="space-y-1">
                    <li>• Privacy Policy</li>
                    <li>• Terms of Service</li>
                    <li>• Data Protection Notice</li>
                  </ul>
                </div>
              </div>
            </section>

          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CookiePolicyPage;