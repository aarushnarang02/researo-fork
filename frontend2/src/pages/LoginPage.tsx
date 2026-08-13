import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URL, APP_NAME } from '@/constants';
import type { LoginFormData } from '@/types';

const LoginPage = () => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/');
    } else {
      setIsAuthLoading(false);
    }
  }, [navigate]);

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, check which role this email belongs to
      const checkEmailResponse = await axios.post(`${API_URL}/auth/check-existence`, {
        email: formData.email
      });

      if (!checkEmailResponse.data.exists) {
        toast.error('No account found with this email address.');
        setIsLoading(false);
        return;
      }

      // Get the user's role
      const userRole = checkEmailResponse.data.role;
      
      // Now login with the correct role
      const loginResponse = await axios.post(`${API_URL}/auth/signin`, {
        email: formData.email,
        password: formData.password,
        role: userRole
      });
      
      // Store token and user data
      localStorage.setItem('token', loginResponse.data.token);
      localStorage.setItem('userId', loginResponse.data.user.id);
      localStorage.setItem('userRole', loginResponse.data.role);
      localStorage.setItem('user', JSON.stringify({
        ...loginResponse.data.user,
        type: loginResponse.data.role
      }));
      
      // Store user-specific data based on role
      if (loginResponse.data.role === 'student') {
        localStorage.setItem('fullName', loginResponse.data.user.name);
      } else if (loginResponse.data.role === 'professor') {
        localStorage.setItem('fullName', loginResponse.data.user.fullName);
      } else if (loginResponse.data.role === 'business') {
        localStorage.setItem('companyName', loginResponse.data.user.companyName);
      }
      
      toast.success('Login successful!');
      
      // Redirect to dashboard after successful login
      navigate('/dashboard');
      
    } catch (error: any) {
      const message = error.response?.data?.error || error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen researo-gradient">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-white text-xl font-display"
        >
          Loading...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center py-24 px-4">
        <div className="w-full max-w-6xl flex flex-col md:flex-row items-center gap-12">
          
          {/* Left Side - Illustration */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center md:text-left"
          >
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop"
              alt="Research collaboration"
              className="w-full max-w-lg mx-auto rounded-2xl shadow-xl"
            />
            <div className="mt-8">
              <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mb-4">
                Welcome Back to {APP_NAME}
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Continue your research journey and connect with innovators worldwide.
              </p>
            </div>
          </motion.div>

          {/* Right Side - Login Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 w-full max-w-md"
          >
            <div className="researo-card p-8">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-semibold text-slate-800 mb-2">Sign In</h1>
                <p className="text-gray-600">Enter your credentials to access your account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link */}
                <div className="text-right">
                  <Link
                    to="/forgot-password"
                    className="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Forgot your password?
                  </Link>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full researo-btn-primary flex items-center justify-center"
                >
                  {isLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Signing in...
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>

              {/* Sign Up Link */}
              <div className="mt-8 text-center">
                <p className="text-gray-600">
                  Don't have an account?{' '}
                  <Link
                    to="/signup"
                    className="text-red-600 hover:text-red-700 font-medium"
                  >
                    Sign up here
                  </Link>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LoginPage;