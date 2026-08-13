import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Building, ArrowLeft, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URL, APP_NAME } from '@/constants';
import OtpInput from '@/components/auth/OtpInput';
import { validateEmail, validatePassword, normalizeEmail } from '@/lib/authValidation';

// ─── Types ───────────────────────────────────────────────────────────────────

type UserType = 'student' | 'professor' | 'business';

// ─── Main Component ───────────────────────────────────────────────────────────

const SignupPage = () => {
  const navigate = useNavigate();

  // Step: 1 = email+type, 2 = OTP, 3 = details
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1 state
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState<UserType>('student');

  // Step 2 state
  const [otp, setOtp] = useState('');
  const [verifiedToken, setVerifiedToken] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 3 state
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // ── Guard: redirect if already logged in ────────────────────────────────
  useEffect(() => {
    if (localStorage.getItem('token')) {
      navigate('/');
    } else {
      setIsAuthLoading(false);
    }
  }, [navigate]);

  // ── Resend cooldown ticker ───────────────────────────────────────────────
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setInterval(() => setResendCooldown(s => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendCooldown]);

  // ─── Step 1: Send OTP ────────────────────────────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(email);

    const emailError = validateEmail(normalizedEmail);
    if (emailError) { toast.error(emailError); return; }

    setIsLoading(true);
    try {
      // Check if already registered before sending OTP (AUTH-17)
      const check = await axios.post(`${API_URL}/auth/check-existence`, { email: normalizedEmail });
      if (check.data.exists) {
        toast.error('This email is already registered. Please sign in instead.');
        setIsLoading(false);
        return;
      }

      setEmail(normalizedEmail);
      await axios.post(`${API_URL}/email/send-email`, { email: normalizedEmail });
      toast.success('Verification code sent! Check your inbox.');
      setStep(2);
      setResendCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send verification email.');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Step 2: Verify OTP ──────────────────────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error('Please enter the full 6-digit code.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await axios.post(`${API_URL}/email/validate-code`, { email, code: otp });
      setVerifiedToken(res.data.verifiedToken);
      toast.success('Email verified!');
      setStep(3);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid or expired code.');
      setOtp('');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Step 2: Resend OTP ──────────────────────────────────────────────────
  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    try {
      await axios.post(`${API_URL}/email/send-email`, { email });
      toast.success('New code sent!');
      setOtp('');
      setResendCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to resend code.');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Step 3: Create Account ──────────────────────────────────────────────
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    const pwError = validatePassword(password);
    if (pwError) { toast.error(pwError); return; }

    setIsLoading(true);
    try {
      const payload: Record<string, string> = {
        fullName: name,
        email,
        password,
        verifiedToken,
      };

      if (userType === 'student') payload.university = university;
      if (userType === 'professor') payload.university = university;
      if (userType === 'business') payload.companyName = companyName;

      const res = await axios.post(`${API_URL}/auth/${userType}/signup`, payload);

      // Store session
      const { user, token, role } = res.data;
      localStorage.setItem('token', token);
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userRole', role);
      localStorage.setItem('user', JSON.stringify(user));
      if (role === 'business') {
        localStorage.setItem('companyName', user.companyName || '');
      } else {
        localStorage.setItem('fullName', user.fullName || '');
      }

      // Send welcome email (fire-and-forget, don't block on it)
      axios.post(`${API_URL}/email/signup-email`, { email }).catch(() => {});

      toast.success('Account created! Welcome to ' + APP_NAME);

      if (userType === 'professor') {
        toast('Your account is pending admin approval.', { icon: 'ℹ️' });
      }

      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Registration failed. Please try again.';
      toast.error(msg);

      // If the verifiedToken expired during form fill, send back to OTP step
      if (msg.includes('verified')) {
        setStep(2);
        setOtp('');
        setVerifiedToken('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Loading guard ───────────────────────────────────────────────────────
  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen researo-gradient">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white text-xl font-display">
          Loading...
        </motion.div>
      </div>
    );
  }

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-cream">
      <Navbar />

      <main className="flex-grow flex items-center justify-center py-24 px-4">
        <div className="w-full max-w-6xl flex flex-col md:flex-row items-center gap-12">

          {/* Left illustration */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center md:text-left"
          >
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=400&fit=crop"
              alt="Join research community"
              className="w-full max-w-lg mx-auto rounded-2xl shadow-xl"
            />
            <div className="mt-8">
              <h2 className="text-3xl md:text-4xl font-semibold text-slate-800 mb-4">
                Join the {APP_NAME} Community
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Connect with researchers, collaborate on projects, and accelerate innovation.
              </p>
            </div>
          </motion.div>

          {/* Right: form card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 w-full max-w-md"
          >
            <div className="researo-card p-8">

              {/* Step indicator */}
              <div className="flex items-center justify-between mb-8">
                {['Email', 'Verify', 'Details'].map((label, i) => (
                  <div key={label} className="flex items-center">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold
                      ${step > i + 1 ? 'bg-green-500 text-white' :
                        step === i + 1 ? 'bg-red-500 text-white' :
                        'bg-gray-200 text-gray-500'}`}>
                      {step > i + 1 ? '✓' : i + 1}
                    </div>
                    <span className={`ml-1 text-xs hidden sm:inline ${step === i + 1 ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                      {label}
                    </span>
                    {i < 2 && <div className={`w-8 h-0.5 mx-2 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />}
                  </div>
                ))}
              </div>

              <AnimatePresence mode="wait">

                {/* ── Step 1: Email + type ─────────────────────────────── */}
                {step === 1 && (
                  <motion.div key="step1" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-semibold text-slate-800">Create Account</h1>
                      <p className="text-gray-500 text-sm mt-1">Enter your email to get started</p>
                    </div>

                    <form onSubmit={handleSendOtp} className="space-y-5">
                      {/* Account type */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">I am a:</label>
                        <div className="grid grid-cols-3 gap-2">
                          {([
                            { value: 'student', label: 'Student', icon: <User className="h-4 w-4" /> },
                            { value: 'professor', label: 'Professor', icon: <User className="h-4 w-4" /> },
                            { value: 'business', label: 'Business', icon: <Building className="h-4 w-4" /> },
                          ] as { value: UserType; label: string; icon: React.ReactNode }[]).map(t => (
                            <button
                              key={t.value}
                              type="button"
                              onClick={() => setUserType(t.value)}
                              className={`p-3 rounded-lg border-2 transition-all text-sm font-medium flex flex-col items-center gap-1
                                ${userType === t.value ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 hover:border-gray-300 text-gray-600'}`}
                            >
                              {t.icon}
                              <span>{t.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value.toLowerCase())}
                            placeholder="your@email.com"
                            className="pl-10"
                            maxLength={254}
                            required
                          />
                        </div>
                      </div>

                      <Button type="submit" disabled={isLoading} className="w-full researo-btn-primary">
                        {isLoading ? (
                          <span className="flex items-center gap-2"><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />Sending code…</span>
                        ) : 'Send Verification Code'}
                      </Button>
                    </form>

                    <p className="mt-6 text-center text-sm text-gray-500">
                      Already have an account?{' '}
                      <Link to="/login" className="text-red-600 hover:text-red-700 font-medium">Sign in</Link>
                    </p>
                  </motion.div>
                )}

                {/* ── Step 2: OTP ──────────────────────────────────────── */}
                {step === 2 && (
                  <motion.div key="step2" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-semibold text-slate-800">Check your inbox</h1>
                      <p className="text-gray-500 text-sm mt-1">
                        We sent a 6-digit code to<br />
                        <span className="font-semibold text-slate-700">{email}</span>
                      </p>
                    </div>

                    <form onSubmit={handleVerifyOtp} className="space-y-5">
                      <OtpInput value={otp} onChange={setOtp} />

                      <Button type="submit" disabled={isLoading || otp.length < 6} className="w-full researo-btn-primary">
                        {isLoading ? (
                          <span className="flex items-center gap-2"><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />Verifying…</span>
                        ) : 'Verify Email'}
                      </Button>
                    </form>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <button
                        type="button"
                        onClick={() => { setStep(1); setOtp(''); }}
                        className="flex items-center gap-1 text-gray-500 hover:text-gray-700"
                      >
                        <ArrowLeft className="h-4 w-4" /> Back
                      </button>
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={resendCooldown > 0 || isLoading}
                        className="flex items-center gap-1 text-red-600 hover:text-red-700 disabled:text-gray-400 disabled:cursor-not-allowed"
                      >
                        <RefreshCw className="h-4 w-4" />
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ── Step 3: Account details ───────────────────────────── */}
                {step === 3 && (
                  <motion.div key="step3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <div className="text-center mb-6">
                      <h1 className="text-2xl font-semibold text-slate-800">Almost there!</h1>
                      <p className="text-gray-500 text-sm mt-1">Fill in your details to complete signup</p>
                    </div>

                    <form onSubmit={handleCreateAccount} className="space-y-4">
                      {/* Full name */}
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                          {userType === 'business' ? 'Your Name' : 'Full Name'}
                        </label>
                        <Input
                          id="name"
                          type="text"
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      {/* University (student / professor) */}
                      {(userType === 'student' || userType === 'professor') && (
                        <div>
                          <label htmlFor="university" className="block text-sm font-medium text-slate-700 mb-1">
                            University / Institution{userType === 'student' ? ' (Optional)' : ''}
                          </label>
                          <Input
                            id="university"
                            type="text"
                            value={university}
                            onChange={e => setUniversity(e.target.value)}
                            placeholder="Enter your university"
                            required={userType === 'professor'}
                          />
                        </div>
                      )}

                      {/* Company name (business) */}
                      {userType === 'business' && (
                        <div>
                          <label htmlFor="companyName" className="block text-sm font-medium text-slate-700 mb-1">
                            Company Name
                          </label>
                          <Input
                            id="companyName"
                            type="text"
                            value={companyName}
                            onChange={e => setCompanyName(e.target.value)}
                            placeholder="Enter your company name"
                            required
                          />
                        </div>
                      )}

                      {/* Password */}
                      <div>
                        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="Min 8 chars, 1 uppercase, 1 number"
                            className="pl-10 pr-10"
                            required
                            minLength={8}
                            maxLength={128}
                          />
                          <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm password */}
                      <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            id="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder="Repeat your password"
                            className="pl-10 pr-10"
                            required
                            maxLength={128}
                          />
                          <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {userType === 'professor' && (
                        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
                          Professor accounts require admin approval before you can log in.
                        </p>
                      )}

                      <Button type="submit" disabled={isLoading} className="w-full researo-btn-primary">
                        {isLoading ? (
                          <span className="flex items-center gap-2"><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />Creating account…</span>
                        ) : 'Create Account'}
                      </Button>
                    </form>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignupPage;
